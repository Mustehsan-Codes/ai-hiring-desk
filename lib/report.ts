// Reads the matcher's result back in the page, and writes it as Markdown for the visitor's own notes.

import { z } from 'zod';
import type { MatchReport, Verdict } from './types.ts';

const report = z.object({
  summary: z.object({ strong: z.number(), partial: z.number(), none: z.number(), total: z.number() }),
  matches: z.array(z.object({
    requirement: z.string(),
    verdict: z.enum(['strong', 'partial', 'none']),
    reason: z.string(),
    evidence: z.array(z.object({
      id: z.string(), proof: z.enum(['work', 'used', 'fact', 'listed']), source: z.string(), text: z.string(),
      url: z.url({ protocol: /^https$/ }).optional(),
    })),
  })),
});

export const VERDICT_LABELS: Record<Verdict, string> = { strong: 'Strong', partial: 'Partial', none: 'No evidence' };

export function readReport(result: string | null): MatchReport | null {
  try {
    return report.safeParse(JSON.parse(result ?? '')).data ?? null;
  } catch {
    return null;
  }
}

// A requirement is the visitor's own text, so the characters Markdown reads are escaped.
const plain = (text: string) => text.replace(/\s+/g, ' ').replace(/[\\`*_[\]<>|#]/g, '\\$&');

export function reportMarkdown(name: string, { summary, matches }: MatchReport): string {
  return [
    `# Fit report: ${name}`,
    `${summary.strong} strong, ${summary.partial} partial and ${summary.none} without evidence, of ${summary.total} requirements.`,
    ...matches.map(({ requirement, verdict, reason, evidence }) => [
      `## ${VERDICT_LABELS[verdict]}: ${plain(requirement)}`,
      plain(reason),
      ...evidence.map(({ source, text, url }) => `- ${plain(text)} (${url ? `[${plain(source)}](${url})` : plain(source)})`),
    ].join('\n\n').replace(/\n\n- /g, '\n- ').replace(/\n- /, '\n\n- ')),
  ].join('\n\n') + '\n';
}
