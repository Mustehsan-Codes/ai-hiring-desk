// The public projects of a GitHub account, read from the visitor's browser with no key. GitHub allows 60 such reads an
// hour from one address, and one is enough here.

import { z } from 'zod';

const repositories = z.array(z.object({
  name: z.string().max(100),
  html_url: z.url({ protocol: /^https$/, hostname: /^github\.com$/ }),
  description: z.string().nullable(),
  language: z.string().nullable(),
  topics: z.array(z.string()).default([]),
  fork: z.boolean(),
}));

export type Repository = z.infer<typeof repositories>[number];

export class SourceError extends Error {}

export async function readRepositories(username: string, get: typeof fetch = fetch): Promise<Repository[]> {
  let response: Response;
  try {
    response = await get(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&type=owner`, {
      headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new SourceError('GitHub could not be reached, so its projects are missing here.');
  }
  if (response.status === 404) {
    throw new SourceError(`GitHub has no account named ${username}.`);
  }
  if (!response.ok) {
    throw new SourceError('GitHub allows only a few reads an hour, and yours are used up. Its projects are missing here, so try again later.');
  }
  const parsed = repositories.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    throw new SourceError('GitHub gave an answer this page could not read, so its projects are missing here.');
  }
  // A fork is mostly the work of others.
  return parsed.data.filter(({ fork }) => !fork);
}
