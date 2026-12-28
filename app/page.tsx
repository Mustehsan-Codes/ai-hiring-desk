import { portfolio } from '../data/portfolio.ts';
import { HiringDesk } from './HiringDesk.tsx';

const { name, role, location, links } = portfolio.profile;

export default function Page() {
  return (
    <div className="page">
      <header className="masthead">
        <p className="who">{name}<span>{role}, {location}</span></p>
        <nav aria-label="Profiles">
          <a href={links.portfolio}>Portfolio</a>
          <a href={links.linkedin}>LinkedIn</a>
          <a href={links.github}>GitHub</a>
        </nav>
      </header>
      <main>
        <h1>Does my work fit your role?</h1>
        <p className="lead">
          Paste a job description. Your own AI reads it, and fixed rules check each requirement against my public work.
          You get the evidence for every match, and every gap is named.
        </p>
        <HiringDesk />
      </main>
      <footer className="colophon">
        <p>
          <strong>How verdicts work.</strong> Strong means the skill appears in work I did. Partial means it is only
          listed, only partly covered, or a close relative is shown. The code decides, not the model. A verdict covers
          the skills its reason names, so read the evidence before you rely on it.
        </p>
        <p>
          <strong>Your data.</strong> The conversation is kept in your browser and sent to your AI provider. This server
          receives the requirements it checks and the project searches your AI makes, and stores neither. Free answers go to providers that may train on them,
          so connect your own AI for a confidential role.
        </p>
      </footer>
    </div>
  );
}
