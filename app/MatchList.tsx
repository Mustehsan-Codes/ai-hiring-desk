// The rows of a report. Each requirement is one line that opens to its evidence, so a long report can be read at a
// glance.

import { VERDICT_LABELS } from '../lib/report.ts';
import type { MatchReport, RequirementMatch, Verdict } from '../lib/types.ts';

export const VERDICTS = ['strong', 'partial', 'none'] as const;

const MARKS: Record<Verdict, string> = { strong: 'm5 10.5 3.5 3.5L15 7', partial: 'M5 10h10', none: 'm6.5 6.5 7 7m0-7-7 7' };

export function Mark({ verdict }: { verdict: Verdict }) {
  return (
    <svg className="mark" data-verdict={verdict} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" /><path d={MARKS[verdict]} />
    </svg>
  );
}

export function Tally({ summary }: { summary: MatchReport['summary'] }) {
  return (
    <>
      <div className="bar" aria-hidden="true">
        {VERDICTS.map((verdict) => summary[verdict] > 0 && (
          <span key={verdict} data-verdict={verdict} style={{ flexGrow: summary[verdict] }} />
        ))}
      </div>
      <ul className="tally">
        {VERDICTS.map((verdict) => (
          <li key={verdict} data-verdict={verdict}><b>{summary[verdict]}</b> {VERDICT_LABELS[verdict]}</li>
        ))}
      </ul>
    </>
  );
}

function Line({ match: { requirement, verdict, reason } }: { match: RequirementMatch }) {
  return (
    <>
      <Mark verdict={verdict} />
      <span className="what">
        <span className="requirement">{requirement}</span>
        <span className="reason">{reason}</span>
      </span>
      <span className="verdict">{VERDICT_LABELS[verdict]}</span>
    </>
  );
}

export function MatchList({ matches }: { matches: RequirementMatch[] }) {
  return (
    <ol className="matches">
      {matches.map((match, index) => (
        <li key={index} data-verdict={match.verdict}>
          {match.evidence.length === 0 ? <div className="line"><Line match={match} /></div> : (
            <details>
              <summary className="line"><Line match={match} /></summary>
              <ul className="evidence">
                {match.evidence.map(({ id, text, url, source }) => (
                  <li key={id}>{text} {url ? <a href={url} target="_blank" rel="noreferrer">{source}</a> : <span className="source">{source}</span>}</li>
                ))}
              </ul>
            </details>
          )}
        </li>
      ))}
    </ol>
  );
}
