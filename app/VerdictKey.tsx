import { VERDICT_LABELS } from '../lib/report.ts';
import { Mark, VERDICTS } from './MatchList.tsx';

const MEANINGS = {
  strong: 'I used it in real work or in a project I built.',
  partial: 'I only list it, cover part of it, or know something close.',
  none: 'My portfolio does not show it.',
};

export function VerdictKey() {
  return (
    <dl className="facts">
      {VERDICTS.map((verdict) => (
        <div key={verdict}><dt><Mark verdict={verdict} />{VERDICT_LABELS[verdict]}</dt><dd>{MEANINGS[verdict]}</dd></div>
      ))}
    </dl>
  );
}
