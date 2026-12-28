'use client';

// Draws the matcher's own result under an answer. The verdicts come from the tool, so the model's words cannot
// change what the visitor reads here.

import { useState } from 'react';
import type { ChatTurn } from '@tensorpass/aiconnect-react';
import { portfolio } from '../data/portfolio.ts';
import { readReport, reportMarkdown, VERDICT_LABELS } from '../lib/report.ts';
import type { MatchReport } from '../lib/types.ts';

const MARKS = { strong: '●', partial: '◐', none: '○' } as const;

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
      <ul className="tally">
        {(['strong', 'partial', 'none'] as const).map((verdict) => (
          <li key={verdict} data-verdict={verdict}><b>{report.summary[verdict]}</b> {VERDICT_LABELS[verdict]}</li>
        ))}
      </ul>
      <ol className="matches">
        {report.matches.map(({ requirement, verdict, reason, evidence }, index) => (
          <li key={index} data-verdict={verdict}>
            <h3>{requirement}</h3>
            <p className="verdict"><span aria-hidden="true">{MARKS[verdict]}</span> {VERDICT_LABELS[verdict]}</p>
            <p className="reason">{reason}</p>
            {evidence.length > 0 && (
              <ul className="evidence">
                {evidence.map((item) => (
                  <li key={item.id}>
                    {item.text} <a href={item.url} target="_blank" rel="noreferrer">{item.source}</a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      <CopyReport report={report} />
    </section>
  ));
}
