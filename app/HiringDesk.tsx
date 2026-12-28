'use client';

// The desk: a form for the job description beside an AI Connect chat that answers on the visitor's own AI. The chat
// takes its read only tools from this site's MCP server and the interview request from the browser.

import { useRef, useState, type FormEvent } from 'react';
import { AiConnect, McpToolSource } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider, type AiModuleHandle } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { INTERVIEW_TOOL, interviewTools } from '../lib/interviewRequest.ts';
import { instructions, MAX_JOB_LENGTH, policy } from '../lib/policy.ts';
import { SAMPLE_JOBS } from '../lib/samples.ts';
import { joinToolSources } from '../lib/toolSources.ts';
import { InterviewCard } from './InterviewCard.tsx';
import { FitReport } from './FitReport.tsx';

const FORM_ID = process.env.NEXT_PUBLIC_FORMSUBMIT_ID;

const createClient = () => new AiConnect({ siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY });

// Without a form to deliver to, the chat is not offered the tool at all.
const createTools = () => joinToolSources(new McpToolSource('/api/mcp'), ...(FORM_ID ? [interviewTools(FORM_ID)] : []));

const TOOL_LABELS = {
  match_requirements: 'Checking the requirements',
  search_projects: 'Searching the projects',
  get_project: 'Reading a project',
  get_profile: 'Reading the profile',
  [INTERVIEW_TOOL]: 'Interview request',
};

const APPROVAL = { mode: 'ask' as const, rules: [{ tool: INTERVIEW_TOOL, effect: 'ask' as const }] };

export function HiringDesk() {
  const [client] = useState(createClient);
  const [tools] = useState(createTools);
  const [job, setJob] = useState('');
  const chat = useRef<AiModuleHandle>(null);
  const chatFrame = useRef<HTMLElement>(null);

  const jobField = useRef<HTMLTextAreaElement>(null);
  const length = job.trim().length;
  const tooLong = length > MAX_JOB_LENGTH;

  // A check during a running answer stops that answer and takes its place, so the latest post always wins.
  const check = (event: FormEvent) => {
    event.preventDefault();
    if (tooLong) {
      jobField.current?.focus();
      return;
    }
    chat.current?.ask(`Check this job description against the portfolio.\n\n${job.trim()}`);
    chatFrame.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <AiConnectProvider client={client} locale="en">
      <div className="desk">
        <form className="job" onSubmit={check}>
          <label htmlFor="job">Job description</label>
          {/* No maxLength: it would cut a long post without a word, and its last requirements with it. */}
          <textarea id="job" ref={jobField} value={job} required minLength={20} aria-describedby="length" aria-invalid={tooLong}
            placeholder="Paste the requirements, or the whole post" onChange={(event) => setJob(event.target.value)} />
          <p id="length" className="length" role="status">
            {tooLong && `This post has ${length.toLocaleString('en')} characters, and the limit is ${MAX_JOB_LENGTH.toLocaleString('en')}. Take out the parts that are not requirements.`}
          </p>
          <div className="samples">
            <span id="samples">Or try an example</span>
            <ul aria-labelledby="samples">
              {SAMPLE_JOBS.map(({ label, text }) => (
                <li key={label}><button type="button" aria-pressed={job === text} onClick={() => setJob(text)}>{label}</button></li>
              ))}
            </ul>
          </div>
          <button type="submit" className="primary">Check the fit</button>
        </form>
        <section className="chat" ref={chatFrame} aria-label="Fit report and questions">
          <AiChatInline
            ref={chat}
            tools={tools}
            system={instructions}
            guards={policy}
            approval={APPROVAL}
            approvalDetails={(call) => (call.name === INTERVIEW_TOOL ? <InterviewCard args={call.arguments} /> : undefined)}
            renderToolResults={(turn) => <FitReport turn={turn} />}
            toolLabels={TOOL_LABELS}
            title="Fit report"
            intro="Your report appears here. You can also ask me about a project or a skill."
            placeholder="Ask about the work"
            suggestions={['Which project shows the most AI work?', 'What payment work is there?', 'What is missing for a DevOps role?']}
            credit
          />
        </section>
      </div>
    </AiConnectProvider>
  );
}
