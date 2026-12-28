// The desk's MCP server: four read only tools over the public portfolio. The page's chat calls it, and so can any
// MCP client.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { checkToolResult } from '@tensorpass/aiconnect/guards';
import { z } from 'zod';
import { portfolio } from '../data/portfolio.ts';
import { matchRequirements } from './match.ts';
import { MAX_REQUIREMENTS, policy } from './policy.ts';
import { searchProjects } from './projects.ts';

const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

const text = (value: string, isError = false) => ({ content: [{ type: 'text' as const, text: value }], isError });

const json = (value: unknown) => {
  const result = JSON.stringify(value);
  return checkToolResult(result, policy).ok ? text(result) : text('This result is not available.', true);
};

export function createDeskServer(): McpServer {
  const server = new McpServer({ name: 'ai-hiring-desk', version: '0.1.0' });

  server.registerTool('match_requirements', {
    title: 'Check requirements',
    description: 'Check the requirements of a role against the portfolio. Returns, for each one, a verdict (strong, '
      + 'partial or none), the reason, and up to 3 lines of evidence with their source and URL. The verdicts are '
      + 'final. Send every requirement in one call, each in the words of the job description, with its years of '
      + 'experience and its alternatives.',
    inputSchema: {
      requirements: z.array(z.string().trim().min(2).max(500)).min(1).max(MAX_REQUIREMENTS)
        .describe('One skill or fact each, such as "3+ years of TypeScript" or "React or Vue".'),
    },
    annotations: READ_ONLY,
  }, async ({ requirements }) => json(matchRequirements(requirements)));

  server.registerTool('search_projects', {
    title: 'Search projects',
    description: 'Find projects by a skill, a product area or a few words, best match first. Returns each project\'s '
      + 'id, title, summary, stack and URL, and whether the work on it was the main or a supporting part. Leave the '
      + 'query out to list every project. If nothing matches, the answer is [].',
    inputSchema: {
      query: z.string().trim().max(200).optional().describe('Such as "Stripe payments" or "real-time".'),
      limit: z.number().int().min(1).max(20).default(6),
    },
    annotations: READ_ONLY,
  }, async ({ query, limit }) => json(searchProjects(query, limit)));

  server.registerTool('get_project', {
    title: 'Open a project',
    description: 'Get one project in full: the problem, the work done, the architecture, the hardest part and the '
      + 'result. On a supporting project, only the lines in "work" describe the candidate\'s own work.',
    inputSchema: { id: z.string().trim().min(1).max(80).describe('The id from search_projects.') },
    annotations: READ_ONLY,
  }, async ({ id }) => {
    const project = portfolio.projects.find((entry) => entry.id === id);
    return project ? json(project) : text('No project has this id. Search the projects for the right one.', true);
  });

  server.registerTool('get_profile', {
    title: 'Read the profile',
    description: 'Get the profile: role, location, years of experience, availability, links, education, employment '
      + 'history, skills and certificates.',
    inputSchema: {},
    annotations: READ_ONLY,
  }, async () => json({
    ...portfolio.profile, roles: portfolio.roles, skills: portfolio.skills, certificates: portfolio.certificates,
  }));

  return server;
}
