// A fixed window limit per visitor address, for the public MCP route. The counts live in this process, so each
// serverless instance counts on its own: enough to stop one noisy client, and no protection from a distributed one.

// The key an address is counted under. A provider gives one visitor a whole IPv6 /64, so those count as one.
export function networkOf(address: string): string {
  if (!address.includes(':') || address.includes('.')) {
    return address;
  }
  const [head, tail] = address.toLowerCase().split('::');
  const groups = (part?: string) => (part ? part.split(':') : []);
  const start = groups(head);
  const end = groups(tail);
  const gap = tail === undefined ? 0 : Math.max(0, 8 - start.length - end.length);
  return [...start, ...Array<string>(gap).fill('0'), ...end].slice(0, 4).map((group) => group.replace(/^0+(?=.)/, '')).join(':');
}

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
    const network = networkOf(address);
    let current = windows.get(network);
    if (!current) {
      // Full, the map drops its oldest window: refusing newcomers would let one client lock everybody out.
      const [oldest] = windows.keys();
      if (windows.size >= maxAddresses && oldest !== undefined) {
        windows.delete(oldest);
      }
      current = { start: now, count: 0 };
      windows.set(network, current);
    }
    current.count += 1;
    return current.count <= limit ? 0 : Math.ceil((current.start + windowMs - now) / 1000);
  };
}
