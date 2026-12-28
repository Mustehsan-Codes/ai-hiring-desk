// Turns the portfolio into single pieces of evidence, each with an id, a source and what it proves. The matcher reads
// nothing else, so every verdict can be traced to a line the visitor can check on the portfolio.

import { portfolio } from '../data/portfolio.ts';
import { skillsIn } from './skills.ts';
import type { Evidence, Portfolio } from './types.ts';

export interface IndexedEvidence extends Evidence {
  skills: Set<string>;
}

export function buildEvidence(data: Portfolio): IndexedEvidence[] {
  const { profile } = data;
  const items: Evidence[] = [];

  for (const project of data.projects) {
    const add = (part: string, proof: Evidence['proof'], text: string) => items.push({
      id: `project/${project.id}/${part}`, proof, source: project.title, text, url: project.url,
    });
    project.work.forEach((text, index) => add(`work-${index + 1}`, 'work', text));
    // The summary and the stack of a project others built describe the team's work, so they prove nothing about me.
    if (project.contribution === 'main') {
      add('challenge', 'work', project.challenge);
      add('summary', 'used', project.summary);
      add('architecture', 'used', project.architecture);
      add('stack', 'used', `Stack: ${project.stack.join(', ')}`);
    }
  }

  for (const role of data.roles) {
    const source = `${role.title}, ${role.company} (${role.period})`;
    const add = (part: string, proof: Evidence['proof'], text: string) => items.push({
      id: `role/${role.id}/${part}`, proof, source, text, url: profile.links.portfolio,
    });
    role.highlights.forEach(({ title, detail }, index) => add(`highlight-${index + 1}`, 'work', `${title}: ${detail}`));
    add('title', 'work', role.title);
    add('tech', 'used', `Tech: ${role.tech.join(', ')}`);
  }

  const { education } = profile;
  items.push({
    id: 'profile/location', proof: 'fact', source: 'Profile', text: `Based in ${profile.location}`, url: profile.links.portfolio,
  }, {
    id: 'profile/education', proof: 'fact', source: education.university,
    text: `${education.degree}, ${education.start} to ${education.end}`, url: profile.links.portfolio,
  });
  for (const certificate of data.certificates) {
    items.push({
      id: `certificate/${certificate.id}`, proof: 'listed', source: 'Certificate',
      text: `${certificate.name}, ${certificate.issuer}`, url: certificate.url,
    });
  }
  // A skill listed in two groups is one piece of evidence.
  const listed = new Map(data.skills.flatMap(({ group, items: skills }) => skills.map((skill) => [skill, group])));
  for (const [skill, group] of listed) {
    items.push({
      id: `skill/${skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, proof: 'listed', source: 'Skills list',
      text: `${skill} (${group})`, url: profile.links.portfolio,
    });
  }

  return items.map((item) => ({
    ...item,
    // A listed skill counts for its own name only: its group, such as "AI and LLMs", would count for all of them.
    skills: new Set(skillsIn(item.source === 'Skills list' ? item.text.replace(/ \([^)]*\)$/, '') : item.text)),
  }));
}

export const evidence = buildEvidence(portfolio);
