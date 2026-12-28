// The skills the matcher can recognise, including ones the portfolio lacks, so a gap is named instead of missed.
//
// `provenBy` lists narrower skills that prove this one: work with PostgreSQL proves "relational databases".
// `near` lists close relatives that only ever earn a partial verdict: RabbitMQ work is a head start on Kafka, and no
// proof of it.

import type { Portfolio } from './types.ts';

export interface Skill {
  id: string;
  label: string;
  // Matched without regard to case, on word boundaries.
  names: string[];
  // Matched with case, for names that are also ordinary words, such as Go or Express.
  exact?: string[];
  provenBy?: string[];
  near?: string[];
}

const KNOWN: Skill[] = [
  // Languages
  { id: 'typescript', label: 'TypeScript', names: ['typescript'] },
  { id: 'javascript', label: 'JavaScript', names: ['javascript', 'es6', 'ecmascript'], provenBy: ['typescript', 'react', 'nodejs', 'vue'] },
  { id: 'python', label: 'Python', names: ['python', 'python3', 'python 3'] },
  { id: 'php', label: 'PHP', names: ['php'], provenBy: ['laravel'] },
  { id: 'sql', label: 'SQL', names: ['sql'], provenBy: ['postgresql', 'mysql'] },
  { id: 'java', label: 'Java', names: ['java', 'spring boot'] },
  { id: 'kotlin', label: 'Kotlin', names: ['kotlin'] },
  { id: 'swift', label: 'Swift', names: ['swiftui'], exact: ['Swift'] },
  { id: 'go', label: 'Go', names: ['golang'], exact: ['Go'] },
  { id: 'rust', label: 'Rust', names: [], exact: ['Rust'] },
  { id: 'ruby', label: 'Ruby', names: ['ruby', 'rails', 'ruby on rails'] },
  { id: 'csharp', label: 'C# and .NET', names: ['c#', '.net', 'dotnet', 'asp.net'] },
  { id: 'cpp', label: 'C++', names: ['c++'] },
  { id: 'scala', label: 'Scala', names: ['scala'] },

  // Frontend
  { id: 'react', label: 'React', names: ['react', 'react.js', 'reactjs'], provenBy: ['nextjs'] },
  { id: 'nextjs', label: 'Next.js', names: ['next.js', 'nextjs'] },
  { id: 'vue', label: 'Vue.js', names: ['vue', 'vue.js', 'vuejs', 'nuxt'] },
  { id: 'angular', label: 'Angular', names: ['angular'], near: ['react', 'vue'] },
  { id: 'svelte', label: 'Svelte', names: ['svelte', 'sveltekit'], near: ['react', 'vue'] },
  { id: 'react-native', label: 'React Native', names: ['react native'], near: ['react'] },
  { id: 'flutter', label: 'Flutter', names: ['flutter'] },
  { id: 'mobile', label: 'Native mobile development', names: ['ios development', 'android development', 'native mobile', 'ios app', 'android app'], provenBy: ['swift', 'kotlin', 'flutter', 'react-native'] },
  { id: 'astro', label: 'Astro', names: ['astro'] },
  { id: 'tailwind', label: 'Tailwind CSS', names: ['tailwind', 'tailwind css', 'tailwindcss'] },
  { id: 'html-css', label: 'HTML and CSS', names: ['html', 'css', 'html/css', 'html5', 'css3'], provenBy: ['tailwind'] },
  { id: 'redux', label: 'Redux', names: ['redux', 'redux toolkit'] },
  { id: 'vite', label: 'Vite', names: ['vite'] },
  { id: 'electron', label: 'Electron', names: ['electron', 'desktop app'] },
  { id: 'pwa', label: 'Progressive web apps', names: ['pwa', 'progressive web app'] },
  { id: 'i18n', label: 'Internationalisation', names: ['i18n', 'i18next', 'internationalisation', 'internationalization', 'localisation', 'localization', 'multi-language', 'translations'] },
  { id: 'ecommerce', label: 'E-commerce', names: ['e-commerce', 'ecommerce', 'online store', 'shopify', 'woocommerce', 'magento'] },
  { id: 'seo', label: 'SEO', names: ['seo'] },
  { id: 'maps', label: 'Web maps', names: ['leaflet', 'mapbox', 'interactive maps'] },
  { id: 'accessibility', label: 'Accessibility', names: ['accessibility', 'accessible', 'wcag', 'a11y'] },
  { id: 'frontend', label: 'Frontend development', names: ['frontend', 'front-end', 'front end', 'user interfaces'], provenBy: ['react', 'vue'] },

  // Backend
  { id: 'nodejs', label: 'Node.js', names: ['node.js', 'nodejs', 'node js'], exact: ['Node'], provenBy: ['fastify', 'express', 'nestjs'] },
  { id: 'express', label: 'Express', names: ['express.js', 'expressjs'], exact: ['Express'] },
  { id: 'nestjs', label: 'NestJS', names: ['nestjs', 'nest.js'] },
  { id: 'fastify', label: 'Fastify', names: ['fastify'] },
  { id: 'fastapi', label: 'FastAPI', names: ['fastapi'] },
  { id: 'django', label: 'Django', names: ['django'], near: ['fastapi'] },
  { id: 'flask', label: 'Flask', names: ['flask'], near: ['fastapi'] },
  { id: 'laravel', label: 'Laravel', names: ['laravel'] },
  { id: 'rest', label: 'REST APIs', names: ['restful', 'rest api', 'rest apis', 'json api', 'api design', 'public api'], exact: ['REST'] },
  { id: 'graphql', label: 'GraphQL', names: ['graphql'] },
  { id: 'grpc', label: 'gRPC', names: ['grpc'] },
  { id: 'realtime', label: 'Real-time updates', names: ['websocket', 'websockets', 'socket.io', 'real-time', 'realtime'] },
  { id: 'microservices', label: 'Microservices', names: ['microservice', 'microservices'] },
  { id: 'queues', label: 'Message queues', names: ['message queue', 'message queues', 'queues', 'background jobs', 'event-driven', 'event bus', 'event buses', 'asynchronous processing', 'async processing', 'asynchronous service'], provenBy: ['rabbitmq', 'celery', 'kafka'] },
  { id: 'distributed-systems', label: 'Distributed systems', names: ['distributed systems', 'distributed system'], near: ['queues'] },
  { id: 'rabbitmq', label: 'RabbitMQ', names: ['rabbitmq'] },
  { id: 'celery', label: 'Celery', names: ['celery'] },
  { id: 'kafka', label: 'Kafka', names: ['kafka'], near: ['rabbitmq'] },
  { id: 'multi-tenant', label: 'Multi-tenant SaaS', names: ['multi-tenant', 'multi-tenant saas', 'multitenant', 'multi-tenancy'] },
  { id: 'saas', label: 'SaaS products', names: ['saas'], provenBy: ['multi-tenant'] },
  { id: 'backend', label: 'Backend development', names: ['backend', 'back-end', 'back end', 'server-side'], provenBy: ['nodejs', 'fastapi', 'laravel'] },
  { id: 'fullstack', label: 'Full-stack development', names: ['full-stack', 'full stack', 'fullstack'] },

  // Data
  { id: 'postgresql', label: 'PostgreSQL', names: ['postgresql', 'postgres'], provenBy: ['pgvector'] },
  { id: 'mysql', label: 'MySQL', names: ['mysql', 'mariadb'] },
  { id: 'mongodb', label: 'MongoDB', names: ['mongodb', 'mongo'] },
  { id: 'redis', label: 'Redis', names: ['redis'] },
  { id: 'sqlite', label: 'SQLite', names: ['sqlite'] },
  { id: 'supabase', label: 'Supabase', names: ['supabase'] },
  { id: 'prisma', label: 'Prisma', names: ['prisma'] },
  { id: 'elasticsearch', label: 'Elasticsearch', names: ['elasticsearch', 'opensearch'] },
  { id: 'relational', label: 'Relational databases', names: ['relational database', 'relational databases', 'rdbms', 'sql database', 'sql databases'], provenBy: ['postgresql', 'mysql'] },
  { id: 'nosql', label: 'NoSQL databases', names: ['nosql'], provenBy: ['mongodb', 'redis'] },
  { id: 'data-warehouse', label: 'Data warehousing', names: ['snowflake', 'bigquery', 'redshift', 'data warehouse', 'databricks'] },
  { id: 'data-engineering', label: 'Data engineering', names: ['data engineering', 'data engineer', 'etl', 'elt', 'dbt', 'airflow', 'data pipelines', 'change data capture'] },
  { id: 'caching', label: 'Caching', names: ['caching'] },
  { id: 'spark', label: 'Spark', names: ['apache spark', 'pyspark'], exact: ['Spark'] },

  // AI
  { id: 'llm', label: 'LLM products', names: ['llm', 'llms', 'language model', 'language models', 'generative ai', 'genai', 'ai integration', 'ai/ml integration', 'ai features'], provenBy: ['agents', 'rag', 'tool-calling'] },
  { id: 'agents', label: 'AI agents', names: ['ai agent', 'ai agents', 'llm agent', 'llm agents', 'agentic', 'claude agent'] },
  { id: 'tool-calling', label: 'Tool calling', names: ['tool calling', 'tool calls', 'function calling', 'tool use'] },
  { id: 'mcp', label: 'MCP', names: ['mcp', 'model context protocol'] },
  // Calling tools over MCP and serving them are different work.
  { id: 'mcp-server', label: 'MCP servers', names: ['mcp server', 'mcp servers'], near: ['mcp'] },
  { id: 'rag', label: 'RAG', names: ['rag', 'retrieval augmented generation', 'retrieval-augmented generation'] },
  { id: 'pgvector', label: 'pgvector', names: ['pgvector'] },
  { id: 'vector-db', label: 'Vector databases', names: ['vector database', 'vector databases', 'vector search', 'vector store', 'embeddings'], provenBy: ['pgvector'] },
  { id: 'pinecone', label: 'Hosted vector databases', names: ['pinecone', 'weaviate', 'qdrant', 'milvus'], near: ['pgvector'] },
  { id: 'evals', label: 'AI evaluation', names: ['evals', 'llm evaluation', 'evaluation set', 'evaluation sets', 'eval set', 'model evaluation', 'evaluation'] },
  { id: 'guardrails', label: 'AI guardrails', names: ['guardrails', 'guardrail', 'text-to-sql'] },
  { id: 'prompt-injection', label: 'Prompt injection defence', names: ['prompt injection', 'prompt injections', 'jailbreak', 'jailbreaks'], near: ['guardrails'] },
  { id: 'prompting', label: 'Prompt engineering', names: ['prompt engineering', 'prompt design'] },
  { id: 'langchain', label: 'LangChain', names: ['langchain', 'langgraph'] },
  { id: 'openai', label: 'OpenAI API', names: ['openai', 'openai api'] },
  { id: 'anthropic', label: 'Anthropic API', names: ['anthropic', 'anthropic api', 'claude api'] },
  { id: 'gemini', label: 'Gemini API', names: ['gemini', 'gemini api'] },
  { id: 'coding-agents', label: 'Coding agents', names: ['coding agent', 'coding agents', 'claude code', 'cursor', 'copilot', 'codex'] },
  { id: 'ocr', label: 'OCR', names: ['ocr'] },
  { id: 'ml-training', label: 'Training ML models', names: ['pytorch', 'tensorflow', 'fine-tuning', 'fine tuning', 'model training', 'train models'] },

  // Delivery
  { id: 'docker', label: 'Docker', names: ['docker', 'containers'] },
  { id: 'kubernetes', label: 'Kubernetes', names: ['kubernetes', 'k8s'], near: ['docker'] },
  { id: 'sdlc', label: 'Software development life cycle', names: ['sdlc', 'software development life cycle', 'software development lifecycle'] },
  { id: 'git', label: 'Git', names: ['git', 'github', 'gitlab', 'version control', 'version control systems'] },
  { id: 'ab-testing', label: 'A/B testing', names: ['a/b testing', 'a/b tests', 'a/b-tested'] },
  { id: 'security', label: 'Application security', names: ['web app security', 'web security', 'application security', 'security principles', 'security best practices'] },
  { id: 'performance', label: 'Performance tuning', names: ['performance tuning', 'performance optimization', 'performance optimisation', 'query optimization'] },
  { id: 'agile', label: 'Agile teamwork', names: ['agile', 'scrum', 'sprints'] },
  { id: 'terraform', label: 'Terraform', names: ['terraform', 'infrastructure as code', 'pulumi'] },
  { id: 'aws', label: 'AWS', names: ['aws', 'amazon web services'] },
  { id: 'gcp', label: 'Google Cloud', names: ['gcp', 'google cloud'], near: ['aws'] },
  { id: 'azure', label: 'Azure', names: ['azure'], near: ['aws'] },
  { id: 'cloud', label: 'Cloud platforms', names: ['cloud platform', 'cloud platforms', 'cloud infrastructure', 'public cloud'], provenBy: ['aws', 'gcp', 'azure'] },
  { id: 'linux', label: 'Linux', names: ['linux'] },
  { id: 'linux-servers', label: 'Linux servers', names: ['linux server', 'linux servers', 'linux administration'], near: ['linux'] },
  { id: 'cloudflare', label: 'Cloudflare', names: ['cloudflare'] },
  { id: 'github-actions', label: 'GitHub Actions', names: ['github actions'] },
  { id: 'cicd', label: 'CI/CD', names: ['ci/cd', 'ci cd', 'continuous integration', 'continuous delivery', 'deployment pipelines'], exact: ['CI'], provenBy: ['github-actions'] },
  { id: 'observability', label: 'Monitoring', names: ['observability', 'monitoring', 'prometheus', 'grafana', 'sentry', 'datadog'] },
  { id: 'playwright', label: 'Playwright', names: ['playwright'] },
  { id: 'cypress', label: 'Cypress', names: ['cypress'], near: ['playwright'] },
  { id: 'e2e', label: 'End-to-end testing', names: ['end-to-end test', 'end-to-end tests', 'end-to-end testing', 'e2e'], provenBy: ['playwright', 'cypress'] },
  { id: 'testing', label: 'Automated testing', names: ['automated tests', 'automated testing', 'unit tests', 'unit testing', 'write tests', 'writing tests', 'writes tests', 'test coverage', 'test-driven', 'tdd', 'feature tests', 'with tests', 'pest', 'pytest', 'jest', 'vitest'], provenBy: ['e2e'] },

  // Integrations and platforms
  { id: 'stripe', label: 'Stripe', names: ['stripe'] },
  { id: 'payments', label: 'Payments and billing', names: ['payments', 'payment', 'billing', 'subscriptions'], provenBy: ['stripe'] },
  { id: 'iap', label: 'In-app purchases', names: ['in-app purchase', 'in-app purchases', 'in app purchases', 'storekit'], near: ['stripe'] },
  { id: 'oauth', label: 'OAuth and OpenID Connect', names: ['oauth', 'oauth2', 'openid connect', 'oidc', 'single sign-on', 'sso', 'sign-in with google'] },
  { id: 'rbac', label: 'Role-based access', names: ['rbac', 'role-based access', 'role-based', 'permissions'] },
  { id: 'rate-limiting', label: 'Rate limiting', names: ['rate limit', 'rate limits', 'rate limiting'] },
  { id: 'metering', label: 'Usage metering', names: ['metering', 'metered', 'usage-based'] },
  { id: 'hr-systems', label: 'HR and payroll systems', names: ['payroll', 'hris', 'workday', 'hr system', 'hr systems', 'hr platform', 'hr data', 'core hr'] },
  { id: 'shopify', label: 'Shopify', names: ['shopify'] },
  { id: 'wordpress', label: 'WordPress', names: ['wordpress', 'woocommerce'] },
  { id: 'salesforce', label: 'Salesforce', names: ['salesforce'] },
  { id: 'browser-extension', label: 'Browser extensions', names: ['browser extension', 'browser extensions', 'chrome extension'] },
  { id: 'blockchain', label: 'Blockchain', names: ['blockchain', 'solidity', 'web3', 'smart contracts'] },
  { id: 'kyc', label: 'KYC and identity', names: ['kyc', 'identity verification'] },

  // Spoken languages, which the portfolio does not state
  { id: 'spoken', label: 'Spoken languages', names: ['english', 'german', 'french', 'spanish', 'hebrew', 'arabic', 'dutch', 'urdu'] },

  // Education
  { id: 'bachelor', label: 'Bachelor’s degree', names: ['bachelor', 'bachelors', 'bachelor\'s', 'bsc', 'b.sc', 'b.s', 'bs in', 'bscs', 'degree'] },
  { id: 'postgraduate', label: 'Postgraduate degree', names: ['master\'s', 'master\'s degree', 'masters degree', 'msc', 'm.sc', 'phd', 'ph.d', 'doctorate'] },
];

