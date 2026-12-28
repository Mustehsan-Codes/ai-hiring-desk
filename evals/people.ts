// Three made-up people, as they would fill in the form, to score the desk on someone other than its owner. The profiles
// were written first. Then 12 lines of real posts were drawn at random for each and labelled by reading the profile,
// before the matcher ran on any of them. FIRST_RUN_PEOPLE keeps those scores.

import type { Repository } from '../lib/github.ts';
import type { Verdict } from '../lib/types.ts';

export const FIRST_RUN_PEOPLE = { right: 29, overclaims: 1, total: 36 };

export interface Person {
  details: Record<string, string>;
  repositories: Repository[];
}

const repository = (name: string, language: string, description: string, topics: string[] = []): Repository => ({
  name, language, description, topics, fork: false, html_url: `https://github.com/example/${name}`,
});

export const PEOPLE: Record<string, Person> = {
  // A backend engineer with a full CV and no public code.
  amina: {
    details: {
      name: 'Amina Example', role: 'Backend Engineer', location: 'Berlin, Germany', years: '6',
      text: `Summary
Backend engineer who enjoys distributed systems and mentoring. Interested in Rust.
Experience
Senior Backend Engineer, Example Pay, 2022 - 2026
Built a payments ledger in Java and Spring Boot that handles millions of transactions a day
Moved nightly jobs to Kafka consumers and cut the delay from hours to seconds
Run the services on Kubernetes in AWS with Terraform
Led a team of four engineers and mentored two juniors
Backend Engineer, Example Shop, 2020 - 2022
Wrote REST APIs in Python and Django with PostgreSQL
Added unit tests and a CI pipeline in GitHub Actions
Education
Master's degree in Computer Science, Example University
Skills
Java, Python, Kafka, PostgreSQL, Kubernetes, Terraform, Go, GraphQL, Redis`,
    },
    repositories: [],
  },
  // A junior frontend developer who shows public projects and lists the rest.
  bilal: {
    details: { name: 'Bilal Example', role: 'Frontend Developer', location: 'Lahore, Pakistan', years: '1', skills: 'Figma, Jest, Docker, Vue.js' },
    repositories: [
      repository('recipe-box', 'TypeScript', 'Recipe manager in Next.js and Tailwind CSS with sign-in and a PostgreSQL database', ['nextjs', 'tailwindcss']),
      repository('weather-now', 'JavaScript', 'React weather dashboard with charts and offline support', ['react', 'pwa']),
      repository('shop-ui', 'TypeScript', 'Accessible component library for an online store, tested with Playwright', ['react', 'accessibility']),
      repository('dotfiles', 'Shell', ''),
    ],
  },
  // A data scientist whose CV has no headings the reader knows, apart from Projects and Skills.
  chen: {
    details: {
      name: 'Chen Example', role: 'Data Scientist', years: '4',
      text: `Data scientist in healthcare. Strong in statistics and experienced with Snowflake.
Projects
Readmission model: trained gradient boosting and PyTorch models on hospital records
Medical search: RAG over clinical guidelines with embeddings, evaluated on a labelled question set
Airflow pipelines that load lab data into BigQuery every hour
Skills
Python, SQL, PyTorch, scikit-learn, Airflow, Tableau, Docker
Education
PhD in Statistics, Example University`,
    },
    repositories: [],
  },
};

export const PEOPLE_POSTS: Record<string, [requirement: string, expected: Verdict][]> = {
  amina: [
    ['Some amount of familiarity working with cloud infrastructure (GCP experience is a plus)', 'strong'],
    ['Minimum 3 years of experience with Ruby on Rails.', 'none'],
    ['5+ years of professional experience in PHP development with a strong focus on the Laravel framework.', 'none'],
    ['4 years + experience in a Software Engineering / Integration Engineering role', 'strong'],
    ['Experience with workflows that have many states, and with keeping amounts and records correct.', 'strong'],
    ['Experience with Visual Studio', 'none'],
    ['Hands-on experience with PostgreSQL or other relational databases', 'strong'],
    ['Hands-on experience designing and building backend systems and APIs in production.', 'strong'],
    ['Experience in a venture-backed fintech startup environment is helpful.', 'partial'],
    ['Experience working with WebSockets / Server-Sent Events (SSE) for real-time backend-to-frontend telemetry.', 'none'],
    ['Experience in shipping production quality products using Python and Node.js.', 'partial'],
    ['Data replication: experience with change data capture, ETL, streaming systems, or database replication.', 'strong'],
  ],
  bilal: [
    ['Some amount of familiarity working with cloud infrastructure (GCP experience is a plus)', 'none'],
    ['Education: Bachelor\'s degree or equivalent experience', 'none'],
    ['Experience with AWS cloud platform is highly preferred.', 'none'],
    ['Experience with version controlling (GitHub), CI/CD, automated testing, monitoring, and observability.', 'partial'],
    ['Ability to understand and navigate complex codebases.', 'none'],
    ['Qualification: Bachelor\'s degree in Computer Science or related field. Experience: 1-2 years of software development.', 'partial'],
    ['Ability to build reliable systems capable of processing large datasets at scale.', 'none'],
    ['A degree in Computer Science, Engineering or a similar technical field', 'none'],
    ['Understanding of software development life cycle (SDLC) and Agile methodologies.', 'none'],
    ['Configuration experience with Bash, shell scripting, or Docker.', 'partial'],
    ['Hands-on experience with PostgreSQL or other relational databases', 'strong'],
    ['Around 2+ years of software engineering experience', 'partial'],
  ],
  chen: [
    ['3–5+ years of professional full-stack development experience.', 'none'],
    ['Three or more years of relevant experience, with a background in technically complex B2B SaaS.', 'partial'],
    ['Hands-on experience building with LLMs, AI agents and tool use (tool calling, LLM integration)', 'partial'],
    ['An understanding of accessible front-end practice, and a willingness to deepen it.', 'none'],
    ['Minimum 3 years of experience with Ruby on Rails.', 'none'],
    ['Location: Lahore. Full-time, on-site, Monday to Friday 10:00 AM – 7:00 PM. Experience: 2+ years.', 'partial'],
    ['2 years of React and Node.js in production', 'none'],
    ['Clear written and verbal communication skills in English', 'none'],
    ['Experience shipping technical solutions end to end for customers, writing Python, working with APIs, and building integrations.', 'partial'],
    ['3+ years professional data engineering experience; strong SQL, data modeling, Python and ETL/ELT principles; must have hands-on dbt.', 'partial'],
    ['Senior full-stack role. Requires 5+ years.', 'none'],
    ['Thrive in a cross-functional environment, actively participating in discussions and knowledge sharing.', 'none'],
  ],
};
