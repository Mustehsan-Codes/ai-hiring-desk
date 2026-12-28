import Link from 'next/link';
import { portfolio } from '../data/portfolio.ts';
import { About, Footer, Masthead, TRUST } from './Frame.tsx';
import { OwnerDesk } from './OwnerDesk.tsx';

const { name, role, location, links } = portfolio.profile;

const QUESTIONS = [
  {
    title: 'Who is it for?',
    answer: (
      <>
        Recruiters and hiring managers who are considering me. This page only knows my work, and anyone can{' '}
        <Link href="/create">make a page like it</Link> for their own.
      </>
    ),
  },
  TRUST,
  {
    title: 'What happens to my text?',
    answer: 'The conversation is kept in your browser and sent to your AI provider. This server receives the requirements it checks '
      + 'and the project searches your AI makes, and stores neither. Free answers go to providers that may train on them, so '
      + 'connect your own AI for a confidential role.',
  },
];

export default function Page() {
  return (
    <>
      <Masthead name={name} role={role} links={[
        { label: 'Portfolio', href: links.portfolio! }, { label: 'LinkedIn', href: links.linkedin! }, { label: 'GitHub', href: links.github! },
      ]}>
        <Link href="/create" className="make">Make your own</Link>
      </Masthead>
      <main className="wrap">
        <h1>Does my work fit your role?</h1>
        <p className="lead">
          I’m {name}, based in {location}. Paste a job description, and your own AI checks it against my real projects.
          You see the proof for every match, and every gap is named.
        </p>
        <OwnerDesk />
        <About searched={`my ${portfolio.roles.length} roles and ${portfolio.projects.length} projects`} questions={QUESTIONS} />
      </main>
      <Footer name={name} />
    </>
  );
}
