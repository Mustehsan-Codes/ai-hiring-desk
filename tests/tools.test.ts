import assert from 'node:assert/strict';
import test from 'node:test';
import { isToolError, type ToolSource } from '@tensorpass/aiconnect';
import { INTERVIEW_TOOL, interviewTools } from '../lib/interviewRequest.ts';
import { ownerDesk } from '../lib/ownerDesk.ts';
import { createRateLimit } from '../lib/rateLimit.ts';
import { readReport, reportMarkdown } from '../lib/report.ts';
import { joinToolSources } from '../lib/toolSources.ts';

const { matchRequirements } = ownerDesk;

const REQUEST = {
  name: 'Ada Recruiter', email: 'ada@example.com', company: 'Example Ltd', role: 'AI Engineer', message: 'Could we talk this week?',
};

function desk(answer: () => Promise<Response>) {
  const bodies: Record<string, string>[] = [];
  const source = interviewTools('form-alias', {
    send: async (_url, init) => {
      bodies.push(JSON.parse(String(init.body)));
      return answer();
    },
  });
  return { bodies, send: (args: Record<string, unknown>) => source.callTool(INTERVIEW_TOOL, args) as Promise<string> };
}

test('an interview request is sent once, however often it is called', async () => {
  const { bodies, send } = desk(async () => Response.json({ success: 'true' }));
  assert.match(await send(REQUEST), /was sent/);
  assert.match(await send({ ...REQUEST, message: 'The same request, worded again.' }), /already sent/);
  assert.equal(bodies.length, 1);
  assert.equal(bodies[0]._replyto, REQUEST.email);
});

test('a request with a missing or a wrong field never leaves the page', async () => {
  const { bodies, send } = desk(async () => Response.json({ success: 'true' }));
  assert.ok(isToolError(await send({ ...REQUEST, email: 'ada' })));
  assert.ok(isToolError(await send({ name: 'Ada Recruiter' })));
  assert.equal(bodies.length, 0);
});

test('a refused request can be tried again, and one with an unknown outcome cannot', async () => {
  const refused = desk(async () => Response.json({ success: 'false' }));
  assert.ok(isToolError(await refused.send(REQUEST)));
  await refused.send(REQUEST);
  assert.equal(refused.bodies.length, 2);

  const waiting = desk(async () => Response.json({ success: 'false', message: 'This form needs Activation.' }));
  assert.match(await waiting.send(REQUEST), /confirms the form/);
  assert.match(await waiting.send(REQUEST), /already sent/);

  const lost = desk(async () => { throw new TypeError('network'); });
  assert.match(await lost.send(REQUEST), /unknown/);
  assert.match(await lost.send(REQUEST), /already sent/);
  assert.equal(lost.bodies.length, 1);
});

test('joined sources list every tool once and route each call to its owner', async () => {
  const source = (names: string[], answer: string): ToolSource => ({
    listTools: async () => names.map((name) => ({ name, description: '', inputSchema: {} })),
    callTool: async () => answer,
  });
  const joined = joinToolSources(source(['a', 'b'], 'first'), source(['b', 'c'], 'second'));
  assert.equal(await joined.callTool('c', {}), 'second');
  assert.equal(await joined.callTool('b', {}), 'first');
  assert.deepEqual((await joined.listTools()).map(({ name }) => name), ['a', 'b', 'c']);
  assert.ok(isToolError(await joined.callTool('d', {}) as string));
});

test('a report survives the trip to the page, and a link that is not https does not', () => {
  const report = matchRequirements(['Python', 'Rust']);
  assert.deepEqual(readReport(JSON.stringify(report)), report);
  assert.equal(readReport('not a report'), null);
  assert.equal(readReport(null), null);
  const planted = structuredClone(report);
  planted.matches[0].evidence[0].url = 'javascript:alert(1)';
  assert.equal(readReport(JSON.stringify(planted)), null);
});

test('the Markdown report escapes what the visitor pasted', () => {
  const markdown = reportMarkdown('Someone', matchRequirements(['Rust [click](https://evil.example)']));
  assert.match(markdown, /## No evidence: Rust \\\[click\\\]/);
  assert.match(markdown, /0 strong, 0 partial and 1 without evidence, of 1 requirements/);
});

test('the limiter forgets a window once it ends', () => {
  const wait = createRateLimit({ limit: 1, windowMs: 1000 });
  assert.equal(wait('192.0.2.1', 0), 0);
  assert.equal(wait('192.0.2.1', 500), 1);
  assert.equal(wait('192.0.2.1', 1000), 0);
});

test('one client cannot use up the limiter, and an IPv6 network counts as one visitor', () => {
  const full = createRateLimit({ limit: 1, windowMs: 1000, maxAddresses: 2 });
  ['192.0.2.1', '192.0.2.2', '192.0.2.3'].forEach((address) => assert.equal(full(address, 0), 0));
  const wait = createRateLimit({ limit: 2, windowMs: 1000 });
  assert.equal(wait('2001:db8:1:2::1', 0), 0);
  assert.equal(wait('2001:0db8:1:2:ffff::9', 0), 0);
  assert.equal(wait('2001:db8:1:2:3:4:5:6', 0), 1);
  assert.equal(wait('2001:db8:1:3::1', 0), 0);
  assert.equal(wait('::ffff:192.0.2.9', 0), 0);
});

test('a mail service that never answers ends as an unknown outcome', async () => {
  const source = interviewTools('form-alias', {
    send: (_url, init) => new Promise((_, reject) => {
      init.signal?.addEventListener('abort', () => reject(init.signal?.reason));
    }),
    timeoutMs: 20,
  });
  // The timer behind an abort signal does not hold the process open, so this one does.
  const alive = setTimeout(() => {}, 2000);
  assert.match(await source.callTool(INTERVIEW_TOOL, REQUEST) as string, /unknown/);
  clearTimeout(alive);
});
