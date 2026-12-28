// Decides how well the portfolio covers a requirement. The rules are plain code, so the same requirement always gets
// the same verdict, whichever model the visitor brings, and no model can talk a gap into a match.
//
//   strong   each skill the requirement asks for appears in work I did, or in the stack of a project I built
//   partial  some of them do, a skill is only listed, only a close relative of it is proven, or the requirement asks
//            for more than the skill, such as scale, and that part is not shown
//   none     the portfolio shows nothing for it

import type { IndexedEvidence } from './evidence.ts';
import { areAlternatives, type SkillIndex } from './skills.ts';
import type { Evidence, MatchReport, Portfolio, RequirementMatch, Verdict } from './types.ts';

const MAX_EVIDENCE = 3;
const PROOF_WEIGHT = { work: 3, used: 2, fact: 2, listed: 1 } as const;
// The share of a requirement's own words one line has to hold before wording alone counts as a partial match.
const WORDING_SHARE = 0.6;
const MIN_SHARED_WORDS = 3;

const STOP_WORDS = new Set(('a an and are as at be by can for from has have in into is it its of on or our that the their '
  + 'this to we who will with you your strong solid good great excellent proven deep experience experienced knowledge '
  + 'understanding familiarity familiar ability skills skill working work years year plus must nice least using used '
  + 'build built building develop developing including etc').split(' '));

const wordsOf = (text: string) => new Set(text.toLowerCase().match(/[a-z][a-z0-9+#]*/g)
  ?.filter((word) => word.length > 2 && !STOP_WORDS.has(word))
  .map((word) => word.replace(/(?:ies|es|s|ing|ed)$/, '')) ?? []);

interface SkillFinding {
  label: string;
  level: 'proven' | 'listed' | 'near' | 'missing';
  items: IndexedEvidence[];
  nearLabel?: string;
}

const LEVEL = { proven: 3, listed: 2, near: 1, missing: 0 } as const;

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

const DURATION = /(?<![\d.])(\d{1,2}(?:\.\d)?|one|two|three|four|five|six|seven|eight|nine|ten)\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}(?:\.\d)?\s*\+?\s*)?(years?|yrs?|months?)\b/i;

// The fewest years a requirement asks for: 5 for "5+ years", 3 for "3-5 years", 1.5 for "18 months".
export function yearsAsked(requirement: string): number | null {
  const match = DURATION.exec(requirement);
  if (!match) {
    return null;
  }
  const count = NUMBER_WORDS[match[1].toLowerCase()] ?? Number(match[1]);
  return /^m/i.test(match[2]) ? Math.round(count / 1.2) / 10 : count;
}

