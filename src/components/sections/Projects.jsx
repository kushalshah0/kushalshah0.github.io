import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { projects } from '../../data/portfolioData';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';
import { useTilt } from '../../hooks/useTilt';

/*
 * Three spotlight projects as a bento (the first one large), each with the problem it
 * solves and what I built. Everything else is a compact list with category chips.
 */

const SPOTLIGHT = projects.filter((p) => p.spotlight);
const REST = projects.filter((p) => !p.spotlight);

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'systems', label: 'Systems' },
].map((c) => ({ ...c, count: c.id === 'all' ? REST.length : REST.filter((p) => p.category === c.id).length }))
  .filter((c) => c.count > 0);

const split = (title) => title.split(' – ');

const Links = ({ project, className = '' }) => (
  <div className={`flex items-center gap-4 text-sm font-medium ${className}`}>
    {project.liveUrl && (
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-primary hover:underline underline-offset-4"
      >
        Live <ArrowUpRight size={15} />
      </a>
    )}
    {project.githubUrl && (
      <a
        href={project.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
      >
        <Github size={15} /> Code
      </a>
    )}
  </div>
);

const Tags = ({ tags }) => (
  <ul className="flex flex-wrap gap-1.5">
    {tags.map((tag) => (
      <li key={tag} className="px-2.5 py-0.5 rounded-full bg-foreground/[0.05] ring-1 ring-inset ring-foreground/10 font-mono text-[11px] text-muted-foreground">
        {tag}
      </li>
    ))}
  </ul>
);

const Spotlight = ({ project, big }) => {
  const tiltRef = useTilt(big ? 3 : 4);
  const [name, subtitle] = split(project.title);
  return (
    <div ref={tiltRef} className="tilt-host h-full">
      <article className="tilt tilt-glare surface group h-full flex flex-col overflow-hidden">
        <div className={`relative m-2 mb-0 overflow-hidden rounded-[0.9rem] bg-foreground/[0.04] ring-1 ring-inset ring-foreground/10 ${big ? 'aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[300px] lg:max-h-[600px]' : 'aspect-[16/8]'}`}>
          <img
            src={project.image}
            alt={`Screenshot of ${name}`}
            loading="lazy"
            decoding="async"
            width={800}
            height={500}
            className={`h-full w-full object-cover ${big ? 'object-left-top' : 'object-top'} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
          />
        </div>
        <div className={`flex flex-col ${big ? 'p-6 md:p-7' : 'flex-1 p-5'}`}>
          <div className="flex items-baseline gap-3">
            <h3 className={`font-medium tracking-tight text-foreground ${big ? 'text-2xl' : 'text-lg'}`}>{name}</h3>
            {subtitle && <p className="eyebrow truncate">{subtitle}</p>}
          </div>
          <dl className={`mt-3 space-y-2 font-light leading-relaxed ${big ? 'text-[15px]' : 'text-sm'}`}>
            <div>
              <dt className="eyebrow inline mr-2">Problem</dt>
              <dd className="inline text-muted-foreground">{project.spotlight.problem}</dd>
            </div>
            <div>
              <dt className="eyebrow inline mr-2">Built</dt>
              <dd className="inline text-foreground/85">{project.spotlight.built}</dd>
            </div>
          </dl>
          <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
            <Tags tags={project.tags} />
            <Links project={project} />
          </div>
        </div>
      </article>
    </div>
  );
};

const Row = ({ project }) => {
  const [name, subtitle] = split(project.title);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_9rem] md:items-center"
    >
      <div className="min-w-0">
        <p className="text-[16px] font-medium text-foreground">{name}</p>
        {subtitle && <p className="eyebrow mt-0.5 truncate">{subtitle}</p>}
      </div>
      <p className="text-sm font-light leading-relaxed text-muted-foreground line-clamp-2">{project.description}</p>
      <Links project={project} className="md:justify-end" />
    </motion.li>
  );
};

const Projects = () => {
  const [cat, setCat] = useState('all');
  const shown = cat === 'all' ? REST : REST.filter((p) => p.category === cat);

  return (
    <section id="projects" className="section-container">
      <SectionHeading title="Projects" meta={`${projects.length} built`}>
        Tools I&apos;ve built, from Telegram-backed cloud storage to a LaTeX editor.
      </SectionHeading>

      <div className="grid gap-5 md:gap-6 lg:grid-cols-3 lg:grid-rows-2">
        {SPOTLIGHT.map((p, i) => (
          <Reveal key={p.id} delay={i * 80} className={i === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}>
            <Spotlight project={p} big={i === 0} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12 md:mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-xl font-light tracking-tight text-foreground">More projects</h3>
          <div className="glass-pill inline-flex p-1" role="group" aria-label="Filter projects by category">
            {CATEGORIES.map((c) => {
              const on = cat === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id)}
                  aria-pressed={on}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${on ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {on && (
                    <motion.span
                      layoutId="projects-pill"
                      className="absolute inset-0 rounded-full bg-foreground/[0.1] shadow-[inset_0_1px_0_hsl(var(--glass-inner))]"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative">
                    {c.label} <span className="font-mono text-[10px] opacity-60">{c.count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <ul className="mt-4 divide-y divide-foreground/10 border-y border-foreground/10">
          {shown.map((p) => <Row key={p.id} project={p} />)}
        </ul>
      </Reveal>
    </section>
  );
};

export default Projects;
