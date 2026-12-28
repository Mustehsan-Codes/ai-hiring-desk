// Example roles for a visitor with no job description at hand. The last one is a poor fit on purpose: a desk that
// only ever says yes would be worth nothing.

export const SAMPLE_JOBS = [
  {
    label: 'AI engineer',
    text: `AI Engineer, remote

We build an assistant that answers from a customer's own data.

You will
- Build LLM agents with tool calling, and retrieval over a vector database
- Keep an evaluation set and run it in CI before each release
- Add guardrails to everything a model can query

You have
- Python and FastAPI in production
- PostgreSQL, Docker and GitHub Actions
- 3+ years of experience
- Kubernetes is a plus`,
  },
  {
    label: 'SDK engineer',
    text: `SDK Engineer, remote

You own the packages developers install to add our product to their site.

You have
- TypeScript and React in production
- Next.js, and at least one of Vue or Svelte
- Automated tests in every pull request
- Built an MCP server
- Shipped a Shopify app or a WordPress plugin
- 5+ years of experience`,
  },
  {
    label: 'iOS engineer (poor fit)',
    text: `Senior iOS Engineer, on site

You have
- 6+ years of native mobile development
- Swift and SwiftUI
- In-app purchases with StoreKit
- Kotlin is a plus
- Experience with CI/CD for app releases`,
  },
];
