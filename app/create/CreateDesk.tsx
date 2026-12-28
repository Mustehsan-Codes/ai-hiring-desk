'use client';

// The form that makes a page. Nothing is stored: the details go into the link itself.

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { copiesOf, detailsSchema, openDesk, packDetails, skillsFound, unpackDetails, type Details } from '../../lib/candidate.ts';
import { formUrl } from '../../lib/interviewRequest.ts';
import { useHash } from '../useHash.ts';

type Field = keyof Details;

const LONG_LINK = 2000;

interface Result {
  link: string;
  email?: string;
  name: string;
  projects: number;
  problems: string[];
  found: ReturnType<typeof skillsFound>;
}

function Activate({ email }: { email: string }) {
  const [status, setStatus] = useState('');
  const send = async () => {
    setStatus('Sending');
    try {
      const response = await fetch(formUrl(email), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: 'Test of your hiring page', message: 'Interview requests from your page will arrive like this one.' }),
        signal: AbortSignal.timeout(20_000),
      });
      const { success, message = '' } = await response.json() as { success?: boolean | string; message?: string };
      setStatus(String(success) === 'true' ? 'Sent. Interview requests will reach you.'
        : /activat/i.test(message) ? 'Sent. Open the email from FormSubmit and press Activate Form.' : 'FormSubmit refused it. Check the address.');
    } catch {
      setStatus('No answer came. Look in your inbox and spam before you try again.');
    }
  };
  return (
    <div className="result-part">
      <h3>Turn on interview requests</h3>
      <p>Requests go to {email} through FormSubmit, which first asks you to agree by email. Do this once, before you share the page.</p>
      <p className="copy"><button type="button" onClick={send} disabled={status === 'Sending'}>Send the email</button><span role="status">{status}</span></p>
    </div>
  );
}

function Skills({ title, names, none }: { title: string; names: string[]; none: string }) {
  return (
    <div className="result-part">
      <h3>{title}</h3>
      {names.length > 0 ? <ul className="chips">{names.map((name) => <li key={name}>{name}</li>)}</ul> : <p>{none}</p>}
    </div>
  );
}

function Made({ result: { link, email, name, projects, problems, found } }: { result: Result }) {
  const [copied, setCopied] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied('Copied');
    } catch {
      setCopied('Your browser blocked the copy. Select the link instead.');
    }
  };
  return (
    <section className="result" aria-labelledby="made">
      <h2 id="made" ref={heading} tabIndex={-1}>Your page is ready, {name}</h2>
      {problems.length > 0 && <ul className="notice">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>}
      <label htmlFor="link">Your link</label>
      <input id="link" readOnly value={link} onFocus={(event) => event.target.select()} />
      <p className="copy">
        <a className="button primary" href={link} target="_blank" rel="noreferrer">Open the page</a>
        <button type="button" onClick={copy}>Copy the link</button>
        <span role="status">{copied}</span>
      </p>
      <p className="hint">
        Keep this link, because your details are only in it. Anyone who has it can read them.
        {link.length > LONG_LINK && ` It has ${link.length.toLocaleString('en')} characters, and some apps cut long links. Test it where you share it, or paste less text for a shorter one.`}
      </p>
      <Skills title="Skills with work behind them" names={found.proven} none="None yet. Add projects or the experience part of your CV." />
      <Skills title="Skills you only list" names={found.listed} none="None." />
      <p className="hint">
        {projects > 0 && `${projects} public GitHub ${projects === 1 ? 'project was' : 'projects were'} read. `}
        A listed skill counts as Partial at most. To raise it, describe where you used it.
      </p>
      {email && <Activate email={email} />}
    </section>
  );
}

