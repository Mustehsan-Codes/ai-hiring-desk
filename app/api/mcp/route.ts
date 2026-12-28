// The MCP endpoint, on the page's own origin so the browser needs no CORS setup. It is stateless: each POST gets a new
// server and transport. The tools read public data, so it asks for no login, and it limits calls and body size.

import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createDeskServer } from '../../../lib/mcpServer.ts';
import { createRateLimit } from '../../../lib/rateLimit.ts';

// Room for 15 requirements of 500 characters, in alphabets that take 3 bytes a letter.
const MAX_BODY_BYTES = 32_768;
// A visitor's first check takes 5 calls, so this serves about 24 new visitors a minute behind one office address.
const secondsToWait = createRateLimit({ limit: 120, windowMs: 60_000 });

export async function POST(request: Request): Promise<Response> {
  // Vercel overwrites X-Real-IP with the visitor's address, so a visitor cannot choose it.
  const wait = secondsToWait(request.headers.get('x-real-ip')?.trim() || 'unknown');
  if (wait > 0) {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Too many requests. Try again later.' } },
      { status: 429, headers: { 'Retry-After': String(wait) } },
    );
  }
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, maxRequestBodySize: MAX_BODY_BYTES,
  });
  await createDeskServer().connect(transport);
  return transport.handleRequest(request);
}

// A stateless server has no stream to open and no session to end.
const methodNotAllowed = () => Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'POST' } });

export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;
