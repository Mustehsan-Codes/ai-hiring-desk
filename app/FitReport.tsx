'use client';

// Draws the matcher's own result under an answer. The verdicts come from the tool, so the model's words cannot
// change what the visitor reads here.

import { useState } from 'react';
import type { ChatTurn } from '@tensorpass/aiconnect-react';
import { portfolio } from '../data/portfolio.ts';
import { readReport, reportMarkdown } from '../lib/report.ts';
import type { MatchReport } from '../lib/types.ts';
import { MatchList, Tally } from './MatchList.tsx';

function CopyReport({ report }: { report: MatchReport }) {
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportMarkdown(portfolio.profile.name, report));
      setStatus('Copied');
    } catch {
      setStatus('Your browser blocked the copy');
    }
  };
  return (
    <p className="copy">
      <button type="button" onClick={copy}>Copy as Markdown</button>
      <span role="status">{status}</span>
    </p>
  );
}

export function FitReport({ turn }: { turn: ChatTurn }) {
  const reports = turn.tools
    .filter(({ call }) => call.name === 'match_requirements')
    .map(({ call, result }) => ({ id: call.id, report: readReport(result) }));
  return reports.map(({ id, report }) => report && (
    <section className="report" key={id} aria-label="Requirements checked">
      <Tally summary={report.summary} />
      <p className="hint">Open a row to see its proof.</p>
      <MatchList matches={report.matches} />
      <CopyReport report={report} />
    </section>
  ));
}
