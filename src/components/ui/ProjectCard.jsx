import { useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { useTilt } from '../../hooks/useTilt';

const ProjectCard = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const tiltRef = useTilt(4);
  const [name, subtitle] = project.title.split(' – ');

  return (
    <div ref={tiltRef} className="tilt-host h-full">
      <article className="tilt tilt-glare surface h-full flex flex-col overflow-hidden group">
        <div className="relative aspect-[16/10] m-2 mb-0 rounded-[0.9rem] bg-foreground/[0.04] ring-1 ring-inset ring-foreground/10 overflow-hidden">
          {project.image && !imgFailed ? (
            <img
              src={project.image}
              alt={`Screenshot of ${name}`}
              loading="lazy"
              decoding="async"
              width={800}
              height={500}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full grid place-items-center font-display text-5xl font-light text-muted-foreground/40">
              {name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
            </div>
          )}
        </div>

        <div className="p-6 flex flex-col flex-1">
          <h3 className="text-xl font-medium tracking-tight text-foreground">{name}</h3>
          {subtitle && <p className="eyebrow mt-1">{subtitle}</p>}
          <p className="mt-3 text-sm font-light text-muted-foreground leading-relaxed line-clamp-3">{project.description}</p>

          <ul className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <li key={tag} className="px-2.5 py-0.5 rounded-full bg-foreground/[0.05] ring-1 ring-inset ring-foreground/10 font-mono text-[11px] text-muted-foreground">
                {tag}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-5 flex items-center gap-4 text-sm font-medium">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline underline-offset-4"
              >
                Open live site <ArrowUpRight size={16} />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github size={16} /> Source
              </a>
            )}
          </div>
        </div>
      </article>
    </div>
  );
};

export default ProjectCard;
