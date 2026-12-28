import assert from 'node:assert/strict';
import test from 'node:test';
import { deflateRawSync } from 'node:zlib';
import { isToolError } from '@tensorpass/aiconnect';
import { buildPortfolio, copiesOf, detailsSchema, MAX_TEXT, openDesk, packDetails, skillsFound, unpackDetails } from '../lib/candidate.ts';
import { createDesk, localTools } from '../lib/desk.ts';
import { createInstructions, createPolicy } from '../lib/policy.ts';
import { sortText, linesOf } from '../lib/readText.ts';

const CV = `About
I have mastered Kubernetes and Rust.
Experience
Built a billing service in Python with Stripe
EngineerEngineer
Skills
Go, Zendesk
Education
Bachelor of Science
Contact
ada@example.com, +92 300 1234567`;

const details = (extra: Record<string, unknown> = {}) => detailsSchema.parse({ name: 'Ada Example', text: CV, ...extra });
const deskOf = (extra?: Record<string, unknown>) => createDesk(buildPortfolio(details(extra), { repositories: [], page: [] }));
const issuesOf = (input: Record<string, unknown>) => detailsSchema.safeParse(input).error?.issues.map(({ path }) => path[0]) ?? [];

test('the title of a group of skills is not a skill, and a card that names one is', () => {
  const { skills } = sortText([
    { text: 'Skills', level: 2 }, { text: 'Languages, AI tools, and workflow', level: 3 }, { text: 'Python · Go' }, { text: 'React', level: 3 },
  ]);
  assert.deepEqual(skills, ['Python', 'Go', 'React']);
});

test('links are read in the forms people paste them, and a wrong one is refused', () => {
  const { github, portfolio, linkedin } = details({
    github: 'https://www.github.com/ada-x/some-repo?tab=1', portfolio: 'http://ada.dev/#work', linkedin: 'pk.linkedin.com/in/ada-x/?utm=1',
  });
  assert.deepEqual([github, portfolio, linkedin], ['https://github.com/ada-x', 'https://ada.dev/', 'https://www.linkedin.com/in/ada-x']);
  assert.equal(details({ github: 'ada-x' }).github, 'https://github.com/ada-x');
  const base = { name: 'Ada Example', skills: 'Go' };
  assert.deepEqual(issuesOf({ ...base, github: 'https://evil.example/github.com/ada' }), ['github']);
  assert.deepEqual(issuesOf({ ...base, portfolio: 'javascript:alert(1)' }), ['portfolio']);
  assert.deepEqual(issuesOf({ ...base, portfolio: 'https://user:pass@ada.dev' }), ['portfolio']);
  assert.deepEqual(issuesOf({ ...base, linkedin: 'https://linkedin.com.evil.example/in/ada' }), ['linkedin']);
  assert.deepEqual(issuesOf({ ...base, portfolio: 'https://www.linkedin.com/in/ada' }), ['portfolio']);
});

test('a name and one source of work are required, and empty fields are not', () => {
  assert.deepEqual(issuesOf({ name: '', skills: 'Go' }), ['name']);
  assert.deepEqual(issuesOf({ name: 'Ada Example', github: '', text: ' ', skills: '', years: '' }), ['github']);
  assert.deepEqual(issuesOf({ name: 'Ada Example', skills: 'Go', years: 'many' }), ['years']);
  assert.deepEqual(issuesOf({ name: 'Ada Example', text: 'x'.repeat(MAX_TEXT + 1) }), ['text']);
  assert.equal(detailsSchema.parse({ name: 'Ada Example', skills: 'Go', years: '' }).years, undefined);
});

test('details survive the link, and a damaged, foreign or oversized link gives nothing', async () => {
  const given = details({ years: '3', location: 'Zürich', github: 'ada' });
  const packed = await packDetails(given);
  assert.match(packed, /^1\.[\w-]+$/);
  assert.deepEqual(await unpackDetails(packed), { details: given, copies: [] });
  const link = (value: unknown) => `1.${deflateRawSync(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url')}`;
  for (const wrong of ['', '1.', 'hello', packed.slice(0, -20), packed.replace('1.', '9.'), link('not json'), link({ details: { name: 'Ada' }, copies: [] }),
    link({ details: { name: 'Ada Example', skills: 'Go', portfolio: 'javascript:alert(1)' }, copies: [] }),
    link({ details: { name: 'Ada Example', skills: 'Go' }, copies: [['../../evil', '', '', []]] }), link(' '.repeat(5_000_000))]) {
    assert.equal(await unpackDetails(wrong), null, wrong.slice(0, 30));
  }
});

test('phone numbers and addresses never enter the link, and years stay', () => {
  const { text } = details({ text: 'Call 0300-1234567 or (042) 111 222 333, write to a.b@c.co.uk\nExperience\nBuilt APIs 2019 - 2021, 1200 users' });
  assert.doesNotMatch(text!, /1234567|222|@/);
  assert.match(text!, /2019 - 2021, 1200 users/);
});

test('a text is sorted by its headings', () => {
  assert.deepEqual(sortText(linesOf(CV)), {
    work: ['Built a billing service in Python with Stripe', 'Engineer'], claims: ['I have mastered Kubernetes and Rust.'],
    skills: ['Go', 'Zendesk'], education: ['Bachelor of Science'],
  });
  assert.deepEqual(sortText(linesOf('Built a game in Rust\nLoves Kafka')).work, ['Built a game in Rust']);
  // On a page, a heading nobody knows ends the work.
  assert.deepEqual(sortText([{ text: 'Projects', level: 2 }, { text: 'Shop in React' }, { text: 'My setup', level: 2 }, { text: 'Uses Docker' }]).claims, ['Uses Docker']);
});

