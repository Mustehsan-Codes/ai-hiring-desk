// Reads the text of a public web page for a visitor. The address comes from a stranger, so the reader only ever connects
// to public addresses: each name is resolved here, checked, and the connection uses the checked address, on every
// redirect too. A name that points into a private network is refused.

import { lookup as resolveName, type LookupAddress } from 'node:dns';
import { request } from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { Parser } from 'htmlparser2';
import type { TextLine } from './readText.ts';

const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 12_000;
const MAX_LINES = 600;
const MAX_LINE = 400;
// Far deeper than any real page. The parser slows down with depth, so a hostile page could hold the server for minutes.
const MAX_DEPTH = 400;
const PIECE = 8192;

const PRIVATE_V4 = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24],
  ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24],
  ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) {
  PRIVATE_V4.addSubnet(network, prefix);
}
// Public IPv6 is 2000::/3. Inside it, these carry an IPv4 address or are kept for documents.
const PUBLIC_V6 = new BlockList();
PUBLIC_V6.addSubnet('2000::', 3, 'ipv6');
const SPECIAL_V6 = new BlockList();
SPECIAL_V6.addSubnet('2001::', 23, 'ipv6');
SPECIAL_V6.addSubnet('2001:db8::', 32, 'ipv6');
SPECIAL_V6.addSubnet('2002::', 16, 'ipv6');

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) {
    return !PRIVATE_V4.check(address);
  }
  return family === 6 && PUBLIC_V6.check(address, 'ipv6') && !SPECIAL_V6.check(address, 'ipv6');
}

// Why an address is not read, or null when it may be.
export function refusalOf(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.port !== '' || url.username || url.password) {
    return 'Only a plain https address can be read.';
  }
  if (!host.includes('.') || host.endsWith('.') || /^[\d.]+$/.test(host) || host.startsWith('[')) {
    return 'Only the address of a public website can be read.';
  }
  return /(?:^|\.)linkedin\.com$/.test(host) ? 'LinkedIn does not let tools read profiles.' : null;
}

type Resolve = (host: string, done: (error: Error | null, addresses: LookupAddress[]) => void) => void;

const system: Resolve = (host, done) => resolveName(host, { all: true }, (error, addresses) => done(error, addresses));

export const publicLookup = (resolve: Resolve = system): LookupFunction => (host, options, done) => {
  resolve(host, (error, addresses) => {
    if (error || addresses.length === 0 || !addresses.every(({ address }) => isPublicAddress(address))) {
      done(error ?? new Error('Not a public address'), '', 4);
    } else if (options.all) {
      done(null, addresses);
    } else {
      done(null, addresses[0].address, addresses[0].family);
    }
  });
};

export interface PageAnswer {
  status: number;
  location?: string;
  type: string;
  body: string;
}

export type Get = (url: URL, signal: AbortSignal) => Promise<PageAnswer>;

export const get: Get = (url, signal) => new Promise((resolve, reject) => {
  const call = request(url, {
    agent: false, lookup: publicLookup(), signal,
    headers: { 'User-Agent': 'ai-hiring-desk', Accept: 'text/html', 'Accept-Encoding': 'identity' },
  }, (response) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const answer = () => resolve({
      status: response.statusCode ?? 0, location: response.headers.location,
      type: response.headers['content-encoding'] ? 'compressed' : response.headers['content-type'] ?? '',
      body: Buffer.concat(chunks).toString('utf8'),
    });
    response.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
      size += chunk.length;
      if (size > MAX_BYTES) {
        // The start of a huge page is enough.
        answer();
        response.destroy();
      }
    });
    response.on('end', answer);
    response.on('error', reject);
  });
  call.on('error', reject);
  call.end();
});

const SKIPPED = new Set(['script', 'style', 'noscript', 'template', 'svg', 'nav', 'footer', 'form', 'button', 'select', 'iframe', 'title']);
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'code', 'em', 'i', 'mark', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr', 'img']);

export function linesOfPage(html: string): TextLine[] {
  const lines: TextLine[] = [];
  let text = '';
  let level: number | undefined;
  let skipping = 0;
  let depth = 0;
  // Whether an inline tag closed with nothing after it. Two such tags in a row are chips, as in a list of skills.
  let closed = false;
  const flush = () => {
    const line = text.split('·').map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' · ');
    text = '';
    closed = false;
    if (line && lines.length < MAX_LINES) {
      lines.push({ text: line.slice(0, MAX_LINE), ...(level && { level }) });
    }
  };
  const parser = new Parser({
    onopentag(name, attributes) {
      depth += 1;
      if (SKIPPED.has(name)) {
        skipping += 1;
      } else if (name === 'meta' && attributes.name === 'description' && attributes.content) {
        lines.push({ text: attributes.content.slice(0, MAX_LINE) });
      } else if (INLINE.has(name)) {
        text += closed ? ' · ' : '';
        closed = false;
      } else {
        flush();
        level = /^h[1-6]$/.test(name) ? Number(name[1]) : level;
      }
    },
    ontext(piece) {
      if (skipping === 0) {
        text += piece;
        closed = false;
      }
    },
    onclosetag(name) {
      depth -= 1;
      if (SKIPPED.has(name)) {
        skipping -= 1;
      } else if (INLINE.has(name)) {
        closed = text !== '';
      } else {
        flush();
        level = /^h[1-6]$/.test(name) ? undefined : level;
      }
    },
  });
  for (let start = 0; start < html.length && depth < MAX_DEPTH && lines.length < MAX_LINES; start += PIECE) {
    parser.write(html.slice(start, start + PIECE));
  }
  flush();
  return lines;
}

export type PageResult = { lines: TextLine[] } | { error: string };

export async function readPage(address: string, load: Get = get): Promise<PageResult> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  // A connection that drops gets a second try, within the same time.
  const loadTwice = (url: URL) => load(url, signal).catch((error: unknown) => {
    if (signal.aborted) {
      throw error;
    }
    return load(url, signal);
  });
  try {
    let url = new URL(address);
    for (let step = 0; step <= MAX_REDIRECTS; step += 1) {
      const refusal = refusalOf(url);
      if (refusal) {
        return { error: refusal };
      }
      const { status, location, type, body } = await loadTwice(url);
      if (status >= 300 && status < 400 && location) {
        url = new URL(location, url);
      } else if (status !== 200 || !/^(?:text\/html|application\/xhtml)/i.test(type)) {
        return { error: 'The portfolio address did not give a page that can be read.' };
      } else {
        return { lines: linesOfPage(body) };
      }
    }
    return { error: 'The portfolio address sends its visitors on too many times.' };
  } catch {
    return { error: 'The portfolio page could not be reached.' };
  }
}
