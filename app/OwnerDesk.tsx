'use client';

// The owner's desk: its tools come from this site's MCP server, and the interview request goes to the site's form.

import { McpToolSource } from '@tensorpass/aiconnect';
import { portfolio } from '../data/portfolio.ts';
import { interviewTools } from '../lib/interviewRequest.ts';
import { createInstructions, createPolicy } from '../lib/policy.ts';
import { joinToolSources } from '../lib/toolSources.ts';
import { HiringDesk, type DeskSetup } from './HiringDesk.tsx';

const FORM_ID = process.env.NEXT_PUBLIC_FORMSUBMIT_ID;

const setup: DeskSetup = {
  name: portfolio.profile.name,
  instructions: createInstructions(portfolio),
  policy: createPolicy(portfolio),
  // Without a form to deliver to, the chat is not offered the tool at all.
  createTools: () => joinToolSources(new McpToolSource('/api/mcp'), ...(FORM_ID ? [interviewTools(FORM_ID)] : [])),
  suggestions: ['Which project shows the most AI work?', 'What payment work is there?', 'What is missing for a DevOps role?'],
};

export const OwnerDesk = () => <HiringDesk setup={setup} />;
