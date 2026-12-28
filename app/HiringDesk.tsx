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

  const check = (event: FormEvent) => {
    event.preventDefault();
    chat.current?.ask(`Check this job description against the portfolio.\n\n${job.trim()}`);
    chatFrame.current?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <AiConnectProvider client={client} locale="en">
      <div className="desk">
        <form className="job" onSubmit={check}>
          <label htmlFor="job">Job description</label>
          <textarea id="job" value={job} maxLength={MAX_JOB_LENGTH} required minLength={20}
            placeholder="Paste the requirements, or the whole post" onChange={(event) => setJob(event.target.value)} />
          <div className="samples">
            <span id="samples">No post at hand? Try one:</span>
            <ul aria-labelledby="samples">
              {SAMPLE_JOBS.map(({ label, text }) => (
                <li key={label}><button type="button" onClick={() => setJob(text)}>{label}</button></li>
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
            intro="Paste a job description, or ask about a project, a skill or a role."
            placeholder="Ask about the work"
            suggestions={['Which project shows the most AI work?', 'What payment work is there?', 'What is missing for a DevOps role?']}
            credit
          />
        </section>
      </div>
    </AiConnectProvider>
  );
}