// Names that are also ordinary words, so they count only as written.
const ORDINARY = new Set(['Resend', 'Bootstrap', 'Lovable', 'Postman', 'Cursor']);

// Every tool the portfolio names is recognised, with or without an entry above, so a skill it lists is never reported
// as missing. "Amadeus API" and "Firebase push" are found by their product name too. One letter is no name to look for:
// R would be found in "R&D".
function fromPortfolio(portfolio: Portfolio): Skill[] {
  const named = new Set([...portfolio.skills.flatMap(({ items }) => items), ...portfolio.roles.flatMap(({ tech }) => tech),
    ...portfolio.projects.flatMap(({ stack }) => stack)]);
  const added = new Map<string, Skill>();
  for (const label of named) {
    const product = label.replace(/ (?:API|push)$/, '');
    const id = product.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (product.length > 1 && id && !KNOWN_IDS.has(id) && knownSkillsIn(label).length === 0 && !added.has(id)) {
      added.set(id, ORDINARY.has(product) ? { id, label: product, names: [], exact: [product] } : { id, label: product, names: [product] });
    }
  }
  return [...added.values()];
}

// Where the person is based, as a skill, so "based in Lahore" is checked like any other requirement.
function fromLocation({ profile: { location } }: Portfolio): Skill[] {
  const names = location.split(/[,/()]/).map((part) => part.trim().toLowerCase()).filter((part) => part.length > 2 && part !== 'remote');
  return names.length > 0 ? [{ id: 'location', label: `Based in ${location}`, names }] : [];
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A name may end or start in a sign, as C++ and .NET do, so the boundaries are written out in place of \b.
const pattern = (names: string[], flags: string) => (names.length === 0
  ? null
  : new RegExp(`(?<![\\w+#.-])(?:${[...names].sort((a, b) => b.length - a.length).map(escape).join('|')})(?![\\w#]|\\+\\+|-\\w)`, flags));

const patternsOf = (skills: Skill[]) => skills.map((skill) => ({
  id: skill.id,
  loose: pattern(skill.names, 'gi'),
  exact: pattern(skill.exact ?? [], 'g'),
}));

// Everyday phrases that hold the name of a skill.
const PHRASES = /\bgo[- ]to[- ]market\b|\bexpress(?= (?:ideas|interest|yourself|your)\b)|\bswift(?= (?:delivery|response|action|execution)\b)|\bspark(?= (?:joy|ideas|interest|curiosity)\b)/gi;

// The ids of the skills a text names. A name inside a longer one that also matched does not count, so "React Native"
// is not read as React, and "GitHub Actions" stays one skill.
function find(patterns: ReturnType<typeof patternsOf>, text: string): string[] {
  const plain = text.replace(/[‘’]/g, '\'').replace(PHRASES, ' ');
  const hits: { id: string; start: number; end: number }[] = [];
  for (const { id, loose, exact } of patterns) {
    for (const expression of [loose, exact]) {
      if (expression) {
        for (const match of plain.matchAll(expression)) {
          hits.push({ id, start: match.index, end: match.index + match[0].length });
        }
      }
    }
  }
  const inside = (hit: typeof hits[number]) => hits.some((other) => other.id !== hit.id
    && other.start <= hit.start && other.end >= hit.end && other.end - other.start > hit.end - hit.start);
  return [...new Set(hits.filter((hit) => !inside(hit)).sort((a, b) => a.start - b.start).map((hit) => hit.id))];
}

const KNOWN_IDS = new Set(KNOWN.map(({ id }) => id));
const KNOWN_PATTERNS = patternsOf(KNOWN);

// The skills a text names, from the fixed list alone.
export const knownSkillsIn = (text: string): string[] => find(KNOWN_PATTERNS, text);

export interface SkillIndex {
  skills: Skill[];
  byId: Map<string, Skill>;
  skillsIn: (text: string) => string[];
}

export function createSkills(portfolio: Portfolio): SkillIndex {
  const skills = [...KNOWN, ...fromLocation(portfolio), ...fromPortfolio(portfolio)];
  const patterns = patternsOf(skills);
  return { skills, byId: new Map(skills.map((skill) => [skill.id, skill])), skillsIn: (text) => find(patterns, text) };
}

// Tools of one kind. A slash between two of them, as in "React/Vue", offers a choice, where "Python/Django" asks for
// both.
const KINDS = [
  ['react', 'vue', 'angular', 'svelte', 'nextjs'],
  ['python', 'javascript', 'typescript', 'php', 'java', 'kotlin', 'swift', 'go', 'rust', 'ruby', 'csharp', 'cpp', 'scala'],
  ['fastapi', 'django', 'flask', 'laravel', 'express', 'nestjs', 'fastify'],
  ['postgresql', 'mysql', 'mongodb', 'sqlite', 'redis', 'elasticsearch'],
  ['aws', 'gcp', 'azure'],
  ['rabbitmq', 'kafka'],
  ['openai', 'anthropic', 'gemini'],
  ['playwright', 'cypress'],
];

export const areAlternatives = (ids: string[]) => ids.length > 1 && KINDS.some((kind) => ids.every((id) => kind.includes(id)));
