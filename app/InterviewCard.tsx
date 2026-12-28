// What the visitor reads before they approve an interview request: every field that will be sent.

import { readInterviewRequest } from '../lib/interviewRequest.ts';

export function InterviewCard({ args }: { args: Record<string, unknown> }) {
  const { data } = readInterviewRequest(args);
  if (!data) {
    return <p>Some details are missing, so this request cannot be sent yet.</p>;
  }
  const rows = [
    ['From', `${data.name} (${data.email})`], ['Company', data.company], ['Role', data.role],
    ['Times', data.times], ['Message', data.message],
  ].filter(([, value]) => value);
  return (
    <dl className="request">
      {rows.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
