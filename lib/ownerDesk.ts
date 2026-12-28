// The desk of the site's owner, which the home page and the MCP server answer from.

import { portfolio } from '../data/portfolio.ts';
import { createDesk } from './desk.ts';
import { createInstructions, createPolicy } from './policy.ts';

export const ownerDesk = createDesk(portfolio);
export const policy = createPolicy(portfolio);
export const instructions = createInstructions(portfolio);
