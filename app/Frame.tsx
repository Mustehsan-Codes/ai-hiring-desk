// The parts every desk shares: the bar at the top, the explanations below the desk, and the footer.

import type { ReactNode } from 'react';
import { VerdictKey } from './VerdictKey.tsx';

export const REPOSITORY = 'https://github.com/Mustehsan-Codes/ai-hiring-desk';

interface MastheadProps {
  name: string;
  role?: string;
  links?: { label: string; href: string }[];
  children?: ReactNode;
}

export function Masthead({ name, role, links = [], children }: MastheadProps) {
  const initials = name.split(/\s+/).map((word) => [...word][0]).slice(0, 2).join('').toUpperCase();
  return (
    <header className="masthead">
      <div className="wrap">
        <p className="who">
          <span className="initials" aria-hidden="true">{initials}</span>
          <span className="names"><b>{name}</b> {role && <span className="role">{role}</span>}</span>
        </p>
        <nav aria-label="Main">
          {links.map(({ label, href }) => <a key={label} href={href} rel="noreferrer">{label}</a>)}
          {children}
        </nav>
      </div>
    </header>
  );
}

export function About({ searched, questions }: { searched: string; questions: { title: string; answer: ReactNode }[] }) {
  const steps = [
    ['You paste a job description', 'The whole post is fine. Perks and company facts are left out.'],
    ['Your own AI reads it', 'It splits the post into requirements. You connect your own AI account, or use a few free answers.'],
    ['Fixed rules look for proof', `They search ${searched} and decide each verdict. The AI cannot change one.`],
  ];
  return (
    <>
      <section className="about" aria-labelledby="verdicts">
        <h2 id="verdicts">What the verdicts mean</h2>
        <VerdictKey />
      </section>
      <section className="about" aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <ol className="facts steps">
          {steps.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}
        </ol>
      </section>
      <section className="about" aria-labelledby="questions">
        <h2 id="questions">Good to know</h2>
        <div className="facts">
          {questions.map(({ title, answer }) => <div key={title}><h3>{title}</h3><p>{answer}</p></div>)}
        </div>
      </section>
    </>
  );
}

export const TRUST = {
  title: 'Can I trust a verdict?',
  answer: (
    <>
      A verdict covers the skills its reason names, so open the proof before you rely on it. The rules read skills and
      years, not whole sentences, and <a href={`${REPOSITORY}#tests`}>they make mistakes</a>.
    </>
  ),
};

export function Footer({ name }: { name: string }) {
  return (
    <footer className="colophon">
      <div className="wrap">
        <span>{name}</span>
        <a href={REPOSITORY}>Source code</a>
        <a href="https://github.com/tensorpass/aiconnect">Built with AI Connect</a>
      </div>
    </footer>
  );
}
