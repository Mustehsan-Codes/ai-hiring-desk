// Sorts the text of a CV, a LinkedIn profile or a portfolio page into work, skills, education and claims, by its
// headings. Only lines under a heading of work or projects can prove a skill. Everything else is something the person
// says about themselves, so it stays a claim.

export interface TextLine {
  text: string;
  // The level of a page's heading, 1 to 6. A pasted text has none, so its headings are known by their words.
  level?: number;
}

export interface SortedText {
  work: string[];
  claims: string[];
  skills: string[];
  education: string[];
}

type Section = keyof SortedText | 'skip';

const HEADINGS: Record<Section, string[]> = {
  work: ['experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history',
    'career history', 'projects', 'personal projects', 'key projects', 'selected projects', 'featured projects',
    'recent projects', 'side projects', 'my projects', 'selected work', 'featured work', 'recent work', 'my work', 'work',
    'open source', 'case studies', 'internships', 'what i have built', 'what i built'],
  skills: ['skills', 'technical skills', 'top skills', 'key skills', 'core skills', 'my skills', 'skills & tools', 'skills and tools',
    'tech stack', 'technologies', 'tools', 'tools & technologies', 'tools and technologies', 'toolbox', 'stack'],
  education: ['education', 'academic background', 'education & training', 'education and training', 'qualifications'],
  claims: ['about', 'about me', 'summary', 'professional summary', 'profile', 'objective', 'career objective', 'services',
    'what i do', 'certifications', 'certificates', 'licenses & certifications', 'licenses and certifications', 'courses', 'awards',
    'honors & awards', 'achievements'],
  skip: ['contact', 'contact me', 'get in touch', 'references', 'interests', 'hobbies', 'testimonials', 'recommendations',
    'blog', 'articles', 'activity', 'followers', 'people you may know'],
};

const SECTION_OF = new Map(Object.entries(HEADINGS).flatMap(([section, names]) => names.map((name) => [name, section as Section])));

const sectionOf = (text: string) => SECTION_OF.get(text.toLowerCase().replace(/[:\d()]+/g, ' ').replace(/\s+/g, ' ').trim());

// A line that opens with one of these tells of something done, so it counts as work even with no heading above it.
const DID = /^(?:i )?(?:built|developed|designed|created|implemented|led|launched|shipped|migrated|automated|integrated|deployed|maintained|wrote|optimi[sz]ed|improved|reduced|delivered|architected|engineered|refactored)\b/i;

// Words too general to be looked for in a job post as a skill.
const GENERAL = new Set(['tools', 'other', 'others', 'web', 'app', 'apps', 'languages', 'frameworks', 'databases', 'libraries', 'software', 'technologies', 'show all', 'and', 'etc', 'work', 'experience', 'skills']);

const EMAIL = /[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63}){1,4}/g;
const NUMBER = /\+?\d[\d\s().-]{8,24}\d/g;

// A link is easy to pass on, so the phone numbers and addresses of a pasted CV never enter it.
export function withoutContacts(text: string): string {
  return text.replace(EMAIL, ' ').replace(NUMBER, (run) => (run.replace(/\D/g, '').length >= 10 ? ' ' : run));
}

// A LinkedIn page copied whole gives many lines twice over, as "EngineerEngineer".
const once = (text: string) => {
  const half = text.length / 2;
  return text.length > 7 && Number.isInteger(half) && text.slice(0, half) === text.slice(half) ? text.slice(0, half) : text;
};

export function skillNames(text: string): string[] {
  return text.replace(/^[^:,]{1,40}:/, ' ').split(/[,;|•·\t]|\s[/–-]\s/)
    .map((name) => name.trim().replace(/[.\s]+$/, ''))
    .filter((name) => name.length > 1 && name.length <= 40 && name.split(/\s+/).length <= 4
      && /[a-z]/i.test(name) && !GENERAL.has(name.toLowerCase()));
}

const MAX_LINES = 300;
const MAX_LINE = 400;

export function sortText(lines: TextLine[]): SortedText {
  const sorted: SortedText = { work: [], claims: [], skills: [], education: [] };
  const seen = new Set<string>();
  let section: Section | 'start' = 'start';
  for (const { text: raw, level } of lines.slice(0, 2000)) {
    const text = once(withoutContacts(raw).replace(/\s+/g, ' ').replace(/^[\s•·●▪*–-]+/, '').trim()).slice(0, MAX_LINE);
    const named = sectionOf(text);
    if (named || (level !== undefined && level <= 2)) {
      section = named ?? 'claims';
    } else if (text.length > 1 && section !== 'skip' && !seen.has(text)) {
      seen.add(text);
      if (section === 'skills') {
        const names = skillNames(text);
        // A smaller heading may name one skill, as on a card. One with several names is the title of a group.
        if (level !== undefined && names.length > 1) {
          continue;
        }
        if (names.length > 0) {
          sorted.skills.push(...names);
        } else {
          sorted.claims.push(text);
        }
      } else {
        sorted[section === 'start' ? (DID.test(text) ? 'work' : 'claims') : section].push(text);
      }
    }
  }
  return {
    work: sorted.work.slice(0, MAX_LINES), claims: sorted.claims.slice(0, MAX_LINES),
    education: sorted.education.slice(0, 20), skills: [...new Set(sorted.skills)].slice(0, 100),
  };
}

export const linesOf = (text: string): TextLine[] => text.split(/\r?\n/).map((line) => ({ text: line }));
