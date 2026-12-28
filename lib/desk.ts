// Everything the desk knows and can do for one person, built from their portfolio: the evidence, the matcher and the
// four read only tools. The MCP server runs the owner's desk, and the browser runs the desk of anyone else.

import { toolError, type ToolSource } from '@tensorpass/aiconnect';
import { z } from 'zod';
import { buildEvidence } from './evidence.ts';
import { createMatcher } from './match.ts';
import { MAX_REQUIREMENTS } from './policy.ts';
import { createProjectSearch } from './projects.ts';
import { createSkills } from './skills.ts';
import type { Portfolio } from './types.ts';

export interface DeskTool {
  name: string;
  title: string;
  description: string;
  input: z.ZodObject;
  // Null stands for "not found", which `missing` explains to the model.
  run: (args: Record<string, unknown>) => unknown;
  missing?: string;
}

export const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

const tool = <Shape extends z.ZodRawShape>(
  { run, ...rest }: Omit<DeskTool, 'input' | 'run'> & { input: z.ZodObject<Shape>; run: (args: z.infer<z.ZodObject<Shape>>) => unknown },
): DeskTool => ({ ...rest, run: (args) => run(args as z.infer<z.ZodObject<Shape>>) });

export function createDesk(portfolio: Portfolio) {
  const skills = createSkills(portfolio);
  const evidence = buildEvidence(portfolio, skills.skillsIn);
  const matcher = createMatcher(portfolio, evidence, skills);
  const searchProjects = createProjectSearch(portfolio, skills.skillsIn);

  const tools: DeskTool[] = [
    tool({
      name: 'match_requirements',
      title: 'Check requirements',
      description: 'Check the requirements of a role against the portfolio. Returns, for each one, a verdict (strong, '
        + 'partial or none), the reason, and up to 3 lines of evidence with their source and URL. The verdicts are '
        + 'final. Send every requirement in one call, each in the words of the job description, with its years of '
        + 'experience and its alternatives.',
      input: z.object({
        requirements: z.array(z.string().trim().min(2).max(500)).min(1).max(MAX_REQUIREMENTS)
          .describe('One skill or fact each, such as "3+ years of TypeScript" or "React or Vue".'),
      }),
      run: ({ requirements }) => matcher.matchRequirements(requirements),
    }),
    tool({
      name: 'search_projects',
      title: 'Search projects',
      description: 'Find projects by a skill, a product area or a few words, best match first. Returns each project\'s '
        + 'id, title, summary, stack and URL, and whether the work on it was the main or a supporting part. Leave the '
        + 'query out to list every project. If nothing matches, the answer is [].',
      input: z.object({
        query: z.string().trim().max(200).optional().describe('Such as "Stripe payments" or "real-time".'),
        limit: z.number().int().min(1).max(20).default(6),
      }),
      run: ({ query, limit }) => searchProjects(query, limit),
    }),
    tool({
      name: 'get_project',
      title: 'Open a project',
      description: 'Get one project in full: the problem, the work done, the architecture, the hardest part and the '
        + 'result. On a supporting project, only the lines in "work" describe the candidate\'s own work.',
      input: z.object({ id: z.string().trim().min(1).max(120).describe('The id from search_projects.') }),
      run: ({ id }) => portfolio.projects.find((entry) => entry.id === id) ?? null,
      missing: 'No project has this id. Search the projects for the right one.',
    }),
    tool({
      name: 'get_profile',
      title: 'Read the profile',
      description: 'Get the profile: role, location, years of experience, availability, links, education, employment '
        + 'history, skills and certificates.',
      input: z.object({}),
      run: () => ({
        ...portfolio.profile, roles: portfolio.roles, skills: portfolio.skills, certificates: portfolio.certificates,
        ...(portfolio.statements && { statements: portfolio.statements.map(({ proof, source, text }) => ({ proof, source, text })) }),
      }),
    }),
  ];

  return { portfolio, skills, evidence, ...matcher, searchProjects, tools };
}

export type Desk = ReturnType<typeof createDesk>;

// The desk's tools for a chat in the same page, with no server between them.
export function localTools({ tools }: Desk): ToolSource {
  return {
    listTools: async () => tools.map(({ name, title, description, input }) => ({
      name, title, description, annotations: READ_ONLY,
      inputSchema: z.toJSONSchema(input, { target: 'draft-7', io: 'input' }) as Record<string, unknown>,
    })),
    callTool: async (name, args) => {
      const entry = tools.find((candidate) => candidate.name === name);
      const parsed = entry?.input.safeParse(args);
      if (!entry || !parsed?.success) {
        return toolError(parsed?.error?.issues.map(({ path, message }) => `${path.join('.')}: ${message}`).join('; ') ?? `There is no tool named ${name}.`);
      }
      const result = entry.run(parsed.data);
      return result === null ? toolError(entry.missing ?? 'Not found.') : JSON.stringify(result);
    },
  };
}
