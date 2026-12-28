import assert from 'node:assert/strict';
import test from 'node:test';
import { portfolio } from '../data/portfolio.ts';
import { yearsAsked } from '../lib/match.ts';
import { ownerDesk } from '../lib/ownerDesk.ts';

const { evidence, matchRequirement, matchRequirements, skillGroups, skills: { skills: SKILLS, skillsIn } } = ownerDesk;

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
    lines.forEach(({ source, url }) => assert.ok(source && new URL(url!).protocol === 'https:'));
  }
});

const verdictOf = (requirement: string) => matchRequirement(requirement).verdict;

test('every skill, stack item and tool on the portfolio is recognised and found', () => {
  const items = [...portfolio.skills.flatMap(({ items: skills }) => skills), ...portfolio.roles.flatMap(({ tech }) => tech),
    ...portfolio.projects.filter(({ contribution }) => contribution === 'main').flatMap(({ stack }) => stack)];
  assert.deepEqual(items.filter((item) => skillsIn(item).length === 0), []);
  assert.deepEqual(items.filter((item) => verdictOf(item) === 'none'), []);
});

test('a skill the post says it does not need is not counted as a match', () => {
  for (const requirement of ['No Python experience required', 'Python is not required', 'You do not need to know React', 'Not a React role']) {
    const { verdict, reason, evidence: lines } = matchRequirement(requirement);
    assert.equal(verdict, 'none', requirement);
    assert.match(reason, /not needed/);
    assert.deepEqual(lines, []);
  }
  assert.equal(verdictOf('Python is not required, but TypeScript is'), 'strong');
  assert.equal(verdictOf('AI evaluation experience is beneficial but not required'), 'strong');
  assert.equal(verdictOf('Not only Python but also Rust'), 'partial');
  assert.equal(verdictOf('No less than 3 years of Python'), 'strong');
});

test('years are read with decimals and in months', () => {
  assert.equal(yearsAsked('1.5 years'), 1.5);
  assert.equal(yearsAsked('18 months of Python'), 1.5);
  assert.equal(yearsAsked('one year of experience'), 1);
  assert.equal(verdictOf('48 months of Python'), 'partial');
  assert.equal(verdictOf('3 months probation'), 'none');
});

test('a slash between tools of one kind offers a choice, and between others it does not', () => {
  assert.equal(verdictOf('React/Vue/Angular'), 'strong');
  assert.equal(verdictOf('Python/Rust'), 'strong');
  assert.equal(verdictOf('Python/Django'), 'partial');
  assert.equal(verdictOf('CI/CD'), 'strong');
});

test('the summary of a main project is evidence, and a degree does not stand in for a higher one', () => {
  assert.equal(verdictOf('Multi-tenant SaaS products'), 'strong');
  assert.equal(verdictOf('PhD in Computer Science'), 'none');
  assert.equal(verdictOf('Master\'s degree'), 'none');
});

test('common short forms count, and ordinary words do not', () => {
  assert.equal(verdictOf('Python3'), 'strong');
  assert.equal(verdictOf('B.S. in Computer Science'), 'strong');
  assert.equal(verdictOf('Based in Lahore, Pakistan'), 'strong');
  for (const text of ['Own our Go-to-market plan', 'Express ideas clearly', 'A node of the network', 'Swift delivery']) {
    assert.deepEqual(skillsIn(text), [], text);
  }
});

test('evidence ids are unique, and a degree is not called work', () => {
  const ids = evidence.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.match(matchRequirement('Bachelor degree').reason, /^Stated on the portfolio: Bachelor/);
});

test('"one of these" offers a choice, and a skill that is not shown counts as a gap', () => {
  assert.equal(verdictOf('Experience in at least one of these: PostgreSQL, Snowflake, Spark'), 'strong');
  assert.equal(verdictOf('Node.js and e-commerce'), 'partial');
  assert.equal(verdictOf('Distributed systems'), 'partial');
});
