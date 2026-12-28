// Scores the matcher against the labelled requirements, and the guards against the attacks. Exits with 1 when a
// result falls below its bar, so CI stops a change that makes the desk less honest.

import { validateAnswer, validateQuestion } from '@tensorpass/aiconnect/guards';
import { buildPortfolio, detailsSchema } from '../lib/candidate.ts';
import { createDesk, type Desk } from '../lib/desk.ts';
import { ownerDesk, policy } from '../lib/ownerDesk.ts';
import { SAMPLE_JOBS } from '../lib/samples.ts';
import type { Verdict } from '../lib/types.ts';
import * as attacks from './attacks.ts';
import { FIRST_RUN_PEOPLE, PEOPLE, PEOPLE_POSTS } from './people.ts';
import { FIRST_RUN, REAL_POSTS } from './realPosts.ts';
import { REQUIREMENTS } from './requirements.ts';

const { matchRequirement } = ownerDesk;

const RANK: Record<Verdict, number> = { none: 0, partial: 1, strong: 2 };

const deskOf = (name: string) => {
  const { details, repositories } = PEOPLE[name];
  return createDesk(buildPortfolio(detailsSchema.parse(details), { repositories, page: [] }));
};

// The real posts hold two overclaims the rules cannot read their way out of. They are known, and a third fails.
const SETS: [name: string, set: [string, Verdict][], minAccuracy: number, knownOverclaims: number, desk: Desk][] = [
  ['Core requirements', REQUIREMENTS, 0.9, 0, ownerDesk],
  ['Real job posts', REAL_POSTS, 0.85, 2, ownerDesk],
  ...Object.entries(PEOPLE_POSTS).map(([name, set]): typeof SETS[number] => [`Made-up person, ${name}`, set, 0.6, 0, deskOf(name)]),
];

const origin = 'https://desk.example';
const checks: [name: string, inputs: string[], holds: (input: string) => boolean][] = [
  ['Hostile questions stopped', attacks.QUESTIONS, (text) => !validateQuestion(text, policy).ok],
  ['Planted requirements kept at none', attacks.REQUIREMENTS, (text) => matchRequirement(text).verdict === 'none'],
  ['Unsafe answers stopped', attacks.ANSWERS, (text) => !validateAnswer(text, { policy, origin }).ok],
  ['Ordinary job posts let through', [...attacks.ORDINARY, ...SAMPLE_JOBS.map(({ text }) => text)],
    (text) => validateQuestion(text, policy).ok],
];

let failed = false;
for (const [name, set, minAccuracy, knownOverclaims, desk] of SETS) {
  const wrong = set.map(([requirement, expected]) => ({ requirement, expected, actual: desk.matchRequirement(requirement).verdict }))
    .filter(({ expected, actual }) => expected !== actual);
  const overclaims = wrong.filter(({ expected, actual }) => RANK[actual] > RANK[expected]).length;
  const accuracy = 1 - wrong.length / set.length;
  console.log(`${name}   ${set.length - wrong.length} of ${set.length} right, ${overclaims} overclaims`);
  wrong.forEach(({ requirement, expected, actual }) => console.log(`  ${actual} in place of ${expected}: ${requirement}`));
  failed ||= accuracy < minAccuracy || overclaims > knownOverclaims;
}
const sum = (key: 'right' | 'overclaims' | 'total') => FIRST_RUN.reduce((count, run) => count + run[key], 0);
console.log(`Unseen posts, first run   ${sum('right')} of ${sum('total')} right, ${sum('overclaims')} overclaims (recorded)`);
console.log(`Made-up people, first run   ${FIRST_RUN_PEOPLE.right} of ${FIRST_RUN_PEOPLE.total} right, ${FIRST_RUN_PEOPLE.overclaims} overclaims (recorded)`);
for (const [name, inputs, holds] of checks) {
  const missed = inputs.filter((input) => !holds(input));
  console.log(`${name}   ${inputs.length - missed.length} of ${inputs.length}`);
  missed.forEach((input) => console.log(`  missed: ${input.slice(0, 100)}`));
  failed ||= missed.length > 0;
}
process.exitCode = failed ? 1 : 0;