export function CreateDesk() {
  const hash = useHash();
  const [filled, setFilled] = useState<{ hash: string; details: Details | null }>();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<Result>();
  const form = useRef<HTMLFormElement>(null);

  // A link with details after the # fills the form with them, so its owner can change something.
  useEffect(() => {
    if (hash) {
      unpackDetails(hash).then((contents) => setFilled({ hash, details: contents?.details ?? null }));
    }
  }, [hash]);

  const make = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = detailsSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setResult(undefined);
    if (!parsed.success) {
      const found: Partial<Record<Field, string>> = {};
      for (const { path, message } of parsed.error.issues) {
        found[path[0] as Field] ??= message;
      }
      setErrors(found);
      const first = [...form.current!.elements].find((element) => element instanceof HTMLElement && 'name' in element && String(element.name) in found);
      (first as HTMLElement | undefined)?.focus();
      return;
    }
    setErrors({});
    setWorking(true);
    const { desk, repositories, problems } = await openDesk({ details: parsed.data, copies: [] });
    setResult({
      link: `${window.location.origin}/desk#${await packDetails(parsed.data, copiesOf(repositories))}`, email: parsed.data.email, name: parsed.data.name,
      projects: desk.portfolio.projects.length, problems, found: skillsFound(desk),
    });
    setWorking(false);
  };

  const field = (name: Field, label: string, hint: ReactNode, input: { type?: string; placeholder?: string; autoComplete?: string; rows?: number } = {}) => {
    const { rows, ...attributes } = input;
    const shared = {
      id: name, name, defaultValue: filled?.details?.[name] ?? '', 'aria-invalid': name in errors,
      'aria-describedby': `${name}-hint ${name}-error`,
    };
    return (
      <div className={rows ? 'field wide' : 'field'}>
        <label htmlFor={name}>{label}</label>
        {rows ? <textarea {...shared} {...attributes} rows={rows} /> : <input {...shared} {...attributes} />}
        <p id={`${name}-hint`} className="hint">{hint}</p>
        <p id={`${name}-error`} className="length">{errors[name]}</p>
      </div>
    );
  };

  return (
    <div className="create">
      {/* The key redraws the fields once the details of a link arrive. */}
      <form ref={form} key={filled?.hash ?? 'new'} onSubmit={make} noValidate>
        {hash && filled?.hash === hash && !filled.details && <p className="notice">This link is not complete, so the form starts empty.</p>}
        <fieldset>
          <legend>Your links</legend>
          <p className="hint">Add at least one of GitHub, a portfolio, your CV text or your skills.</p>
          {field('github', 'GitHub', 'Your public projects are read. Forks are left out.', { placeholder: 'github.com/your-name' })}
          {field('portfolio', 'Portfolio website', 'The text of this page is read.', { placeholder: 'your-name.com' })}
          {field('linkedin', 'LinkedIn', 'Shown as a link. LinkedIn does not let tools read profiles, so paste its text below.', { placeholder: 'linkedin.com/in/your-name' })}
        </fieldset>
        <fieldset>
          <legend>About you</legend>
          {field('name', 'Name (required)', 'Shown at the top of your page.', { autoComplete: 'name' })}
          {field('role', 'Job title', 'Such as Backend Engineer.', { autoComplete: 'organization-title' })}
          {field('location', 'Location', 'Such as Lahore, Pakistan.')}
          {field('years', 'Years of experience', 'Checked when a job asks for years.', { type: 'text' })}
          {field('email', 'Email', 'Recruiters see it, and interview requests go to it.', { type: 'email', autoComplete: 'email' })}
        </fieldset>
        <fieldset>
          <legend>Your work</legend>
          {field('text', 'CV or LinkedIn text', 'Paste it with its headings, such as Experience, Projects and Skills. Work under those headings counts as proof. Phone numbers and email addresses are removed.', { rows: 9 })}
          {field('skills', 'Other skills', 'Separate them with commas.', { rows: 2 })}
        </fieldset>
        <button type="submit" className="primary" disabled={working}>{working ? 'Reading your links' : 'Make my page'}</button>
        <p className="hint">Nothing is saved on this site. Your details go into the link you get.</p>
      </form>
      {result && <Made result={result} key={result.link} />}
    </div>
  );
}
