// Gives the page the text of a portfolio, which the browser may not read from another site. It answers this site's own
// pages only, and few times a minute, so it is no use as a proxy.

import { createRateLimit } from '../../../lib/rateLimit.ts';
import { readPage } from '../../../lib/readPage.ts';

const MAX_BODY = 4000;
const secondsToWait = createRateLimit({ limit: 20, windowMs: 60_000 });

const refuse = (status: number, error: string, headers?: Record<string, string>) => Response.json({ error }, { status, headers });

export async function POST(request: Request): Promise<Response> {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') {
    return refuse(403, 'This address serves the pages of this site only.');
  }
  // Vercel overwrites X-Real-IP with the visitor's address, so a visitor cannot choose it.
  const wait = secondsToWait(request.headers.get('x-real-ip')?.trim() || 'unknown');
  if (wait > 0) {
    return refuse(429, 'Too many pages were read. Try again in a minute.', { 'Retry-After': String(wait) });
  }
  const body = await request.text();
  let url: unknown;
  try {
    url = body.length <= MAX_BODY && (JSON.parse(body) as { url?: unknown } | null)?.url;
  } catch {
    // Answered below, with any other body that names no address.
  }
  if (typeof url !== 'string' || !URL.canParse(url)) {
    return refuse(400, 'Send the address of a page.');
  }
  return Response.json(await readPage(url), { headers: { 'Cache-Control': 'no-store' } });
}
