'use client';

// The desk of a person who made a page here. Their details come from the link, and their tools run in this page.

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { openDesk, unpackDetails, type Details, type PersonDesk as Opened } from '../../lib/candidate.ts';
import { localTools } from '../../lib/desk.ts';
import { interviewTools } from '../../lib/interviewRequest.ts';
import { createInstructions, createPolicy } from '../../lib/policy.ts';
import { joinToolSources } from '../../lib/toolSources.ts';
import { About, Footer, Masthead, TRUST } from '../Frame.tsx';
import { HiringDesk, type DeskSetup } from '../HiringDesk.tsx';
import { useHash } from '../useHash.ts';

interface Page extends Opened {
  packed: string;
  details: Details;
  setup: DeskSetup;
}

async function open(packed: string): Promise<Page | null> {
  const contents = await unpackDetails(packed);
  if (!contents) {
    return null;
  }
  const { details } = contents;
  const opened = await openDesk(contents);
  const { desk } = opened;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(packed));
  const reference = Array.from(new Uint8Array(digest).slice(0, 8), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const { email, name } = details;
  return {
    ...opened, packed, details,
    setup: {
      name,
      instructions: createInstructions(desk.portfolio, { reference, interview: Boolean(email) }),
      policy: createPolicy(desk.portfolio),
      createTools: () => joinToolSources(localTools(desk), ...(email ? [interviewTools(email, { otherwise: 'the email link at the top of the page' })] : [])),
      suggestions: ['Which project is the strongest?', 'Which skills have no project behind them?', 'What is missing for a DevOps role?'],
    },
  };
}

const PRIVACY = {
  title: 'What happens to my text?',
  answer: 'The conversation is kept in your browser and sent to your AI provider. This server never receives the job description or this '
    + 'person’s details. It only reads their portfolio page when the link names one. Free answers go to providers that may train on '
    + 'them, so connect your own AI for a confidential role.',
};

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Masthead name="AI Hiring Desk"><Link href="/create" className="make">Make your own</Link></Masthead>
      <main className="wrap"><h1>{title}</h1><p className="lead">{children}</p></main>
    </>
  );
}

export function PersonDesk() {
  const packed = useHash();
  const [page, setPage] = useState<{ packed: string; page: Page | null }>();

  useEffect(() => {
    if (packed === null) {
      return;
    }
    let current = true;
    open(packed).then((opened) => {
      if (current) {
        setPage({ packed, page: opened });
      }
    });
    return () => {
      current = false;
    };
  }, [packed]);

  if (packed === null || page?.packed !== packed) {
    return <Message title="Opening the page"><span role="status">Reading the projects behind this link.</span></Message>;
  }
  if (!page.page) {
    return (
      <Message title="This link is not complete">
        Part of it is missing, which happens when an app cuts a long link. Ask for it again, or{' '}
        <Link href="/create">make a page of your own</Link>.
      </Message>
    );
  }
  const { details: { name, role, location, email }, desk, problems, setup } = page.page;
  const { links } = desk.portfolio.profile;
  const shown = [
    { label: 'Portfolio', href: links.portfolio }, { label: 'LinkedIn', href: links.linkedin }, { label: 'GitHub', href: links.github },
    { label: 'Email', href: email && `mailto:${email}` },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));
  const projects = desk.portfolio.projects.length;
  return (
    <>
      <Masthead name={name} role={role} links={shown} />
      <main className="wrap">
        <h1>Does my work fit your role?</h1>
        <p className="lead">
          I’m {name}{location && `, based in ${location}`}. Paste a job description, and your own AI checks it against my work. You see
          the proof for every match, and every gap is named.
        </p>
        <div className="notice">
          <b>{name} supplied these details.</b> This site did not check them, so open the proof.
          {problems.length > 0 && <ul>{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>}
        </div>
        {/* A new link is a new person, so nothing of the last one stays. */}
        <HiringDesk key={packed} setup={setup} />
        <About searched={projects > 0 ? `my ${projects} public projects and what I say about my work` : 'what I say about my work'} questions={[
          {
            title: 'Who made this page?',
            answer: (
              <>
                Someone who entered the name {name}, with AI Hiring Desk. If this is you, you can{' '}
                <Link href={`/create#${packed}`}>change the details</Link>, which gives you a new link.
              </>
            ),
          },
          TRUST, PRIVACY,
        ]} />
      </main>
      <Footer name="AI Hiring Desk" />
    </>
  );
}
