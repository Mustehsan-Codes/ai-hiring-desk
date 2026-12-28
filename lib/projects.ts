// Project search for the desk's tools: by the skills a query names, then by its words.

import type { Portfolio, Project } from './types.ts';

const words = (text: string) => text.toLowerCase().match(/[a-z0-9.+#]{2,}/g) ?? [];

// A supporting project is searched by its summary and my own work on it, not by the stack others built it on.
const searchable = (project: Project) => [project.title, project.tagline, project.summary, ...project.work,
  ...(project.contribution === 'main' ? [...project.stack, ...project.features, project.architecture] : [])].join(' \n ');

export function createProjectSearch({ projects }: Portfolio, skillsIn: (text: string) => string[]) {
  const index = projects.map((project) => {
    const text = searchable(project);
    return { project, skills: new Set(skillsIn(text)), words: new Set(words(text)) };
  });
  return (query = '', limit = 6) => {
    const skills = skillsIn(query);
    const terms = words(query);
    return index
      .map((entry) => ({
        project: entry.project,
        score: skills.filter((skill) => entry.skills.has(skill)).length * 3
          + terms.filter((term) => entry.words.has(term)).length,
      }))
      .filter(({ score }) => score > 0 || terms.length === 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ project: { id, title, summary, contribution, stack, url } }) => ({ id, title, summary, contribution, stack, url }));
  };
}
