// The shapes shared by the data file, the matcher, the MCP server and the page.

export interface Project {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  contribution: 'main' | 'supporting';
  work: string[];
  features: string[];
  stack: string[];
  architecture: string;
  challenge: string;
  outcome: string;
  url: string;
}

export interface Role {
  id: string;
  title: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  highlights: { title: string; detail: string }[];
  tech: string[];
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  issued?: string;
  url: string;
}

export interface Portfolio {
  profile: {
    name: string;
    role: string;
    location: string;
    summary: string;
    // Null when the person has not said.
    yearsOfExperience: number | null;
    availability: string;
    links: { portfolio?: string; linkedin?: string; github?: string };
    education?: { degree: string; university: string; start: string; end: string };
  };
  roles: Role[];
  projects: Project[];
  skills: { group: string; items: string[] }[];
  certificates: Certificate[];
  // Lines read from a page or a pasted text, which have no project or role of their own.
  statements?: Omit<Evidence, 'id'>[];
}

export type Verdict = 'strong' | 'partial' | 'none';

// How much a piece of evidence proves. `work` is something I did, `used` is a tool of a project or a role I worked
// on. `fact` is a statement about me, such as a degree or a location, and `listed` is a skill or a certificate with no
// work behind it on the site.
export type Proof = 'work' | 'used' | 'fact' | 'listed';

export interface Evidence {
  id: string;
  proof: Proof;
  source: string;
  text: string;
  // Missing when the line comes from a pasted text, which has no address.
  url?: string;
}

export interface RequirementMatch {
  requirement: string;
  verdict: Verdict;
  reason: string;
  evidence: Evidence[];
}

export interface MatchReport {
  summary: { strong: number; partial: number; none: number; total: number };
  matches: RequirementMatch[];
}
