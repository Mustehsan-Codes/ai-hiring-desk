import assert from 'node:assert/strict';
import test from 'node:test';
import { evidence } from '../lib/evidence.ts';
import { matchRequirement, matchRequirements, skillGroups, yearsAsked } from '../lib/match.ts';
import { SKILLS, skillsIn } from '../lib/skills.ts';

test('each skill id is unique, and every relation names a skill that exists', () => {
  const ids = SKILLS.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const { provenBy = [], near = [] } of SKILLS) {
    [...provenBy, ...near].forEach((id) => assert.ok(ids.includes(id), id));
  }
});

test('a name inside a longer one does not count, and neither does an ordinary word', () => {
  assert.deepEqual(skillsIn('React Native'), ['react-native']);
  assert.deepEqual(skillsIn('JavaScript'), ['javascript']);
  assert.deepEqual(skillsIn('go and express yourself'), []);
  assert.deepEqual(skillsIn('Go, C++ and .NET.'), ['go', 'cpp', 'csharp']);
});

test('alternatives form one group, and the rest are asked for one by one', () => {
  assert.deepEqual(skillGroups('TypeScript and React or Vue'), [['typescript'], ['react', 'vue']]);
  assert.deepEqual(skillGroups('Cloud (AWS, GCP)'), [['aws', 'gcp']]);
  assert.deepEqual(skillGroups('Queues such as Kafka, RabbitMQ'), [['kafka', 'rabbitmq'], ['queues']]);
});

test('the years asked for are the fewest a range allows', () => {
  assert.equal(yearsAsked('3-5 years of Python'), 3);
  assert.equal(yearsAsked('five years'), 5);
  assert.equal(yearsAsked('5+ yrs'), 5);
  assert.equal(yearsAsked('a yearly review'), null);
});

test('a listed skill is only partial, and too few years hold a proven one back', () => {
  assert.equal(matchRequirement('Kubernetes').verdict, 'partial');
  assert.equal(matchRequirement('Python').verdict, 'strong');
  const short = matchRequirement('6 years of Python');
  assert.equal(short.verdict, 'partial');
  assert.match(short.reason, /3 years of experience in total, and 6 asked for/);
});

test('a proven skill stays partial when the requirement asks for more than the skill', () => {
  for (const requirement of ['Postgres at scale', 'React libraries that other developers use', 'Design a public API and keep it stable across releases']) {
    const { verdict, reason } = matchRequirement(requirement);
    assert.equal(verdict, 'partial', requirement);
    assert.match(reason, /Not shown on the portfolio/);
  }
});

test('a team project proves only the work described as mine', () => {
  const ids = evidence.map(({ id }) => id).filter((id) => id.startsWith('project/owesome-talent/'));
  assert.deepEqual(ids, ['project/owesome-talent/work-1']);
});

test('every match but a gap carries evidence with a source and a URL, three lines at most', () => {
  const { matches, summary } = matchRequirements(['Python', 'Kubernetes', 'Rust', 'Fluent German']);
  assert.deepEqual(summary, { strong: 1, partial: 1, none: 2, total: 4 });
  for (const { verdict, evidence: lines } of matches) {
    assert.equal(lines.length > 0, verdict !== 'none');
    assert.ok(lines.length <= 3);
    lines.forEach(({ source, url }) => assert.ok(source && new URL(url).protocol === 'https:'));
  }
});
