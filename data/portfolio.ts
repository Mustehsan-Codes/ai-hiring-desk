// The public facts the desk answers from. Each one is already on https://mustehsan-farooq.netlify.app.
// `contribution` says how much of a project was my own work. On a 'supporting' project only the lines in `work`
// count as evidence, since its stack and features were mostly built by the rest of the team.

import type { Portfolio } from '../lib/types.ts';

export const portfolio: Portfolio = {
  profile: {
    name: 'Mustehsan Farooq',
    role: 'AI Full-Stack Engineer',
    location: 'Lahore, Pakistan',
    summary: 'I’m an AI full-stack engineer with 3 years of experience building SaaS products, REST APIs, and LLM features that run in production, mostly with Python, FastAPI, Node.js, React, and Next.js.',
    yearsOfExperience: 3,
    availability: 'Open to full-time roles and freelance work.',
    links: {
      portfolio: 'https://mustehsan-farooq.netlify.app/',
      linkedin: 'https://www.linkedin.com/in/mustehsan-farooq',
      github: 'https://github.com/Mustehsan-Codes'
    },
    education: {
      degree: 'Bachelor in Computer Science',
      university: 'University of Central Punjab, Lahore',
      start: 'Oct 2021',
      end: 'Jul 2025'
    }
  },
  roles: [
    {
      id: 'ikonic-dev-pvt-ltd',
      title: 'Full-Stack Developer (AI Integration)',
      company: 'Ikonic Dev (Pvt.) Ltd',
      location: 'Lahore, Pakistan (Remote)',
      period: 'May 2026 – Present',
      summary: 'Built Owesome AI (Ask HR) from scratch, and work on Owesome HR, Owesome Tracker, and the HERD app backend.',
      highlights: [
        {
          title: 'Owesome AI (Ask HR)',
          detail: 'LLM agent in Python and FastAPI with tool calling and RAG over pgvector'
        },
        {
          title: 'AI guardrails',
          detail: 'Text-to-SQL checked read-only, scoped to company and permissions, on a read-only replica'
        },
        {
          title: 'Evaluation and monitoring',
          detail: '95-question eval set in GitHub Actions, model fallback, Prometheus metrics'
        },
        {
          title: 'Owesome HR',
          detail: 'Core HR modules, Workday payroll sync, and document search with OCR'
        },
        {
          title: 'Owesome Tracker',
          detail: 'Activity pipeline on Redis and RabbitMQ with retries and dead-letter queues'
        },
        {
          title: 'HERD backend',
          detail: 'Swipe feed, group voting, and a payments ledger with row locks'
        }
      ],
      tech: [
        'Python',
        'FastAPI',
        'pgvector',
        'PostgreSQL',
        'Next.js',
        'RabbitMQ',
        'Redis',
        'Docker'
      ]
    },
    {
      id: 'programmers-force',
      title: 'Associate Software Engineer',
      company: 'Programmers Force',
      location: 'Lahore, Pakistan (On-site)',
      period: 'Jul 2025 – May 2026',
      summary: 'Employed by Programmers Force and placed on Shufti, its partner company for identity verification and KYC.',
      highlights: [
        {
          title: 'Claude agentic workflow',
          detail: 'Reads ClickUp tickets over MCP, classifies, replays, fixes, and reports back'
        },
        {
          title: 'KYC and identity verification',
          detail: 'Features on Shufti’s platform with Laravel, Vue.js, React, and Node.js'
        },
        {
          title: 'Real-time updates',
          detail: 'Live status updates over Socket.IO'
        },
        {
          title: 'End-to-end testing',
          detail: 'Playwright tests running in the CI/CD pipeline'
        },
        {
          title: 'Deployment',
          detail: 'Docker builds and production releases'
        },
        {
          title: 'Code review',
          detail: 'Reviews with a focus on security'
        }
      ],
      tech: [
        'Claude Code',
        'MCP',
        'Laravel',
        'Vue.js',
        'React',
        'Node.js',
        'Socket.IO',
        'Playwright'
      ]
    },
    {
      id: 'devorium',
      title: 'Full-Stack Developer',
      company: 'Devorium',
      location: 'Lahore, Pakistan (On-site)',
      period: 'Sep 2024 – Aug 2025',
      summary: 'Built client web applications with React, Node.js, Express, and MongoDB, from user interfaces to REST APIs.',
      highlights: [
        {
          title: 'User interfaces',
          detail: 'Client web app screens built with React'
        },
        {
          title: 'REST APIs',
          detail: 'Backend endpoints with Node.js and Express'
        },
        {
          title: 'Databases',
          detail: 'Application data stored in MongoDB'
        }
      ],
      tech: [
        'React',
        'Node.js',
        'Express',
        'MongoDB'
      ]
    },
    {
      id: 'octa-net-services-pvt-ltd',
      title: 'Web Development Intern',
      company: 'Octa-Net Services Pvt. Ltd.',
      location: 'India (Remote)',
      period: 'Jul 2024 – Sep 2024',
      summary: 'Built responsive React interfaces and REST APIs with Node.js, Express, and MongoDB in an Agile team.',
      highlights: [
        {
          title: 'Responsive interfaces',
          detail: 'React pages with Bootstrap and Tailwind CSS'
        },
        {
          title: 'REST APIs',
          detail: 'Endpoints with Node.js, Express, and MongoDB'
        },
        {
          title: 'Agile teamwork',
          detail: 'Git, GitHub, sprints, and code reviews'
        }
      ],
      tech: [
        'React',
        'Node.js',
        'Express',
        'MongoDB',
        'Tailwind CSS'
      ]
    },
    {
      id: 'codsoft',
      title: 'Web Development Intern',
      company: 'CodSoft',
      location: 'India (Remote)',
      period: 'Aug 2023 – Sep 2023',
      summary: 'Four-week virtual internship in web development, completing the assigned web projects and finishing with a certificate of completion.',
      highlights: [
        {
          title: 'Web projects',
          detail: 'Assigned front-end builds with HTML, CSS, and JavaScript'
        },
        {
          title: 'Certified',
          detail: 'Certificate of completion, ID ecc83fe'
        }
      ],
      tech: [
        'HTML/CSS',
        'JavaScript'
      ]
    }
  ],
  projects: [
    {
      id: 'owesome-ai',
      title: 'Owesome AI',
      tagline: 'Ask HR, an LLM agent',
      summary: 'An LLM agent inside Owesome HR that answers questions from a company’s own HR data and documents.',
      contribution: 'main',
      work: [
        'Built it from scratch in Python and FastAPI, with tool calling and RAG over pgvector.',
        'Took it through 13 production-readiness phases covering reliability, cost, privacy, and SQL safety.',
        'Made the text-to-SQL tool safe: every query is checked to be read-only, limited to the user’s company and permissions, and run on a read-only PostgreSQL replica.',
        'Set up model fallback, Prometheus metrics, and a 95-question evaluation set that runs in GitHub Actions before each release.'
      ],
      features: [
        'Tool calling',
        'RAG over pgvector',
        'Guarded text-to-SQL',
        'Answers with sources',
        'Model fallback'
      ],
      stack: [
        'Python',
        'FastAPI',
        'PostgreSQL',
        'pgvector',
        'Prometheus',
        'GitHub Actions'
      ],
      architecture: 'A Python and FastAPI service. The agent queries HR data through tools, retrieves document chunks from pgvector, and runs any SQL on a read-only PostgreSQL replica.',
      challenge: 'Letting an LLM query live HR data without leaking anything. Generated SQL is checked before it runs, and it can only see the asking user’s company and permissions.',
      outcome: 'A 95-question evaluation set checks answer quality in CI before every release.',
      url: 'https://hr.beowesome.com/'
    },
    {
      id: 'owesome-hr',
      title: 'Owesome HR',
      tagline: 'HR from clock-in to payroll',
      summary: 'Multi-tenant HR platform covering employees, attendance, leave, performance, OKRs, surveys, and payroll.',
      contribution: 'main',
      work: [
        'Built core modules from scratch with FastAPI, PostgreSQL, and Next.js: onboarding, offboarding, leaves, change request approvals, OKRs, annual and probation reviews, and learning and growth.',
        'Built document search that combines keyword and pgvector retrieval, reads scanned PDFs with OCR, and shows the source behind every answer.',
        'Built the one-way Workday payroll sync: people, bank details, salaries, and pay months, plus the sync screens.',
        'Built workspace surveys with engagement analytics, the finance role and clearance queue, and geo-fenced remote clock-in.'
      ],
      features: [
        'Geo-fenced remote clock-in',
        'Workday payroll sync',
        'ZKTeco biometric attendance',
        'OKRs and performance reviews',
        'Per-workspace feature access'
      ],
      stack: [
        'FastAPI',
        'Next.js',
        'TypeScript',
        'PostgreSQL',
        'pgvector',
        'Redis',
        'Celery',
        'SQLAlchemy',
        'Docker'
      ],
      architecture: 'A Next.js front end proxies API calls to a modular FastAPI backend, which checks the suite’s sign-in token and maps each workspace to a company.',
      challenge: 'The Workday sync saves changes in batches of 200, each person on their own, so one bad record doesn’t stop the rest. Synced fields stay read-only while Workday is connected.',
      outcome: 'Live at hr.beowesome.com with paid plans and a payroll add-on.',
      url: 'https://hr.beowesome.com/'
    },
    {
      id: 'owesome-tracker',
      title: 'Owesome Tracker',
      tagline: 'Know where the hours go',
      summary: 'Time tracking with a desktop app that records activity levels and app usage, and syncs to web portals for managers and staff.',
      contribution: 'main',
      work: [
        'Built the activity pipeline: uploads are de-duplicated in Redis, queued in RabbitMQ, and processed by workers with retries and dead-letter queues, so no activity data is lost.',
        'Set up desktop app builds for Windows, macOS, and Linux in GitHub Actions.',
        'Built the HR to Tracker org sync, scoped managers to their own team, and reworked the productivity reports.'
      ],
      features: [
        'Offline-first desktop agent',
        'Activity and idle detection',
        'Optional screenshots',
        'Live presence',
        'Timesheets and shifts'
      ],
      stack: [
        'TypeScript',
        'Fastify',
        'Prisma',
        'PostgreSQL',
        'RabbitMQ',
        'Redis',
        'Electron',
        'Next.js'
      ],
      architecture: 'The Electron agent posts to a Fastify API, which queues work to RabbitMQ workers that write to Postgres and S3. The Next.js portals read from the API.',
      challenge: 'Syncing org data from HR without letting managers see beyond their own team.',
      outcome: 'Live at track.beowesome.com.',
      url: 'https://track.beowesome.com/'
    },
    {
      id: 'herd',
      title: 'HERD',
      tagline: 'Group plans that actually happen',
      summary: 'Mobile app for friend groups and trips: share when you’re free, vote on plans, book travel, and split the costs.',
      contribution: 'main',
      work: [
        'Built most of the Laravel backend and REST API, including the For You swipe feed with card ranking and A/B-tested copy, group voting on plans, and trip planning.',
        'Built the expenses and payments system: a group ledger with settle-up, recipient confirmation, and payment reminders.',
        'Worked on two-way Google Calendar sync, invite deep links, and sign-in with Google and Apple.',
        'Wrote feature tests in Pest and API docs in Postman for the mobile team.'
      ],
      features: [
        'Swipe feed of plan suggestions',
        'Group expense ledger and settle-up',
        'Flight, hotel, and activity booking',
        'Google Calendar sync',
        'Invite deep links'
      ],
      stack: [
        'Laravel',
        'PHP',
        'MySQL',
        'Laravel Passport',
        'Stripe',
        'Firebase',
        'Amadeus API',
        'Pest',
        'Postman'
      ],
      architecture: 'A Laravel backend serves a JSON API to the mobile app and a React admin panel, with business logic in services and background jobs on separate queues.',
      challenge: 'Getting money right when two people tap at once. Settlements run in a SQL transaction with a row lock, so a payment can never be settled twice.',
      outcome: 'Live on Google Play.',
      url: 'https://play.google.com/store/apps/details?id=com.myherdapp.herdmobileapp'
    },
    {
      id: 'khata-hub',
      title: 'Khata Hub',
      tagline: 'A digital khata for small shops',
      summary: 'Shopkeepers record credit, payments, and due dates for each customer. Customers get their own login to check their khata.',
      contribution: 'main',
      work: [
        'Designed and built the whole product on my own, from database to UI.',
        'Built the ledger: partial payments applied oldest first, reversals, and a short window to void an entry.',
        'Added reminders over in-app, email, SMS, and WhatsApp, with limits so customers aren’t spammed.',
        'Built plans and billing with manual bank, JazzCash, and Easypaisa payments approved by an admin.'
      ],
      features: [
        'Credit and payment ledger',
        'Customer disputes',
        'Due-date reminders',
        'Reports and CSV statements',
        'English, Urdu, and Roman Urdu'
      ],
      stack: [
        'Next.js',
        'React',
        'TypeScript',
        'Laravel',
        'MySQL',
        'Tailwind CSS',
        'Playwright'
      ],
      architecture: 'A Next.js front end passes requests to a separate Laravel REST API, which keeps each shop’s data apart by role, shop, and record.',
      challenge: 'A form bug could save the same payment twice. I fixed the reset logic and added an end-to-end test that checks one save adds exactly one ledger row.',
      outcome: '164 API tests and 91 end-to-end tests passing.',
      url: 'https://khatahub-app.vercel.app/'
    },
    {
      id: 'kooora-ae',
      title: 'Kooora.ae',
      tagline: 'Live football scores in the UAE',
      summary: 'Football site with today’s matches, live scores, league tables, UAE football news, and kick-off times.',
      contribution: 'main',
      work: [
        'Built the live scores, fixtures, and standings pages.',
        'Built real-time match updates over WebSockets from a Node.js backend.',
        'Integrated a sports data API for fixtures and results.'
      ],
      features: [
        'Live scores',
        'League tables',
        'Match fixtures',
        'Football news',
        'Real-time updates'
      ],
      stack: [
        'React',
        'TypeScript',
        'Vite',
        'Node.js',
        'MongoDB',
        'Socket.IO',
        'Tailwind CSS'
      ],
      architecture: 'A React front end with a Node.js backend that pushes live match updates over Socket.IO, with data from a sports API.',
      challenge: 'Pushing score changes to every open page the moment they happen.',
      outcome: 'Live at kooora.ae.',
      url: 'https://kooora.ae/en/'
    },
    {
      id: 'life-in-uk-test-pass',
      title: 'Life in UK Test Pass',
      tagline: 'Pass the Life in the UK Test',
      summary: 'Study platform for the Life in the UK Test, with official-style material, unlimited mock tests, and video lessons.',
      contribution: 'main',
      work: [
        'Built the study platform, mock tests, and progress tracking.',
        'Built the interactive maps and the Stripe subscription flow.',
        'Built the Node.js and MongoDB backend for users and results.'
      ],
      features: [
        'Unlimited mock tests',
        'Progress tracking',
        'Interactive maps',
        'Video lessons',
        'Stripe payments'
      ],
      stack: [
        'React',
        'TypeScript',
        'Vite',
        'Node.js',
        'MongoDB',
        'Stripe',
        'Leaflet',
        'Tailwind CSS'
      ],
      architecture: 'A React front end with a Node.js and MongoDB API, Stripe for payments, and Leaflet maps.',
      challenge: 'Making timed mock tests feel like the real exam while saving progress reliably.',
      outcome: 'Live at lifeinuktestpass.com.',
      url: 'https://lifeinuktestpass.com/'
    },
    {
      id: 'globalpathways',
      title: 'GlobalPathways',
      tagline: 'Study abroad, guided',
      summary: 'Study-abroad platform with visa guidance, school matching, and personalised support for students.',
      contribution: 'main',
      work: [
        'Built the student-facing site and the application dashboards.',
        'Added multi-language support, payments, and transactional email.'
      ],
      features: [
        'School matching',
        'Visa guidance',
        'Student dashboard',
        'Multi-language',
        'Payments'
      ],
      stack: [
        'React',
        'TypeScript',
        'Vite',
        'Tailwind CSS',
        'Supabase',
        'Stripe',
        'Resend',
        'i18next'
      ],
      architecture: 'A React app on Supabase, with Stripe payments, Resend email, and i18next translations.',
      challenge: 'Presenting visa steps clearly for students from different countries and languages.',
      outcome: 'Live at globalpaths.io.',
      url: 'https://www.globalpaths.io/'
    },
    {
      id: 'athleteos',
      title: 'AthleteOS',
      tagline: 'Financial platform for athletes',
      summary: 'Financial management and NIL deal platform for student-athletes, advisors, coordinators, and brands.',
      contribution: 'main',
      work: [
        'Built the role-based dashboards for athletes, NIL coordinators, reps, and brands.',
        'Built the NIL deal input, workflow, and disclosure flow.',
        'Set up authentication, data, and email on Supabase and Resend.'
      ],
      features: [
        'Athlete financial dashboard',
        'NIL deal pipeline',
        'Compliance disclosure',
        'Role-based access',
        'Light and dark themes'
      ],
      stack: [
        'React',
        'TypeScript',
        'Vite',
        'Tailwind CSS',
        'Supabase',
        'Resend'
      ],
      architecture: 'A React single-page app on Supabase for auth, database, and storage, with Resend for email.',
      challenge: 'Giving four different roles their own views of the same deals without leaking data between them.',
      outcome: 'Live at pro-edge-collective.lovable.app.',
      url: 'https://pro-edge-collective.lovable.app/'
    },
    {
      id: 'autoclaim-assist',
      title: 'AutoClaim Assist',
      tagline: 'Claims for repair shops',
      summary: 'Mobile-first claims management for auto repair shops and tow companies, installable as an app on the phone.',
      contribution: 'main',
      work: [
        'Built the mobile-first claims workflow and dashboards.',
        'Added payments with Stripe and email notifications with Resend.',
        'Made it installable as a progressive web app.'
      ],
      features: [
        'Claim tracking',
        'Dashboard analytics',
        'QR codes',
        'Stripe payments',
        'Installable PWA'
      ],
      stack: [
        'React',
        'TypeScript',
        'Vite',
        'Tailwind CSS',
        'Supabase',
        'Stripe',
        'Resend'
      ],
      architecture: 'A React progressive web app on Supabase, with Stripe for payments and Resend for email.',
      challenge: 'Keeping the claim forms quick to fill in on a phone at the roadside.',
      outcome: 'Live at claim-buddy-starter.lovable.app.',
      url: 'https://claim-buddy-starter.lovable.app/'
    },
    {
      id: 'flowstate-collective',
      title: 'FlowState Collective',
      tagline: 'Wellness classes and community',
      summary: 'Wellness platform with structured, expert-led classes, memberships, and a supportive community.',
      contribution: 'main',
      work: [
        'Built the class, membership, and community features.',
        'Added Stripe and PayPal payments, email, error monitoring, and translations.'
      ],
      features: [
        'Expert-led classes',
        'Memberships',
        'Community',
        'Stripe and PayPal',
        'Multi-language'
      ],
      stack: [
        'React',
        'TypeScript',
        'Vite',
        'Supabase',
        'Stripe',
        'Resend',
        'Sentry',
        'i18next'
      ],
      architecture: 'A React app on Supabase, with Stripe and PayPal payments, Resend email, and Sentry monitoring.',
      challenge: 'Handling two payment providers for the same memberships.',
      outcome: 'Live at flowstatecollective.lovable.app.',
      url: 'https://flowstatecollective.lovable.app/'
    },
    {
      id: 'perreo-gang',
      title: 'Perreo Gang',
      tagline: 'Latin nights, tickets by QR',
      summary: 'Ticketing site for Latin club nights: buy a ticket, skip the line, or get the VIP package, with the QR code sent by email.',
      contribution: 'main',
      work: [
        'Built the event and ticket pages and the Stripe checkout.',
        'Built the Node.js and MongoDB backend that issues QR tickets and emails them.'
      ],
      features: [
        'Ticket sales',
        'Skip-the-line passes',
        'VIP packages',
        'QR tickets by email',
        'Stripe checkout'
      ],
      stack: [
        'React',
        'Vite',
        'Node.js',
        'Express',
        'MongoDB',
        'Stripe'
      ],
      architecture: 'A React front end with a Node.js and Express API on MongoDB, Stripe checkout, and QR codes.',
      challenge: 'Making sure every paid order gets exactly one valid QR ticket.',
      outcome: 'Live at perreogang.app.',
      url: 'https://perreogang.app/'
    },
    {
      id: 'ats',
      title: 'ATS',
      tagline: 'Opioid treatment clinics, MD and WV',
      summary: 'Website for Addiction Treatment Systems, an outpatient opioid treatment program with six clinics in Maryland and West Virginia.',
      contribution: 'main',
      work: [
        'Rebuilt the site in React with a clinic map and same-day intake pages.',
        'Set up SEO and analytics.'
      ],
      features: [
        'Same-day intake info',
        'Clinic locator map',
        'Six clinic pages',
        'SEO',
        'Analytics'
      ],
      stack: [
        'React',
        'Vite',
        'Leaflet',
        'Vercel'
      ],
      architecture: 'A React and Vite site on Vercel, with Leaflet for the clinic map.',
      challenge: 'Keeping a sensitive health message clear, calm, and quick to act on.',
      outcome: 'Live at ats-react-vite.vercel.app.',
      url: 'https://ats-react-vite.vercel.app/'
    },
    {
      id: 'roma-jewelry',
      title: 'Roma Jewelry',
      tagline: 'Gold buyer in Massapequa, NY',
      summary: 'Website for Roma Jewelry, a gold and jewelry buyer in Massapequa, NY that pays cash for gold, diamonds, silver, and watches.',
      contribution: 'main',
      work: [
        'Built the site with Astro, with local SEO, metadata, and social cards.'
      ],
      features: [
        'Local SEO',
        'Free appraisal info',
        'Services pages',
        'Store directions',
        'Fast loading'
      ],
      stack: [
        'Astro',
        'Tailwind CSS'
      ],
      architecture: 'A static Astro site, built for speed and local search.',
      challenge: 'Ranking for local searches like “gold buyer near me”.',
      outcome: 'Live at romajewelryli.com.',
      url: 'https://romajewelryli.com/'
    },
    {
      id: 'owesome-talent',
      title: 'Owesome Talent',
      tagline: 'Hiring in one place',
      summary: 'Applicant tracking with jobs, a candidate pipeline, scorecards, interviews, and a public careers site.',
      contribution: 'supporting',
      work: [
        'Fixed UI consistency issues across the recruiter portal and wrote up the remaining UI issues.'
      ],
      features: [
        'Candidate pipeline board',
        'Resume parsing',
        'Candidate suggestions',
        'Scorecards',
        'Careers site'
      ],
      stack: [
        'Laravel',
        'React',
        'PostgreSQL',
        'Vite',
        'Astro',
        'Tailwind CSS'
      ],
      architecture: 'A Laravel API, a React recruiter portal, and an Astro careers site in one repo, with sign-in through the Owesome suite.',
      challenge: 'Keeping the recruiter portal consistent while features land quickly.',
      outcome: 'Live at talent.beowesome.com.',
      url: 'https://talent.beowesome.com/'
    },
    {
      id: 'owesome-projects',
      title: 'Owesome Projects',
      tagline: 'Plan, track and ship work, together',
      summary: 'Project management with boards, lists, timelines, and sprints in one workspace, with built-in time tracking.',
      contribution: 'supporting',
      work: [
        'Part of the team building the Owesome suite that Projects belongs to, sharing its sign-in and workspaces.'
      ],
      features: [
        'Kanban boards',
        'List and table views',
        'Timeline and Gantt',
        'Sprint planning',
        'Time tracking'
      ],
      stack: [
        'Laravel',
        'Vite',
        'OpenID Connect'
      ],
      architecture: 'A Laravel backend with a single-page front end, signing users in through the Owesome suite.',
      challenge: 'Moving existing Projects users onto the suite’s shared sign-in.',
      outcome: 'Live at projects.beowesome.com.',
      url: 'https://projects.beowesome.com/'
    },
    {
      id: 'owesome-suite',
      title: 'Owesome Suite',
      tagline: 'One login for every product',
      summary: 'The account and billing hub behind Owesome. One login and one workspace give access to HR, Talent, Projects, and Tracker.',
      contribution: 'supporting',
      work: [
        'Worked on HR, Tracker, and Talent, which all sign in through the suite.',
        'Connected HR and Tracker data through the suite’s shared workspace model.'
      ],
      features: [
        'Single sign-on across four products',
        'Single logout',
        'Per-product subscriptions',
        'Workspace invitations',
        'Signed webhooks to products'
      ],
      stack: [
        'Laravel',
        'Next.js',
        'PostgreSQL',
        'Redis',
        'Stripe',
        'Docker'
      ],
      architecture: 'A Laravel sign-in and billing service with a separate Next.js launcher. Each product keeps its own database and only stores the suite’s user and workspace IDs.',
      challenge: 'Delivering account and billing changes to every product reliably, with retries.',
      outcome: 'Live at beowesome.com.',
      url: 'https://beowesome.com/'
    }
  ],
  skills: [
    {
      group: 'AI and LLMs',
      items: [
        'OpenAI API',
        'Anthropic API',
        'Gemini API',
        'AI Agents',
        'Tool Calling',
        'MCP',
        'RAG',
        'Embeddings',
        'pgvector',
        'OCR',
        'Prompt Engineering',
        'LangChain',
        'LangGraph',
        'OpenRouter'
      ]
    },
    {
      group: 'Testing and DevOps',
      items: [
        'Docker',
        'Kubernetes',
        'AWS',
        'Linux',
        'Nginx',
        'GitHub Actions',
        'CI/CD',
        'Sentry',
        'Vercel',
        'Netlify',
        'Playwright',
        'Pytest',
        'Jest',
        'Postman'
      ]
    },
    {
      group: 'Architecture and system design',
      items: [
        'System Design',
        'Scalable Architecture',
        'Microservices',
        'Event-Driven Architecture',
        'Message Queues',
        'Caching',
        'Multi-tenant SaaS',
        'Database Design',
        'Query Optimization',
        'API Design',
        'Auth and RBAC',
        'Web App Security',
        'Rate Limiting',
        'Idempotency',
        'Observability',
        'Performance Tuning'
      ]
    },
    {
      group: 'Languages and AI tools',
      items: [
        'Python',
        'TypeScript',
        'JavaScript',
        'PHP',
        'SQL',
        'Claude Code',
        'OpenAI Codex',
        'Cursor',
        'GitHub Copilot',
        'Google Antigravity',
        'Gemini CLI',
        'Windsurf',
        'Kiro',
        'Cline',
        'Lovable',
        'v0',
        'Replit',
        'VS Code',
        'Git',
        'GitHub',
        'GitLab',
        'Agile',
        'Code Review'
      ]
    },
    {
      group: 'Backend',
      items: [
        'FastAPI',
        'Django',
        'Node.js',
        'Express',
        'NestJS',
        'Fastify',
        'Laravel',
        'REST APIs',
        'GraphQL',
        'WebSockets',
        'Celery'
      ]
    },
    {
      group: 'Frontend',
      items: [
        'React',
        'Next.js',
        'Vue.js',
        'TanStack Query',
        'Redux Toolkit',
        'Tailwind CSS',
        'Bootstrap',
        'HTML/CSS',
        'Vite'
      ]
    },
    {
      group: 'Databases',
      items: [
        'PostgreSQL',
        'pgvector',
        'MySQL',
        'MongoDB',
        'Redis',
        'SQLite',
        'SQLAlchemy',
        'Alembic',
        'Prisma',
        'Supabase'
      ]
    },
    {
      group: 'Integrations',
      items: [
        'Stripe',
        'PayPal',
        'Workday',
        'ClickUp API',
        'Google Calendar',
        'Google Sign-In',
        'Apple Sign-In',
        'Firebase push',
        'Twilio',
        'WhatsApp Cloud API',
        'Resend',
        'Amadeus',
        'OAuth / OpenID Connect'
      ]
    }
  ],
  certificates: [
    {
      id: 'claude-code-in-action',
      name: 'Claude Code in Action',
      issuer: 'Anthropic',
      url: 'https://verify.skilljar.com/c/2earqh7yzq33'
    },
    {
      id: 'introduction-to-generative-ai',
      name: 'Introduction to Generative AI',
      issuer: 'Google Cloud',
      issued: 'Jul 2025',
      url: 'https://coursera.org/verify/QLI9ZHIC0JT2'
    },
    {
      id: 'aws-academy-cloud-foundations',
      name: 'AWS Academy Cloud Foundations',
      issuer: 'AWS Academy',
      issued: 'Jul 2024',
      url: 'https://www.credly.com/go/bTPgSQPs'
    }
  ]
};