const NOT_NEEDED = [
  /^\s*(?:there is |there's )?no (?!less\b|fewer\b|more\b|matter\b|nonsense\b)\S/i,
  /\bno [^,]*\b(?:required|needed|necessary)\b/i,
  /^\s*(?:this is )?not an? /i,
  /\b(?:not|isn't|aren't) (?:strictly )?(?:required|needed|necessary|mandatory|essential|a must)\b/i,
  /\b(?:do not|don't|need not|won't) (?:have to|need)\b/i,
];

// The parts of a requirement that ask for something. "Python is not required, but SQL is" asks for SQL only.
function askedParts(requirement: string): string {
  return requirement.replace(/[‘’]/g, '\'').split(/[.;]\s+|,?\s+but\s+(?!also\b)|,\s+(?=no\b|not\b)/i)
    .filter((part) => !NOT_NEEDED.some((pattern) => pattern.test(part))).join('; ');
}

// What a requirement asks for beyond the skill itself. Work with PostgreSQL does not show PostgreSQL at scale, so
// each of these holds a proven skill at partial until a line of my work says the same.
const QUALIFIERS: { label: string; asks: RegExp }[] = [
  { label: 'work at large scale', asks: /\bat scale\b|\b(?:large|high)[- ](?:scale|traffic|volume|throughput)\b|\breal traffic\b|\bmillions of\b/i },
  { label: 'libraries or SDKs for other developers', asks: /\b(?:librar(?:y|ies)|sdks?|npm packages?|open[- ]source)\b.*\b(?:others?|developers|publish\w*|maintain\w*|contribut\w*)\b|\b(?:publish|maintain|contribut)\w*\b.*\b(?:librar(?:y|ies)|sdks?|npm packages?|open[- ]source)\b/i },
  { label: 'APIs that other teams or customers build on', asks: /\bapis?\b.*\b(?:others?|customers|partners|developers)\b.*\b(?:build|rely|depend|use)\b/i },
  { label: 'an API kept stable across releases', asks: /\bacross releases\b|\bbackwards?[- ]compatib\w+|\bapi versioning\b/i },
  { label: 'how many of the years were full-time', asks: /\byears?\b.*\bfull[- ]time\b/i },
  { label: 'leading or mentoring people', asks: /\b(?:led|leading|lead) (?:a |the |an )?(?:\w+ )?(?:teams?|engineers|developers|projects?)\b|\bmentor\w*|\bteam lead\b|\bpeople management\b/i },
];

// A post that names its place asks for it. The person's own place is a skill of theirs, so any other one is not shown.
const NAMES_PLACE = /\b[Ll]ocation:\s*(?![Rr]emote|[Aa]nywhere|[Ww]orldwide)\w|\b(?:[Bb]ased|[Ll]ocated|[Oo]n-?site) in\s+[A-Z]/;

const publicFields = ({ id, proof, source, text, url }: IndexedEvidence): Evidence => ({ id, proof, source, text, url });

const listOf = (labels: string[]) => new Intl.ListFormat('en').format(labels);

export interface Matcher {
  matchRequirement: (requirement: string) => RequirementMatch;
  matchRequirements: (requirements: string[]) => MatchReport;
  skillGroups: (requirement: string) => string[][];
}

export function createMatcher({ profile }: Portfolio, evidence: IndexedEvidence[], { byId: skillById, skillsIn }: SkillIndex): Matcher {
  const held = profile.yearsOfExperience;
  const evidenceWords = new Map(evidence.map((item) => [item.id, wordsOf(item.text)]));

  // A skill with everything that proves it, at any depth: relational databases, PostgreSQL, pgvector.
  function provers(id: string, seen = new Set<string>()): Set<string> {
    if (!seen.has(id)) {
      seen.add(id);
      skillById.get(id)?.provenBy?.forEach((narrower) => provers(narrower, seen));
    }
    return seen;
  }

  const proving = (id: string): IndexedEvidence[] => {
    const accepted = provers(id);
    return evidence.filter((item) => [...item.skills].some((skill) => accepted.has(skill)));
  };

  function findSkill(id: string): SkillFinding {
    const skill = skillById.get(id)!;
    const items = proving(id);
    if (items.some((item) => item.proof !== 'listed')) {
      return { label: skill.label, level: 'proven', items: items.filter((item) => item.proof !== 'listed') };
    }
    if (items.length > 0) {
      return { label: skill.label, level: 'listed', items };
    }
    for (const near of skill.near ?? []) {
      const relatives = proving(near).filter((item) => item.proof !== 'listed');
      if (relatives.length > 0) {
        return { label: skill.label, level: 'near', items: relatives, nearLabel: skillById.get(near)!.label };
      }
    }
    return { label: skill.label, level: 'missing', items: [] };
  }

  // Splits a requirement into groups of skills, where one skill of a group is enough. "TypeScript and React or Vue"
  // asks for TypeScript, and for either of the other two. A list of examples, in brackets or after "such as", is one
  // group too, and so are tools of one kind with a slash between them.
  function skillGroups(requirement: string): string[][] {
    const groups: string[][] = [];
    const rest = requirement
      .replace(/\(([^)]*)\)/g, (_, inner: string) => {
        groups.push(skillsIn(inner));
        return ' ';
      })
      .replace(/\b(?:such as|for example|e\.g\.|like|including|one of (?:these|the following)|any of (?:these|the following))\b(.*)$/i, (_, examples: string) => {
        groups.push(skillsIn(examples));
        return ' ';
      });
    const apart = rest.replace(/[\w.+#-]+(?:\s?\/\s?[\w.+#-]+)+/g, (run) => {
      const skills = skillsIn(run);
      if (!areAlternatives(skills)) {
        return run;
      }
      groups.push(skills);
      return ' ';
    });
    for (const clause of apart.split(/\band\b|[;&]/i)) {
      const skills = skillsIn(clause);
      if (/\bor\b/i.test(clause)) {
        groups.push(skills);
      } else {
        skills.forEach((skill) => groups.push([skill]));
      }
    }
    const seen = new Set<string>();
    return groups.filter((group) => {
      const key = [...group].sort().join();
      return group.length > 0 && !seen.has(key) && seen.add(key);
    });
  }

  const unshownQualifiers = (requirement: string) => [
    ...QUALIFIERS.filter(({ asks }) => asks.test(requirement) && !evidence.some(({ proof, text }) => proof === 'work' && asks.test(text)))
      .map(({ label }) => label),
    ...(NAMES_PLACE.test(requirement) && !skillsIn(requirement).includes('location') ? ['the location the post names'] : []),
  ];


  // The best lines for the visitor to read: what I did before what I used, the lines that cover most of the
  // requirement first, and one line per source while there are others.
  function pick(items: IndexedEvidence[], requirement: string): Evidence[] {
    const asked = new Set(skillsIn(requirement).flatMap((id) => [...provers(id)]));
    const words = wordsOf(requirement);
    const score = (item: IndexedEvidence) => PROOF_WEIGHT[item.proof] * 2
      + [...item.skills].filter((skill) => asked.has(skill)).length * 2
      + [...evidenceWords.get(item.id)!].filter((word) => words.has(word)).length;
    const ranked = [...new Set(items)].sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id));
    const sources = new Set<string>();
    const first = ranked.filter((item) => !sources.has(item.source) && sources.add(item.source));
    return [...first, ...ranked.filter((item) => !first.includes(item))].slice(0, MAX_EVIDENCE).map(publicFields);
  }

  function matchWording(requirement: string): RequirementMatch {
    const words = wordsOf(requirement);
    const close = evidence.filter((item) => {
      const shared = [...words].filter((word) => evidenceWords.get(item.id)!.has(word)).length;
      return item.proof === 'work' && shared >= MIN_SHARED_WORDS && shared / words.size >= WORDING_SHARE;
    });
    return close.length > 0
      ? { requirement, verdict: 'partial', reason: 'Similar work is described, so check that it fits.', evidence: pick(close, requirement) }
      : { requirement, verdict: 'none', reason: 'This check found nothing about it on the portfolio. Ask in an interview.', evidence: [] };
  }

  // What the profile says about its years, beside the years a post asks for.
  const yearsReason = (asked: number) => (held === null
    ? `${asked} years asked for, and the profile does not state its years.`
    : `${held} years of experience in total, and ${asked} asked for.`);

  function matchYears(requirement: string, asked: number): RequirementMatch {
    const unshown = unshownQualifiers(requirement);
    const reason = `${yearsReason(asked)}${unshown.length > 0 ? ` Not shown on the portfolio: ${listOf(unshown)}.` : ''}`;
    if (held === null) {
      return { requirement, verdict: 'none', reason, evidence: [] };
    }
    const enough = held >= asked && unshown.length === 0;
    return {
      requirement, verdict: enough ? 'strong' : held * 2 >= asked ? 'partial' : 'none', reason,
      evidence: [{
        id: 'profile/summary', proof: 'fact', source: 'Profile', text: profile.summary,
        url: profile.links.portfolio ?? profile.links.linkedin ?? profile.links.github,
      }],
    };
  }

  function matchRequirement(requirement: string): RequirementMatch {
    const text = askedParts(requirement);
    const groups = skillGroups(text);
    const asked = yearsAsked(text);
    if (groups.length === 0) {
      if (skillsIn(requirement).length > 0) {
        return { requirement, verdict: 'none', reason: 'The post says this is not needed, so it was not checked.', evidence: [] };
      }
      // Months with no skill beside them are often a contract or a trial period.
      return asked === null || (/\bmonths?\b/i.test(text) && !/\bexperience\b/i.test(text))
        ? matchWording(requirement) : matchYears(requirement, asked);
    }

    // The best skill of each group stands for the group.
    const findings = groups.map((group) => {
      const best = group.map(findSkill).reduce((top, next) => (LEVEL[next.level] > LEVEL[top.level] ? next : top));
      const either = new Intl.ListFormat('en', { type: 'disjunction' });
      return best.level === 'missing' ? { ...best, label: either.format(group.map((id) => skillById.get(id)!.label)) } : best;
    });
    const at = (level: SkillFinding['level']) => findings.filter((finding) => finding.level === level);
    const proven = at('proven');
    const listed = at('listed');
    const near = at('near');
    const missing = at('missing');
    const short = asked !== null && (held === null || asked > held);
    const unshown = unshownQualifiers(text);
    const facts = proven.filter(({ items }) => items.every(({ proof }) => proof === 'fact'));
    const shown = proven.filter((finding) => !facts.includes(finding));

    const reasons = [
      shown.length > 0 && `Shown in real work: ${listOf(shown.map((finding) => finding.label))}.`,
      facts.length > 0 && `Stated on the portfolio: ${listOf(facts.map((finding) => finding.label))}.`,
      listed.length > 0 && `Listed as a skill, with no project shown: ${listOf(listed.map((finding) => finding.label))}.`,
      ...near.map((finding) => `No ${finding.label} shown. The closest is ${finding.nearLabel}.`),
      missing.length > 0 && `Not on the portfolio: ${listOf(missing.map((finding) => finding.label))}.`,
      unshown.length > 0 && `Not shown on the portfolio: ${listOf(unshown)}.`,
      short && yearsReason(asked),
    ].filter((reason) => typeof reason === 'string');

    const verdict: Verdict = missing.length === findings.length
      ? 'none'
      : proven.length === findings.length && !short && unshown.length === 0 ? 'strong' : 'partial';
    return {
      requirement, verdict, reason: reasons.join(' '),
      evidence: pick(findings.flatMap((finding) => finding.items), requirement),
    };
  }

  function matchRequirements(requirements: string[]): MatchReport {
    const matches = requirements.map(matchRequirement);
    const count = (verdict: Verdict) => matches.filter((match) => match.verdict === verdict).length;
    return {
      summary: { strong: count('strong'), partial: count('partial'), none: count('none'), total: matches.length },
      matches,
    };
  }

  return { matchRequirement, matchRequirements, skillGroups };
}
