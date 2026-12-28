import type { Metadata, Viewport } from 'next';
import { Sora, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { portfolio } from '../data/portfolio.ts';
import { SERVER_CARD_PATH } from '../lib/discovery.ts';
import './globals.css';

// The typefaces of the portfolio, served from this site.
const display = Sora({ subsets: ['latin'], variable: '--display' });
const text = Space_Grotesk({ subsets: ['latin'], variable: '--text' });

const { name } = portfolio.profile;

const title = `Does ${name} fit your role?`;
const description = `Paste a job description. Your own AI checks it against ${name}'s public work and shows the evidence, gaps included.`;

export const metadata: Metadata = { title, description, openGraph: { title, description, type: 'website' } };

export const viewport: Viewport = { colorScheme: 'light dark' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-aic-theme="auto" className={`${display.variable} ${text.variable}`}>
      <head>
        <link rel="mcp" href={SERVER_CARD_PATH} />
      </head>
      <body>{children}</body>
    </html>
  );
}
