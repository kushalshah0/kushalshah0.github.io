import { experience, projects } from './portfolioData';

/*
 * Where each skill shows up, derived from the projects and experience data (nothing
 * hand-written to drift out of date). Skill names in `skills` don't always match project
 * tags ("React Js" vs "React"), so each skill lists the spellings it goes by.
 */
const ALIASES = {
  'React Js': ['React', 'React Native'],
  'Next Js': ['Next.js'],
  'Node Js': ['Node.js'],
  'Express Js': ['Express.js', 'Express'],
  'Tailwind CSS': ['Tailwind CSS'],
  TypeScript: ['TypeScript'],
  JavaScript: ['JavaScript'],
  MongoDB: ['MongoDB'],
  Firebase: ['Firebase'],
  MySQL: ['MySQL'],
  Python: ['Python'],
};

const shortTitle = (t) => t.split(/\s[–-]\s/)[0];

const mentions = (text, words) =>
  words.some((w) => new RegExp(`\\b${w.replace(/[.+]/g, '\\$&')}\\b`, 'i').test(text));

/** { projects: string[], work: string[] } for a skill name from `skills`. */
export const usageFor = (skill) => {
  const words = ALIASES[skill] ?? [skill];
  // Tooling isn't in the tags, but the links say it: repos on GitHub, deploys on Vercel.
  const viaLinks = {
    GitHub: (p) => Boolean(p.githubUrl),
    Vercel: (p) => Boolean(p.liveUrl?.includes('vercel.app')),
  }[skill];
  const inProjects = projects
    .filter(
      (p) =>
        viaLinks?.(p) || p.tags.some((t) => words.some((w) => w.toLowerCase() === t.toLowerCase())),
    )
    .map((p) => shortTitle(p.title));
  const atWork = [
    ...new Set(
      experience
        .filter((e) => e.type === 'work' && e.description.some((d) => mentions(d, words)))
        .map((e) => e.company),
    ),
  ];
  return { projects: inProjects, work: atWork };
};
