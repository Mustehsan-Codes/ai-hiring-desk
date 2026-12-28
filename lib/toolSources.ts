// Joins several tool sources into the one a chat takes, and sends each call to the source that listed the tool.

import { toolError, type ToolSource } from '@tensorpass/aiconnect';

export function joinToolSources(...sources: ToolSource[]): ToolSource {
  const owners = new Map<string, ToolSource>();

  async function listTools(options?: Parameters<ToolSource['listTools']>[0]) {
    const lists = await Promise.all(sources.map((source) => source.listTools(options)));
    owners.clear();
    return lists.flatMap((tools, index) => tools.filter(({ name }) => {
      if (owners.has(name)) {
        return false;
      }
      owners.set(name, sources[index]);
      return true;
    }));
  }

  return {
    listTools,
    callTool: async (name, args, options) => {
      if (!owners.has(name)) {
        // A page that takes a conversation back can call a tool before it lists any.
        await listTools({ signal: options?.signal });
      }
      const owner = owners.get(name);
      return owner ? owner.callTool(name, args, options) : toolError(`There is no tool named ${name}.`);
    },
    resume: (name, callId, options) => owners.get(name)?.resume?.(name, callId, options) ?? null,
  };
}
