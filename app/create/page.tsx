import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer, Masthead } from '../Frame.tsx';
import { CreateDesk } from './CreateDesk.tsx';

const title = 'Make your own hiring page';
const description = 'Add your GitHub, portfolio, LinkedIn and CV text, and get a link recruiters can check a job description against. Free, with no account.';

export const metadata: Metadata = { title, description, openGraph: { title, description, type: 'website' } };

export default function Page() {
  return (
    <>
      <Masthead name="AI Hiring Desk"><Link href="/">See an example</Link></Masthead>
      <main className="wrap">
        <h1>{title}</h1>
        <p className="lead">
          Add your links, and get a page where recruiters check their job description against your work. It is free and
          needs no account.
        </p>
        <CreateDesk />
      </main>
      <Footer name="AI Hiring Desk" />
    </>
  );
}
