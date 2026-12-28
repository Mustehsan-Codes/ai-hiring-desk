import { LOCAL_CONNECT_SOURCES } from '@tensorpass/aiconnect/local-connection';
import type { NextConfig } from 'next';

// The hosts the page may send data to: this site, the two ways to connect an AI, the mail service, GitHub for the
// projects of a page a visitor made, and the TensorPass app on the visitor's own phone.
const CONNECT = ["'self'", 'https://openrouter.ai', 'https://plan.tensorpass.app', 'https://formsubmit.co', 'https://api.github.com',
  ...LOCAL_CONNECT_SOURCES];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'Content-Security-Policy', value: `connect-src ${CONNECT.join(' ')}; frame-ancestors 'self'; base-uri 'self'; object-src 'none'` },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ],
  }],
  // Folders above this one may hold lockfiles of their own, so the root is named.
  turbopack: { root: import.meta.dirname },
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
