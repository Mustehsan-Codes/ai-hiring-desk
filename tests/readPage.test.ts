import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from '../app/api/read-page/route.ts';
import { get, isPublicAddress, linesOfPage, publicLookup, readPage, refusalOf, type PageAnswer } from '../lib/readPage.ts';

const page = (extra: Partial<PageAnswer> = {}): PageAnswer => ({ status: 200, type: 'text/html; charset=utf-8', body: '<p>Hi</p>', ...extra });

test('only public addresses count as public', () => {
  for (const address of ['127.0.0.1', '10.1.2.3', '172.31.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1',
    '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:db8::1', 'localhost', '']) {
    assert.equal(isPublicAddress(address), false, address);
  }
  for (const address of ['8.8.8.8', '172.32.0.1', '2606:4700::1111']) {
    assert.equal(isPublicAddress(address), true, address);
  }
});

test('an address that is not a plain public website is refused', () => {
  for (const url of ['http://ada.dev', 'https://ada.dev:8443', 'https://me:pw@ada.dev', 'https://localhost', 'https://127.0.0.1', 'https://2130706433',
    'https://0x7f.1', 'https://[::1]', 'https://ada.dev.', 'file:///etc/passwd', 'https://www.linkedin.com/in/ada']) {
    assert.ok(refusalOf(new URL(url)), url);
  }
  assert.equal(refusalOf(new URL('https://ada.dev/work')), null);
});

test('a name that leads into a private network is refused, even among public ones', async () => {
  const look = (addresses: string[]) => new Promise((resolve) => {
    publicLookup((_host, done) => done(null, addresses.map((address) => ({ address, family: 4 }))))('ada.dev', { all: true }, (error, found) => resolve(error ? 'refused' : found));
  });
  assert.equal(await look(['127.0.0.1']), 'refused');
  assert.equal(await look(['8.8.8.8', '10.0.0.1']), 'refused');
  assert.equal(await look([]), 'refused');
  assert.deepEqual(await look(['8.8.8.8']), [{ address: '8.8.8.8', family: 4 }]);
  // The real connection goes through the same check: this machine's own name never connects.
  await assert.rejects(get(new URL('https://localhost/'), AbortSignal.timeout(3000)));
});

test('each redirect is checked again, and a loop ends', async () => {
  const visited: string[] = [];
  const load = (target: string) => async (url: URL) => {
    visited.push(url.href);
    return page({ status: 302, location: target });
  };
  assert.match(JSON.stringify(await readPage('https://ada.dev', load('https://169.254.169.254/latest'))), /public website/);
  assert.deepEqual(visited, ['https://ada.dev/']);
  assert.match(JSON.stringify(await readPage('https://ada.dev', load('http://ada.dev/'))), /https/);
  assert.match(JSON.stringify(await readPage('https://ada.dev', load('/again'))), /too many times/);
});

test('a page that is not HTML, fails or never comes is an answer the visitor can read', async () => {
  for (const load of [async () => page({ type: 'application/pdf' }), async () => page({ status: 500 }), async () => page({ type: 'compressed' }),
    async () => { throw new Error('reset'); }]) {
    assert.ok('error' in await readPage('https://ada.dev', load));
  }
});

test('a dropped connection gets one more try', async () => {
  let calls = 0;
  const load = async () => {
    calls += 1;
    if (calls === 1) {
      throw new Error('reset');
    }
    return page();
  };
  assert.deepEqual(await readPage('https://ada.dev', load), { lines: [{ text: 'Hi' }] });
  assert.equal(calls, 2);
});

test('the text of a page keeps its headings and leaves out menus, scripts and forms', () => {
  assert.deepEqual(linesOfPage(`<title>Ada</title><meta name="description" content="Engineer &amp; maker"><nav>Home</nav>
    <h2>My <em>Projects</em></h2><div><h3>Shop</h3><p>Built in<br>React</p><ul><li><span>Node.js</span><span>Redis</span></li></ul></div>
    <script>var x = "<p>no</p>"</script><button>All</button><footer>Bye</footer><p>Unclosed`), [
    { text: 'Engineer & maker' }, { text: 'My Projects', level: 2 }, { text: 'Shop', level: 3 }, { text: 'Built in' }, { text: 'React' },
    { text: 'Node.js · Redis' }, { text: 'Unclosed' },
  ]);
  const start = performance.now();
  linesOfPage('<script><div><p>'.repeat(120_000));
  linesOfPage('<div>'.repeat(400_000));
  linesOfPage('<p><b>x</b>'.repeat(180_000));
  linesOfPage(`<span>${'a</span><span>'.repeat(140_000)}`);
  assert.ok(performance.now() - start < 3000);
});

test('the route serves this site only, limits its use and refuses a bad body', async () => {
  const post = (body: string, address = '192.0.2.1', site = 'same-origin') => POST(new Request('https://desk.example/api/read-page', {
    method: 'POST', body, headers: { 'sec-fetch-site': site, 'x-real-ip': address },
  }));
  const local = JSON.stringify({ url: 'https://127.0.0.1/' });
  assert.equal((await post(local, '192.0.2.1', 'cross-site')).status, 403);
  for (const body of ['', 'null', '{}', '{"url":5}', '{"url":"nope"}', `{"url":"https://a.dev/${'x'.repeat(4000)}"}`]) {
    assert.equal((await post(body)).status, 400, body.slice(0, 20));
  }
  assert.match(await (await post(local)).text(), /public website/);
  for (let count = 0; count < 20; count += 1) {
    await post(local, '192.0.2.2');
  }
  assert.equal((await post(local, '192.0.2.2')).status, 429);
});
