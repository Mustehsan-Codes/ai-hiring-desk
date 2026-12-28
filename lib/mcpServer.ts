// The desk's MCP server: four read only tools over the public portfolio. The page's chat calls it, and so can any
// MCP client.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { checkToolResult } from '@tensorpass/aiconnect/guards';
import { READ_ONLY } from './desk.ts';
import { ownerDesk, policy } from './ownerDesk.ts';

const text = (value: string, isError = false) => ({ content: [{ type: 'text' as const, text: value }], isError });

export function createDeskServer(): McpServer {
  const server = new McpServer({ name: 'ai-hiring-desk', version: '0.2.0' });
  for (const { name, title, description, input, run, missing } of ownerDesk.tools) {
    server.registerTool(name, { title, description, inputSchema: input.shape, annotations: READ_ONLY }, async (args) => {
      const value = run(args);
      if (value === null) {
        return text(missing ?? 'Not found.', true);
      }
      const result = JSON.stringify(value);
      return checkToolResult(result, policy).ok ? text(result) : text('This result is not available.', true);
    });
  }
  return server;
}
