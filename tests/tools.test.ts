import assert from 'node:assert/strict';
import test from 'node:test';
import { isToolError, type ToolSource } from '@tensorpass/aiconnect';
import { INTERVIEW_TOOL, interviewTools } from '../lib/interviewRequest.ts';
import { matchRequirements } from '../lib/match.ts';
import { createRateLimit } from '../lib/rateLimit.ts';
import { readReport, reportMarkdown } from '../lib/report.ts';
import { joinToolSources } from '../lib/toolSources.ts';

const REQUEST = {
  name: 'Ada Recruiter', email: 'ada@example.com', company: 'Example Ltd', role: 'AI Engineer', message: 'Could we talk this week?',
};

function desk(answer: () => Promise<Response>) {
  const bodies: Record<string, string>[] = [];
  const source = interviewTools('form-alias', async (_url, init) => {
    bodies.push(JSON.parse(String(init.body)));
    return answer();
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

test('the limiter forgets a window once it ends, and refuses new addresses while it is full', () => {
  const wait = createRateLimit({ limit: 1, windowMs: 1000, maxAddresses: 1 });
  assert.equal(wait('a', 0), 0);
  assert.equal(wait('a', 500), 1);
  assert.equal(wait('b', 500), 1);
  assert.equal(wait('b', 1000), 0);
});
