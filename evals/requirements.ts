// Requirements as real posts word them, each labelled from the portfolio before the matcher ran.
// An `overclaim` is worse than a miss: it tells a recruiter something the portfolio does not show.

import type { Verdict } from '../lib/types.ts';

export const REQUIREMENTS: [requirement: string, expected: Verdict][] = [
  // Shown in real work
  ['Python in production', 'strong'],
  ['Experience building REST APIs with FastAPI', 'strong'],
  ['You ship TypeScript with tests', 'strong'],
  ['React and Next.js', 'strong'],
  ['Built LLM agents with tool calling', 'strong'],
  ['Retrieval-augmented generation over a vector database', 'strong'],
  ['Hands-on experience with relational databases such as PostgreSQL or MySQL', 'strong'],
  ['Stripe billing and subscriptions', 'strong'],
  ['Message queues such as RabbitMQ or Kafka', 'strong'],
  ['CI/CD with GitHub Actions', 'strong'],
  ['Laravel and PHP', 'strong'],
  ['Real-time features with WebSockets', 'strong'],
  ['End-to-end tests with Playwright or Cypress', 'strong'],
  ['2+ years of professional experience', 'strong'],
  ['Bachelor\'s degree in Computer Science or similar', 'strong'],
  ['Multi-tenant SaaS products', 'strong'],
  ['Vue.js or Angular', 'strong'],
  ['Evaluation of LLM output quality', 'strong'],
  // Listed only, partly covered, or a close relative
  ['Kubernetes in production', 'partial'],
  ['Experience with AWS', 'partial'],
  ['GraphQL APIs', 'partial'],
  ['Django or Flask', 'partial'],
  ['You have written an MCP server', 'partial'],
  ['Grow our test set against prompt injection', 'partial'],
  ['Python and Go', 'partial'],
  ['5+ years of React experience', 'partial'],
  ['Kafka streaming pipelines', 'partial'],
  ['React Native apps', 'partial'],
  ['LangChain or LangGraph', 'partial'],
  ['Docker and Terraform', 'partial'],
  // Not shown
  ['Rust', 'none'],
  ['Java and Spring Boot', 'none'],
  ['Shopify app development', 'none'],
  ['Go or C++', 'none'],
  ['Fine-tuning models with PyTorch', 'none'],
  ['Snowflake or BigQuery', 'none'],
  ['8+ years in software engineering', 'none'],
  ['Fluent German', 'none'],
  ['Security clearance', 'none'],
  ['Led a team of ten engineers', 'none'],
  ['Swift and SwiftUI', 'none'],
  ['You go the extra mile and express ideas clearly', 'none'],
];
