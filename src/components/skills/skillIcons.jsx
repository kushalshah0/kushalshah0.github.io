// Devicon slugs for each skill name in portfolioData.skills.
const ICON_SLUGS = {
  'React Js': 'react', 'Next Js': 'nextjs', HTML: 'html5', CSS: 'css3', JavaScript: 'javascript',
  TypeScript: 'typescript', 'Tailwind CSS': 'tailwindcss', Bootstrap: 'bootstrap', 'Material UI': 'materialui',
  Flutter: 'flutter', 'Node Js': 'nodejs', 'Express Js': 'express', Python: 'python', MySQL: 'mysql',
  MongoDB: 'mongodb', Firebase: 'firebase', Git: 'git', GitHub: 'github', Docker: 'docker', Vercel: 'vercel',
  Netlify: 'netlify', Postman: 'postman', Figma: 'figma', 'Android Studio': 'androidstudio', Java: 'java',
  Kotlin: 'kotlin', XML: 'xml',
};

// Black logos that need inverting on the dark theme.
const MONO_ICONS = ['express', 'github', 'nextjs', 'vercel'];

const BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons';

export const SkillIcon = ({ name, size = 16, className = '' }) => {
  const slug = ICON_SLUGS[name];
  if (!slug) return null;
  return (
    <img
      src={`${BASE}/${slug}/${slug}-original.svg`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`${MONO_ICONS.includes(slug) ? 'dark:invert' : ''} ${className}`}
      style={{ width: size, height: size }}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = `${BASE}/${slug}/${slug}-plain.svg`;
      }}
    />
  );
};
