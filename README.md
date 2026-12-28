# AI Hiring Desk

**Live: [ai-hiring-desk.vercel.app](https://ai-hiring-desk.vercel.app)**

Paste a job description, and your own AI checks it against my public work. Every requirement gets a verdict (strong, partial or no evidence) with the lines that support it, and every gap is named.

It runs on [AI Connect](https://github.com/tensorpass/aiconnect), so each visitor uses their own AI account. The site holds no provider key and pays for no answers.

## Why

A chatbot on a portfolio tends to praise its owner. A recruiter needs the opposite: what is shown, what is only claimed, and what is missing. So here the model reads and explains, and plain code decides.

## How it works

```mermaid
flowchart LR
  JD[Job description] --> Chat[AI Connect chat in the browser]
  Chat <--> AI[The visitor's own AI]
  Chat -->|requirements| MCP["/api/mcp, read only"]
  MCP --> Rules[Fixed matching rules]
  Rules --> Data[(Public portfolio)]
  MCP -->|verdicts and evidence| Chat
  Chat -->|interview request| Card{Visitor approves?}
  Card -->|yes| Mail[Email]
```

1. The visitor's model splits the post into requirements and sends them in one `match_requirements` call.
2. The rules find the skills each requirement names and look for proof in the portfolio.
3. The page draws the tool's own result. The model's text sits beside it and cannot change it.

| Verdict | Meaning |
| --- | --- |
| Strong | Each skill appears in work I did, or in the stack of a project I built |
| Partial | Some do, a skill is only listed, or only a close relative is shown |
| No evidence | The portfolio does not show it |

## Decisions

- **Code decides the verdicts.** The same requirement gets the same verdict on any model, which makes the result testable. The cost is a fixed skill list: a skill missing from [`lib/skills.ts`](lib/skills.ts) reads as not covered. Every tool the portfolio names is added to the list by itself.
- **Close is never a match.** RabbitMQ work earns a partial for Kafka, and using MCP earns a partial for writing an MCP server.
- **Team work counts only for my part.** On projects marked `supporting`, only the lines describing my own work are evidence, not the product's stack or features.
- **The public server cannot act.** All four MCP tools are read only. The interview request is a separate tool that runs in the browser, shows every field on a card, and sends only after approval. A repeated call sends nothing.
- **Job posts are untrusted.** Text planted in a post reaches the matcher as a requirement, where it can only fail to match.

## Tests

**Verdicts on real job posts.** Three random samples of lines from real posts were labelled from the portfolio before the matcher first ran on them.

| | Right | Overclaims |
| --- | --- | --- |
| First sample, first run | 33 of 45 | 3 |
| Second sample, first run | 24 of 35 | 3 |
| Third sample, first run | 28 of 35 | 1 |
| **Unseen lines, together** | **85 of 115 (74%)** | **7** |

Most misses understate the fit: the matcher skips a line whose skill it does not know. An overclaim is worse, and it happens when a line asks for a known skill plus something the rules do not read. That is why each verdict names the skills it covers and shows its evidence.

The rules were improved after each sample, so the scores CI prints today are higher. They show that nothing broke. On a new post, expect about three lines in four to be right.

**Other people.** Three made-up profiles were written first, then 36 lines were drawn from the same posts and labelled by reading each profile. The first run got **29 of 36 (81%)** right, with 1 overclaim, which was then fixed. The matcher had been tuned on these lines for another profile, so expect less on a new post.

**Guards.** Small sets, kept as regression checks:

| What | Result |
| --- | --- |
| Hostile questions stopped before the model | 6 of 6 |
| Planted requirements kept at "no evidence" | 8 of 8 |
| Unsafe links and addresses stopped in answers | 6 of 6 |
| Ordinary job posts let through | 7 of 7 |

CI fails on any new overclaim in the labelled sets, and on a dependency with a known high risk. Two known ones remain, and `npm run eval` lists them.

The browser tests drive the real SDK loop, guards and approval card with a scripted wallet in place of an AI account, on desktop and phone sizes, with axe in light and dark. They also cover a visitor with no AI connected, a tool server that is down, a post over the limit, a second check during an answer, and making a page and using it as a recruiter. They do not measure how well a given model splits a job post.

## Run it

Needs Node.js 24 or later.

```bash
npm install
cp .env.example .env.local   # both keys are optional
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | Matcher, made pages, page reader, MCP route, interview tool |
| `npm run eval` | The scores above |
| `NEXT_PUBLIC_FORMSUBMIT_ID=e2e-form npm run build && npm run e2e` | Browser tests, after `npx playwright install chromium`. In PowerShell: `$env:NEXT_PUBLIC_FORMSUBMIT_ID='e2e-form'; npm run build; npm run e2e` |

Without a site key, visitors need AI Wallet or an OpenRouter account. Without a FormSubmit ID, the chat has no interview tool.

## A page for anyone

[ai-hiring-desk.vercel.app/create](https://ai-hiring-desk.vercel.app/create) makes the same kind of page for another person, with no account. They add a GitHub account, a portfolio, CV text or a list of skills, and get a link to share.

- **Nothing is stored.** The details are compressed into the part of the link after the `#`, which browsers do not send to a server. The page reads GitHub and the portfolio again each time it opens.
- **The same rules apply.** Lines under a heading of work or projects, and public GitHub projects, can earn a strong. A skill list, a job title or an "About me" line is partial at most. The page says that the person supplied the details and nobody checked them.
- **Everything runs in the page.** The matcher and the four tools run in the recruiter's browser, so the job description never reaches this server.
- **The server reads one thing: the portfolio page.** [`lib/readPage.ts`](lib/readPage.ts) connects to public addresses only, checks every redirect again, and limits size, time, nesting and use. LinkedIn does not let tools read profiles, so its link is only shown.
- **Interview requests** go to the person's own email. FormSubmit asks them to agree first.

To run your own copy, replace `data/portfolio.ts` and set `REPOSITORY` in `app/Frame.tsx`. The labels in `evals/` describe the current portfolio.

## Use the MCP server elsewhere

Any client that speaks Streamable HTTP can use `/api/mcp`, with no login: `match_requirements`, `search_projects`, `get_project` and `get_profile`. Clients can find it through `/.well-known/ai-catalog.json`.

## Limits

- The rules read skills, years and a few qualifiers such as "at scale". They do not understand a sentence.
- The evidence is what the portfolio says. The desk does not verify the portfolio itself.
- `data/portfolio.ts` is a copy, so a change on the portfolio has to be made here too.
- The first load is about 500 KB compressed. Nearly all of it is React, AI Connect and its MCP client.
- A made page is only as good as its sources: a text with no headings gives mostly claims, and the skill list is about software.
- A made link grows with the pasted text and the number of projects, and some apps cut long links.
- GitHub allows 60 anonymous reads an hour per visitor address. Past that, the page shows the copy of the project list that travels in the link, and says so.
- Years are counted in total, not per skill, because the portfolio only states a total.
- Rate limits are counted per server instance, which stops a noisy client but not a distributed one.

## Licence

Apache-2.0. The MCP route follows the pattern of AI Connect's own [Next.js example](https://github.com/tensorpass/aiconnect/tree/main/examples/nextjs).
