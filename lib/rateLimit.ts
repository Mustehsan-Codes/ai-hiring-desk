// A fixed window limit per visitor address, for the public MCP route. The counts live in this process, so each
// serverless instance counts on its own: enough to stop one noisy client, and no protection from a distributed one.

export interface RateLimit {
  limit: number;
  windowMs: number;
  maxAddresses?: number;
}

export function createRateLimit({ limit, windowMs, maxAddresses = 5000 }: RateLimit) {
  const windows = new Map<string, { start: number; count: number }>();

  // Returns the seconds to wait, or 0 when the request may pass.
  return function secondsToWait(address: string, now = Date.now()): number {
    // The map keeps its windows in the order they started, so the ended ones come first.
    for (const [key, { start }] of windows) {
      if (now - start < windowMs) {
        break;
      }
      windows.delete(key);
    }
    let current = windows.get(address);
    if (!current) {
      if (windows.size >= maxAddresses) {
        return Math.ceil(windowMs / 1000);
      }
      current = { start: now, count: 0 };
      windows.set(address, current);
    }
    current.count += 1;
    return current.count <= limit ? 0 : Math.ceil((current.start + windowMs - now) / 1000);
  };
}
