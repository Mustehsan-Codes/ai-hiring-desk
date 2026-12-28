// The documents that let an MCP client find the desk's server from its address alone: a Server Card, and the domain's
// AI Catalog that points to it (SEP-2127).

export const SERVER_CARD_PATH = '/mcp/server-card';
export const SERVER_CARD_TYPE = 'application/mcp-server-card+json';
export const AI_CATALOG_TYPE = 'application/ai-catalog+json';

// The address of this deployment. Vercel sets the second name, and the request's own origin covers local runs.
export function siteOrigin(request: Request): string {
  // A setting left empty, as .env.example has it, counts as not set.
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: host } = process.env;
  return SITE_URL?.trim() || (host ? `https://${host}` : new URL(request.url).origin);
}

export const serverCard = (origin: string) => ({
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: `${new URL(origin).hostname}/hiring-desk`,
  title: 'AI Hiring Desk',
  version: '0.1.0',
  description: 'Check the requirements of a role against a developer\'s public work, with evidence for every verdict.',
  remotes: [{ type: 'streamable-http', url: new URL('/api/mcp', origin).href }],
});

export const aiCatalog = (origin: string) => ({
  specVersion: '1.0',
  entries: [{
    identifier: `urn:air:${new URL(origin).hostname}:mcp:hiring-desk`, type: SERVER_CARD_TYPE, url: SERVER_CARD_PATH,
  }],
});

export const documentOf = (value: object, type: string) => new Response(JSON.stringify(value, null, 2), {
  headers: { 'Content-Type': type },
});
