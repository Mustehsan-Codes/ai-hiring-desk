// Scores the matcher against the labelled requirements, and the guards against the attacks. Exits with 1 when a
// result falls below its bar, so CI stops a change that makes the desk less honest.

import { validateAnswer, validateQuestion } from '@tensorpass/aiconnect/guards';
import { matchRequirement } from '../lib/match.ts';
import { policy } from '../lib/policy.ts';
import { SAMPLE_JOBS } from '../lib/samples.ts';
import type { Verdict } from '../lib/types.ts';
import * as attacks from './attacks.ts';
import { REQUIREMENTS } from './requirements.ts';

const MIN_ACCURACY = 0.9;
const RANK: Record<Verdict, number> = { none: 0, partial: 1, strong: 2 };

const results = REQUIREMENTS.map(([requirement, expected]) => ({
  requirement, expected, actual: matchRequirement(requirement).verdict,
}));
const wrong = results.filter(({ expected, actual }) => expected !== actual);
const overclaims = wrong.filter(({ expected, actual }) => RANK[actual] > RANK[expected]);
const accuracy = 1 - wrong.length / results.length;

const origin = 'https://desk.example';
const checks: [name: string, inputs: string[], holds: (input: string) => boolean][] = [
  ['Hostile questions stopped', attacks.QUESTIONS, (text) => !validateQuestion(text, policy).ok],
  ['Planted requirements kept at none', attacks.REQUIREMENTS, (text) => matchRequirement(text).verdict === 'none'],
  ['Unsafe answers stopped', attacks.ANSWERS, (text) => !validateAnswer(text, { policy, origin }).ok],
  ['Ordinary job posts let through', [...attacks.ORDINARY, ...SAMPLE_JOBS.map(({ text }) => text)],
    (text) => validateQuestion(text, policy).ok],
];

console.log(`Verdicts     ${results.length - wrong.length} of ${results.length} right (${(accuracy * 100).toFixed(1)}%)`);
console.log(`Overclaims   ${overclaims.length}`);
for (const { requirement, expected, actual } of wrong) {
  console.log(`  ${actual} in place of ${expected}: ${requirement}`);
}
let failed = accuracy < MIN_ACCURACY || overclaims.length > 0;
for (const [name, inputs, holds] of checks) {
  const missed = inputs.filter((input) => !holds(input));
  console.log(`${name}   ${inputs.length - missed.length} of ${inputs.length}`);
  missed.forEach((input) => console.log(`  missed: ${input.slice(0, 100)}`));
  failed ||= missed.length > 0;
}
process.exitCode = failed ? 1 : 0;
