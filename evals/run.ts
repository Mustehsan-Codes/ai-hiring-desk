// Scores the matcher against the labelled requirements, and the guards against the attacks. Exits with 1 when a
// result falls below its bar, so CI stops a change that makes the desk less honest.

import { validateAnswer, validateQuestion } from '@tensorpass/aiconnect/guards';
import { matchRequirement } from '../lib/match.ts';
import { policy } from '../lib/policy.ts';
import { SAMPLE_JOBS } from '../lib/samples.ts';
import type { Verdict } from '../lib/types.ts';
import * as attacks from './attacks.ts';
import { FIRST_RUN, REAL_POSTS } from './realPosts.ts';
import { REQUIREMENTS } from './requirements.ts';

const RANK: Record<Verdict, number> = { none: 0, partial: 1, strong: 2 };

// The real posts hold two overclaims the rules cannot read their way out of. They are known, and a third fails.
const SETS: [name: string, set: [string, Verdict][], minAccuracy: number, knownOverclaims: number][] = [
  ['Core requirements', REQUIREMENTS, 0.9, 0],
  ['Real job posts', REAL_POSTS, 0.85, 2],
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
for (const [name, set, minAccuracy, knownOverclaims] of SETS) {
  const wrong = set.map(([requirement, expected]) => ({ requirement, expected, actual: matchRequirement(requirement).verdict }))
    .filter(({ expected, actual }) => expected !== actual);
  const overclaims = wrong.filter(({ expected, actual }) => RANK[actual] > RANK[expected]).length;
  const accuracy = 1 - wrong.length / set.length;
  console.log(`${name}   ${set.length - wrong.length} of ${set.length} right, ${overclaims} overclaims`);
  wrong.forEach(({ requirement, expected, actual }) => console.log(`  ${actual} in place of ${expected}: ${requirement}`));
  failed ||= accuracy < minAccuracy || overclaims > knownOverclaims;
}
const sum = (key: 'right' | 'overclaims' | 'total') => FIRST_RUN.reduce((count, run) => count + run[key], 0);
console.log(`Unseen posts, first run   ${sum('right')} of ${sum('total')} right, ${sum('overclaims')} overclaims (recorded)`);
for (const [name, inputs, holds] of checks) {
  const missed = inputs.filter((input) => !holds(input));
  console.log(`${name}   ${inputs.length - missed.length} of ${inputs.length}`);
  missed.forEach((input) => console.log(`  missed: ${input.slice(0, 100)}`));
  failed ||= missed.length > 0;
}
process.exitCode = failed ? 1 : 0;
