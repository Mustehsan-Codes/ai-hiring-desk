// The MCP route as a client meets it. The limiter counts for the whole file, so each test uses its own address.

import assert from 'node:assert/strict';
import test from 'node:test';
import { McpToolSource } from '@tensorpass/aiconnect';
import { DELETE, GET, POST } from '../app/api/mcp/route.ts';
import { GET as getCard } from '../app/mcp/server-card/route.ts';

const URL_ = 'http://localhost:3000/api/mcp';
const post = (body: string, address = '192.0.2.1') => POST(new Request(URL_, {
  method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'x-real-ip': address },
  body,
}));

async function call(name: string, args: Record<string, unknown>) {
  const response = await post(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }));
  assert.equal(response.status, 200);
  const line = (await response.text()).split('\n').find((entry) => entry.startsWith('data: '))!;
  const { result } = JSON.parse(line.slice(6));
  return { isError: Boolean(result.isError), text: result.content[0].text as string };
}

test('the SDK lists four read only tools and calls one', async () => {
  const source = new McpToolSource(URL_, 'test', { fetch: (url, init) => POST(new Request(url, init)), announce: false });
  const tools = await source.listTools();
  assert.deepEqual(tools.map(({ name }) => name).sort(), ['get_profile', 'get_project', 'match_requirements', 'search_projects']);
  assert.ok(tools.every(({ annotations }) => annotations?.readOnlyHint === true));
  const answer = JSON.parse(await source.callTool('match_requirements', { requirements: ['Python', 'Rust'] }) as string);
  assert.deepEqual(answer.matches.map(({ verdict }: { verdict: string }) => verdict), ['strong', 'none']);
});

test('a search finds a project by skill, and its id opens it', async () => {
  const [first] = JSON.parse((await call('search_projects', { query: 'RabbitMQ' })).text);
  assert.equal(first.id, 'owesome-tracker');
  assert.equal(JSON.parse((await call('get_project', { id: first.id })).text).title, 'Owesome Tracker');
  assert.equal((await call('search_projects', { query: 'zzzz' })).text, '[]');
});

test('bad input is a tool error the model can read', async () => {
  assert.equal((await call('get_project', { id: 'nope' })).isError, true);
  assert.equal((await call('match_requirements', { requirements: [] })).isError, true);
  assert.equal((await call('match_requirements', { requirements: Array(16).fill('Python') })).isError, true);
  assert.equal((await call('match_requirements', { requirements: ['x'.repeat(501)] })).isError, true);
});

test('no tool gives out a phone number, an email address or a salary', async () => {
  const profile = (await call('get_profile', {})).text;
  const projects = (await call('search_projects', { limit: 20 })).text;
  assert.doesNotMatch(profile + projects, /\+92|@[a-z]+\.[a-z]|salary expectation|PKR/i);
});

test('GET and DELETE get 405, and a body over the cap gets 413', async () => {
  assert.equal(GET().status, 405);
  assert.equal(DELETE().status, 405);
  assert.equal((await post(' '.repeat(32_769), '192.0.2.2')).status, 413);
});

test('an address over 120 calls a minute gets 429, and another one still passes', async () => {
  const ping = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });
  for (let count = 0; count < 120; count += 1) {
    assert.equal((await post(ping, '192.0.2.3')).status, 200);
  }
  const refused = await post(ping, '192.0.2.3');
  assert.equal(refused.status, 429);
  assert.ok(Number(refused.headers.get('retry-after')) > 0);
  assert.equal((await post(ping, '192.0.2.4')).status, 200);
});

test('a full call of long requirements fits, in any alphabet', async () => {
  assert.equal((await call('match_requirements', { requirements: Array(15).fill('語'.repeat(500)) })).isError, false);
});

test('an empty SITE_URL, as .env.example leaves it, falls back to the request', async () => {
  process.env.SITE_URL = '';
  const card = await getCard(new Request('http://localhost:3000/mcp/server-card')).json();
  delete process.env.SITE_URL;
  assert.equal(card.remotes[0].url, 'http://localhost:3000/api/mcp');
});
