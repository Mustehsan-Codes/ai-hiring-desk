import { portfolio } from '../data/portfolio.ts';
import { HiringDesk } from './HiringDesk.tsx';
import { VerdictKey } from './VerdictKey.tsx';

const { name, role, location, links } = portfolio.profile;
const initials = name.split(' ').map(([letter]) => letter).join('');

const REPOSITORY = 'https://github.com/Mustehsan-Codes/ai-hiring-desk';

const STEPS = [
  ['You paste a job description', 'The whole post is fine. Perks and company facts are left out.'],
  ['Your own AI reads it', 'It splits the post into requirements. You connect your own AI account, or use a few free answers.'],
  ['Fixed rules look for proof', `They search my ${portfolio.roles.length} roles and ${portfolio.projects.length} projects and decide each verdict. The AI cannot change one.`],
];

export default function Page() {
  return (
    <>
      <header className="masthead">
        <div className="wrap">
          <p className="who">
            <span className="initials" aria-hidden="true">{initials}</span>
            <span><b>{name}</b> <span className="role">{role}</span></span>
          </p>
          <nav aria-label="Profiles">
            <a href={links.portfolio}>Portfolio</a>
            <a href={links.linkedin}>LinkedIn</a>
            <a href={links.github}>GitHub</a>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <h1>Does my work fit your role?</h1>
        <p className="lead">
          I’m {name}, based in {location}. Paste a job description, and your own AI checks it against my real projects.
          You see the proof for every match, and every gap is named.
        </p>
        <HiringDesk />
        <section className="about" aria-labelledby="verdicts">
          <h2 id="verdicts">What the verdicts mean</h2>
          <VerdictKey />
        </section>
        <section className="about" aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ol className="facts steps">
            {STEPS.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}
          </ol>
        </section>
        <section className="about" aria-labelledby="questions">
          <h2 id="questions">Good to know</h2>
          <div className="facts">
            <div>
              <h3>Who is it for?</h3>
              <p>
                Recruiters and hiring managers who are considering me. This desk only knows my work. The code is open
                source, so <a href={`${REPOSITORY}#make-it-yours`}>you can run one for your own portfolio</a>.
              </p>
            </div>
            <div>
              <h3>Can I trust a verdict?</h3>
              <p>
                A verdict covers the skills its reason names, so open the proof before you rely on it. The rules read
                skills and years, not whole sentences, and <a href={`${REPOSITORY}#tests`}>they make mistakes</a>.
              </p>
            </div>
            <div>
              <h3>What happens to my text?</h3>
              <p>
                The conversation is kept in your browser and sent to your AI provider. This server receives the
                requirements it checks and the project searches your AI makes, and stores neither. Free answers go to
                providers that may train on them, so connect your own AI for a confidential role.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="colophon">
        <div className="wrap">
          <span>{name}</span>
          <a href={REPOSITORY}>Source code</a>
          <a href="https://github.com/tensorpass/aiconnect">Built with AI Connect</a>
        </div>
      </footer>
    </>
  );
}
