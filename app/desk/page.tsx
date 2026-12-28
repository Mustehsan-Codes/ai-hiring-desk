import type { Metadata } from 'next';
import { PersonDesk } from './PersonDesk.tsx';

const title = 'Does my work fit your role?';
const description = 'Paste a job description. Your own AI checks it against this person’s projects and shows the evidence, gaps included.';

// The person is in the part of the address no server sees, so the page has one title for everybody and stays out of
// search engines.
export const metadata: Metadata = { title, description, openGraph: { title, description, type: 'website' }, robots: { index: false } };

export default PersonDesk;
