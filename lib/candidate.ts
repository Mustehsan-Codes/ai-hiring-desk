// A page made by a visitor. Everything they enter travels in the part of the link after the #, which browsers do not
// send to any server, so this site keeps nothing. The page reads GitHub and the portfolio again each time it opens. A
// short copy of the GitHub projects travels too, for a recruiter whose office has used up GitHub's free reads.

import { z } from 'zod';
import { createDesk, type Desk } from './desk.ts';
import { readRepositories, SourceError, type Repository } from './github.ts';
import { linesOf, skillNames, sortText, withoutContacts, type TextLine } from './readText.ts';
import { knownSkillsIn } from './skills.ts';
import type { Portfolio } from './types.ts';

export const MAX_TEXT = 12_000;
const MAX_PACKED = 40_000;
const MAX_UNPACKED = 80_000;

const optional = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (typeof value === 'string' && value.trim() === '' ? undefined : value), schema.optional());
const line = (max: number) => z.string().trim().max(max, `Use ${max} characters at most.`).transform((text) => text.replace(/\s+/g, ' '));

const github = z.string().trim().transform((value, context) => {
  const name = /^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?([a-z\d][a-z\d-]{0,38})(?:[/?#].*)?$/i.exec(value)?.[1];
  if (!name) {
    context.addIssue({ code: 'custom', message: 'Use a GitHub link, such as github.com/your-name.' });
    return z.NEVER;
  }
  return `https://github.com/${name}`;
});

const linkedin = z.string().trim().max(300).transform((value, context) => {
  const slug = /^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([^/?#\s]{1,150})/i.exec(value)?.[1];
  if (!slug) {
    context.addIssue({ code: 'custom', message: 'Use the link of your profile, such as linkedin.com/in/your-name.' });
    return z.NEVER;
  }
  return `https://www.linkedin.com/in/${slug}`;
});

const website = z.string().trim().max(300).transform((value, context) => {
  const address = /^https?:\/\//i.test(value) ? value.replace(/^http:/i, 'https:') : `https://${value}`;
  const url = URL.canParse(address) ? new URL(address) : null;
  if (!url || url.protocol !== 'https:' || !url.hostname.includes('.') || url.username || url.password) {
    context.addIssue({ code: 'custom', message: 'Use the address of your website, such as your-name.com.' });
    return z.NEVER;
  }
  if (/(?:^|\.)(?:linkedin|github)\.com$/i.test(url.hostname)) {
    context.addIssue({ code: 'custom', message: 'This link has a field of its own.' });
    return z.NEVER;
  }
  url.hash = '';
  return url.href;
});

export const detailsSchema = z.object({
  name: line(80).pipe(z.string().min(2, 'Enter your name.')),
  role: optional(line(80)),
  location: optional(line(80)),
  years: optional(z.coerce.number('Use a number, such as 3.').min(0, 'Use a number from 0 to 60.').max(60, 'Use a number from 0 to 60.')),
  email: optional(z.email('Use an address such as you@example.com.').max(200)),
  github: optional(github),
  portfolio: optional(website),
  linkedin: optional(linkedin),
  skills: optional(z.string().trim().max(1500, 'Use 1,500 characters at most.')),
  text: optional(z.string().trim().max(MAX_TEXT, `Use ${MAX_TEXT.toLocaleString('en')} characters at most. Leave out the oldest work.`).transform((value) => withoutContacts(value).trim())),
}).refine(({ github: account, portfolio, skills, text }) => account || portfolio || skills || text, {
  message: 'Add at least one: GitHub, a portfolio, your CV text or your skills.', path: ['github'],
});

export type Details = z.infer<typeof detailsSchema>;

const MAX_COPIES = 30;
// Name, language, description and topics of one project, in that order, to keep the link short.
const copySchema = z.tuple([z.string().regex(/^[\w.-]{1,100}$/), z.string().max(40), z.string().max(160), z.array(z.string().max(50)).max(8)]);

const packedSchema = z.object({ details: detailsSchema, copies: z.array(copySchema).max(MAX_COPIES) });

export type Packed = z.infer<typeof packedSchema>;

export const copiesOf = (repositories: Repository[]): Packed['copies'] => repositories.slice(0, MAX_COPIES)
  .map(({ name, language, description, topics }) => [name, language ?? '', (description ?? '').slice(0, 160), topics.slice(0, 8)]);

async function through(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream, limit: number): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    size += next.value.length;
    if (size > limit) {
      await reader.cancel();
      throw new RangeError('Too large');
    }
    chunks.push(next.value as Uint8Array<ArrayBuffer>);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

// The `1.` in front names the format, so a later one can still read the links people have shared.
export async function packDetails(details: Details, copies: Packed['copies'] = []): Promise<string> {
  const bytes = await through(new TextEncoder().encode(JSON.stringify({ details, copies })), new CompressionStream('deflate-raw'), MAX_PACKED);
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return `1.${btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

// The details of a link, checked again as the form checks them, or null when it is damaged or was not made here.
export async function unpackDetails(packed: string): Promise<Packed | null> {
  if (!packed.startsWith('1.') || packed.length > MAX_PACKED * 1.5) {
    return null;
  }
  try {
    const binary = atob(packed.slice(2).replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = await through(Uint8Array.from(binary, (letter) => letter.charCodeAt(0)), new DecompressionStream('deflate-raw'), MAX_UNPACKED);
    return packedSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes))).data ?? null;
  } catch {
    return null;
  }
}

export interface Sources {
  repositories: Repository[];
  page: TextLine[];
}

export function buildPortfolio(details: Details, { repositories, page }: Sources): Portfolio {
  const { name, role, location, years, portfolio, linkedin: profile, github: account, skills, text } = details;
  const parts = [
    { source: 'Portfolio page', url: portfolio, sorted: sortText(page) },
    { source: 'CV or profile text', url: undefined, sorted: sortText(linesOf(text ?? '')) },
  ];
  const statements: Portfolio['statements'] = parts.flatMap(({ source, url, sorted }) => [
    ...sorted.work.map((entry) => ({ proof: 'work' as const, source, text: entry, url })),
    // Under Education, only a line that names a degree is a fact. A course is a claim like any other.
    ...sorted.education.map((entry) => ({
      proof: knownSkillsIn(entry).some((id) => id === 'bachelor' || id === 'postgraduate') ? 'fact' as const : 'listed' as const, source, text: entry, url,
    })),
    ...sorted.claims.map((entry) => ({ proof: 'listed' as const, source: `${source}, a claim`, text: entry, url })),
  ]);
  if (role) {
    statements.push({ proof: 'listed', source: 'Profile', text: role });
  }
  return {
    profile: {
      name, role: role ?? '', location: location ?? '', availability: '', yearsOfExperience: years ?? null,
      summary: years === undefined ? '' : `${years} years of experience, as stated by ${name}`,
      links: { ...(portfolio && { portfolio }), ...(profile && { linkedin: profile }), ...(account && { github: account }) },
    },
    roles: [],
    projects: repositories.map(({ name: title, description, language, topics, html_url: url }) => ({
      id: title.toLowerCase(), title, tagline: '', summary: description?.slice(0, 400) ?? '', contribution: 'main', work: [], features: [],
      // Languages and topics the fixed list does not know are left out: many are ordinary words, such as "Processing".
      stack: [language ?? '', ...topics.map((topic) => topic.replace(/-/g, ' '))].filter((entry) => knownSkillsIn(entry).length > 0),
      architecture: '', challenge: '', outcome: '', url,
    })),
    skills: [{ group: 'Skills', items: [...new Set([...skillNames(skills?.replace(/\n/g, ', ') ?? ''), ...parts.flatMap(({ sorted }) => sorted.skills)])] }],
    certificates: [],
    statements,
  };
}

async function readPortfolioPage(url: string, get: typeof fetch): Promise<TextLine[]> {
  const answer = await get('/api/read-page', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }), signal: AbortSignal.timeout(15_000),
  }).then((response) => response.json() as Promise<{ lines?: TextLine[]; error?: string }>)
    .catch((): { lines?: TextLine[]; error?: string } => ({ error: 'The portfolio page could not be reached.' }));
  if (!answer.lines) {
    throw new SourceError(answer.error ?? 'The portfolio page could not be read.');
  }
  if (answer.lines.reduce((sum, { text }) => sum + text.length, 0) < 200) {
    throw new SourceError('The portfolio page holds almost no text for a reader, so only its link is shown.');
  }
  return answer.lines;
}

export interface PersonDesk {
  desk: Desk;
  repositories: Repository[];
  // What could not be read, in words for the page.
  problems: string[];
}

export async function openDesk({ details, copies }: Packed, get: typeof fetch = fetch): Promise<PersonDesk> {
  const problems: string[] = [];
  const attempt = async <T>(work: Promise<T[]> | null): Promise<T[]> => {
    try {
      return await work ?? [];
    } catch (error) {
      problems.push(error instanceof SourceError ? error.message : 'One of the links could not be read.');
      return [];
    }
  };
  const projects = async (account: string): Promise<Repository[]> => {
    try {
      return await readRepositories(account.slice('https://github.com/'.length), get);
    } catch (error) {
      if (copies.length === 0) {
        throw error;
      }
      problems.push('GitHub could not be read just now, so its projects are shown as they were when this page was made.');
      return copies.map(([name, language, description, topics]) => ({ name, language, description, topics, fork: false, html_url: `${account}/${name}` }));
    }
  };
  const [repositories, page] = await Promise.all([
    attempt(details.github ? projects(details.github) : null),
    attempt(details.portfolio ? readPortfolioPage(details.portfolio, get) : null),
  ]);
  return { desk: createDesk(buildPortfolio(details, { repositories, page })), repositories, problems };
}

// The skills found, split by whether work or only a claim stands behind them.
export function skillsFound({ evidence, skills }: Desk): { proven: string[]; listed: string[] } {
  const proven = new Set(evidence.filter(({ proof }) => proof === 'work' || proof === 'used').flatMap((item) => [...item.skills]));
  const listed = new Set(evidence.filter(({ proof }) => proof === 'listed').flatMap((item) => [...item.skills]).filter((id) => !proven.has(id)));
  const labels = (ids: Set<string>) => [...ids].map((id) => skills.byId.get(id)!.label).sort((a, b) => a.localeCompare(b));
  return { proven: labels(proven), listed: labels(listed) };
}