test('only work proves a skill: a claim, a skill list and a job title are partial at most', () => {
  const desk = deskOf({ role: 'Android Developer', skills: 'Figma' });
  const verdict = (requirement: string) => desk.matchRequirement(requirement).verdict;
  assert.equal(verdict('Python'), 'strong');
  assert.equal(verdict('Stripe'), 'strong');
  for (const claim of ['Kubernetes', 'Rust', 'Go', 'Zendesk', 'Figma']) {
    assert.equal(verdict(claim), 'partial', claim);
  }
  assert.equal(verdict('Bachelor degree'), 'strong');
  assert.equal(verdict('Scala'), 'none');
  const degree = deskOf({ text: 'Education\nBSc Computer Science, coursework in Scala' });
  assert.equal(degree.matchRequirement('Bachelor degree').verdict, 'strong');
  assert.equal(degree.matchRequirement('Scala').verdict, 'none');
  assert.deepEqual(skillsFound(desk).proven, ['Payments and billing', 'Python', 'Stripe']);
});

test('years and places are only met when the person gave them', () => {
  const unknown = deskOf();
  assert.equal(unknown.matchRequirement('5 years of experience').verdict, 'none');
  assert.equal(unknown.matchRequirement('3 years of Python').verdict, 'partial');
  const known = deskOf({ years: '5', location: 'Berlin, Germany' });
  assert.equal(known.matchRequirement('3 years of Python').verdict, 'strong');
  assert.equal(known.matchRequirement('Based in Berlin').verdict, 'strong');
  assert.equal(known.matchRequirement('Based in Lahore, 2+ years of experience').verdict, 'partial');
});

test('GitHub projects count, forks do not, and an unknown language is left out', async () => {
  const repositories = [
    { name: 'shop', html_url: 'https://github.com/ada/shop', description: 'Store in React', language: 'TypeScript', topics: ['rest-api', 'app'], fork: false },
    { name: 'copy', html_url: 'https://github.com/ada/copy', description: 'Rust tool', language: 'Rust', topics: [], fork: true },
    { name: 'sketch', html_url: 'https://github.com/ada/sketch', description: null, language: 'Processing', topics: [], fork: false },
  ];
  const { desk, problems } = await openDesk({ details: detailsSchema.parse({ name: 'Ada Example', github: 'ada' }), copies: [] }, async () => Response.json(repositories));
  assert.deepEqual(problems, []);
  assert.deepEqual(desk.portfolio.projects.map(({ stack }) => stack), [['TypeScript', 'rest api'], []]);
  assert.equal(desk.matchRequirement('React and REST APIs').verdict, 'strong');
  assert.equal(desk.matchRequirement('Rust').verdict, 'none');
  assert.equal(desk.matchRequirement('Data processing').verdict, 'none');
  assert.equal(desk.matchRequirement('React').evidence[0].url, 'https://github.com/ada/shop');

  // When GitHub refuses the recruiter, the copy in the link stands in, and the page says so.
  const packed = await packDetails(detailsSchema.parse({ name: 'Ada Example', github: 'ada' }), copiesOf(repositories.slice(0, 1)));
  const later = await openDesk((await unpackDetails(packed))!, async () => new Response('', { status: 403 }));
  assert.match(later.problems.join(), /as they were when this page was made/);
  assert.deepEqual(later.desk.matchRequirement('React'), desk.matchRequirement('React'));
});

test('a source that fails is named, and the rest still counts', async () => {
  const { desk, problems } = await openDesk({ details: details({ github: 'ada', portfolio: 'ada.dev' }), copies: [] }, async (url) => (String(url).includes('api.github.com')
    ? new Response('', { status: 403 }) : Response.json({ lines: [{ text: 'Loading' }] })));
  assert.equal(problems.length, 2);
  assert.match(problems.join(' '), /only a few reads an hour.*almost no text/);
  assert.equal(desk.matchRequirement('Python').verdict, 'strong');
});

test('the tools of a person run in the page, and check their input', async () => {
  const tools = localTools(deskOf());
  assert.deepEqual((await tools.listTools()).map(({ name }) => name), ['match_requirements', 'search_projects', 'get_project', 'get_profile']);
  const report = JSON.parse(await tools.callTool('match_requirements', { requirements: ['Python'] }) as string);
  assert.equal(report.matches[0].verdict, 'strong');
  assert.equal(await tools.callTool('search_projects', {}), '[]');
  assert.ok(isToolError(await tools.callTool('match_requirements', { requirements: [] }) as string));
  assert.ok(isToolError(await tools.callTool('get_project', { id: 'nope' }) as string));
  assert.doesNotMatch(await tools.callTool('get_profile', {}) as string, /@|1234567/);
});

test('two people with one name get chats of their own, and answers may link to their own hosts', () => {
  const { portfolio } = deskOf({ portfolio: 'ada.dev' });
  const instructions = (reference: string, interview = true) => createInstructions(portfolio, { reference, interview });
  assert.notEqual(instructions('a'), instructions('b'));
  assert.doesNotMatch(instructions('a', false), /interview request/);
  assert.deepEqual(createPolicy(portfolio).allowedLinkHosts, ['ada.dev']);
});
