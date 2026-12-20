import { GraduationCap } from 'lucide-react';
import { experience } from '../../data/portfolioData';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';

/*
 * Work as a timeline: the current role highlighted and open, earlier roles compact, each
 * led by one concrete result (`impact`). Education sits in a small strip underneath so
 * the work reads first.
 */

const WORK = experience.filter((e) => e.type === 'work');
const EDUCATION = experience.filter((e) => e.type === 'education');
const isCurrent = (item) => item.period.includes('Present') && item === WORK[0];

const Role = ({ item }) => {
  const current = isCurrent(item);
  return (
    <Reveal as="li" className="relative pl-7 md:pl-10">
      <span
        aria-hidden
        className={`absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full ring-4 ring-background ${
          current ? 'bg-signal shadow-[0_0_12px_hsl(var(--signal))]' : 'bg-border'
        }`}
      />
      <p className="eyebrow mb-2 md:absolute md:-left-[11.5rem] md:top-1.5 md:w-40 md:text-right md:mb-0">
        {item.period}
      </p>

      <div className={current ? 'surface p-6 md:p-7 ring-1 ring-signal/30' : 'py-1'}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className={`font-medium tracking-tight text-foreground ${current ? 'text-xl' : 'text-lg'}`}>{item.title}</h3>
          {current && (
            <span className="rounded-full bg-signal/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
              Now
            </span>
          )}
        </div>
        <p className="mt-0.5 text-sm">
          <span className="text-primary font-medium">{item.company}</span>
          <span className="text-muted-foreground"> · {item.location}</span>
        </p>
        {item.impact && (
          <p className={`mt-3 text-foreground/85 ${current ? 'text-[16px]' : 'text-[15px]'} font-light`}>{item.impact}</p>
        )}
        {current && (
          <ul className="mt-3 space-y-2">
            {item.description.map((d) => (
              <li key={d} className="flex gap-3 text-sm text-muted-foreground leading-relaxed">
                <span aria-hidden className="mt-2 h-1 w-1 rounded-full bg-muted-foreground/60 flex-shrink-0" />
                {d}
              </li>
            ))}
          </ul>
        )}
        {!current && item.description[0] && (
          <p className="mt-1 text-sm font-light leading-relaxed text-muted-foreground">{item.description[0]}</p>
        )}
      </div>
    </Reveal>
  );
};

const Experience = () => (
  <section id="experience" className="section-container">
    <SectionHeading title="Experience" meta={`${WORK.length} roles`} />

    <ol className="relative border-l ml-1.5 md:ml-[11.5rem] space-y-8">
      {WORK.map((item) => <Role key={item.id} item={item} />)}
    </ol>

    <Reveal className="mt-12 md:ml-[11.5rem]">
      <p className="eyebrow mb-3 flex items-center gap-2"><GraduationCap size={14} /> Education</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {EDUCATION.map((e) => (
          <li key={e.id} className="surface p-4 md:p-5">
            <p className="font-medium text-foreground">{e.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{e.company}</p>
            <p className="eyebrow mt-2">{e.period}</p>
          </li>
        ))}
      </ul>
    </Reveal>
  </section>
);

export default Experience;
