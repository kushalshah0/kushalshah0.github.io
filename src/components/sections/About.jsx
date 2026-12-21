import { useEffect, useState } from 'react';
import { about, personalInfo, socialLinks } from '../../data/portfolioData';
import { GitCommitHorizontal } from 'lucide-react';
import { useLatestPush } from '../../hooks/useLatestPush';
import avatar from '../../assets/avatar.webp';
import { useInView } from '../../hooks/useInView';
import { useCountUp } from '../../hooks/useCountUp';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';
import Presenter from '../presenter/Presenter';
import aboutIdle from '../../assets/presenter/about-idle.webm';
import aboutPoster from '../../assets/presenter/about-poster.webp';

/*
 * About as a bento of glass tiles: intro, "now", path, and four counters.
 * Tiles use .glass-3d (no backdrop blur), so a whole grid of them stays cheap to scroll.
 * The 3D me sits on the top edge of the "now" tile (seat ≈ 62% down the clip).
 */
const Tile = ({ className = '', delay = 0, children }) => (
  <Reveal delay={delay} className={`glass-3d p-6 sm:p-7 ${className}`}>
    {children}
  </Reveal>
);

const fmtTime = (tz) =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date());

// Local time in Kathmandu, refreshed every 30s.
const useLocalTime = (tz) => {
  const [time, setTime] = useState(() => fmtTime(tz));
  useEffect(() => {
    const id = setInterval(() => setTime(fmtTime(tz)), 30_000);
    return () => clearInterval(id);
  }, [tz]);
  return time;
};

const Stat = ({ label, value, suffix, start }) => {
  const n = useCountUp(value, start);
  return (
    <>
      <p className="font-display text-4xl md:text-5xl font-light tracking-tight text-foreground tabular-nums">
        {n}
        {suffix}
      </p>
      <p className="eyebrow mt-2">{label}</p>
    </>
  );
};

const About = () => {
  const time = useLocalTime(about.now.timeZone);
  const push = useLatestPush(socialLinks.github.split('/').pop());
  const [statsRef, statsIn] = useInView({ threshold: 0.4 });

  return (
    <section id="about" className="section-container">
      <SectionHeading title="About" meta={personalInfo.location} />

      <div className="grid grid-cols-2 lg:grid-cols-12 gap-4">
        {/* Intro */}
        <Tile className="relative col-span-2 lg:col-span-7 lg:row-span-2">
          {/* Phones: sitting on this card's top edge, upper body beside the About title. */}
          <Presenter
            screen="mobile"
            loop={aboutIdle}
            poster={aboutPoster}
            width={400}
            height={584}
            enter="drop"
            seat={{ top: 62, left: 24, width: 52 }}
            className="top-0 -right-1 w-[148px] -translate-y-[62%] sm:hidden"
          />
          <div className="flex items-center gap-4">
            {/* Real photo, background removed, framed head-to-chest */}
            <div className="shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden ring-1 ring-white/15 bg-gradient-to-br from-primary/25 via-primary/5 to-emerald-400/15">
              <img
                src={avatar}
                alt={personalInfo.name}
                width={378}
                height={447}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-light tracking-tight text-foreground">
                {/* Phones: name on its own line, clear of the character's legs. */}
                {about.greeting.replace(/ (\S+)$/, '\u0000$1').split('\u0000').map((part, i) => (
                  <span key={part}>{i > 0 && <br className="sm:hidden" />}{i > 0 && <span className="max-sm:hidden"> </span>}{part}</span>
                ))}
              </h3>
              <p className="eyebrow mt-1">{personalInfo.role}</p>
            </div>
          </div>
          <div className="mt-6 space-y-4 text-base md:text-[17px] font-light text-muted-foreground leading-relaxed">
            {about.description.map((p) => <p key={p}>{p}</p>)}
          </div>
        </Tile>

        {/* Now: the 3D me sits on this tile's top edge */}
        <Tile
          delay={80}
          className="relative col-span-2 sm:col-span-1 lg:col-span-5 min-h-[190px] flex flex-col justify-between"
        >
          <div className="lg:max-w-[48%]">
            <p className="eyebrow flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Now
            </p>
            <p className="mt-3 text-lg font-light text-foreground leading-snug">{about.now.role}</p>
            <p className="text-sm font-light text-muted-foreground">{about.now.company}</p>
            {push && (
              <a
                href={push.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-start gap-1.5 text-[12.5px] font-light leading-snug text-muted-foreground hover:text-foreground"
              >
                <GitCommitHorizontal size={14} className="mt-[2px] shrink-0 text-primary" />
                <span className="line-clamp-2">
                  Last push to <span className="font-medium text-foreground/85">{push.repo}</span>, {push.when}: “{push.message}”
                </span>
              </a>
            )}
          </div>
          <div className="mt-6 flex items-end justify-between gap-4 text-sm font-light text-muted-foreground">
            <p className="max-w-[60%]">{about.now.study}</p>
            <p className="text-right shrink-0">
              <span className="block font-mono text-foreground tabular-nums">{time}</span>
              <span className="eyebrow">Kathmandu · UTC+5:45</span>
            </p>
          </div>

          <Presenter
            loop={aboutIdle}
            poster={aboutPoster}
            width={400}
            height={584}
            enter="drop"
            seat={{ top: 62, left: 24, width: 52 }}
            className="top-0 -translate-y-[62%] right-2 xl:right-4 lg:w-[210px] xl:w-[240px] 2xl:w-[270px] 2xl:-translate-y-[56%]"
          />
        </Tile>

        {/* Path */}
        <Tile delay={160} className="col-span-2 sm:col-span-1 lg:col-span-5">
          <p className="eyebrow">Path</p>
          <ol className="relative mt-5 grid grid-cols-4">
            <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[27px] h-px bg-foreground/15" />
            {about.path.map((step, i) => {
              const last = i === about.path.length - 1;
              return (
                <li key={step.label} className="flex flex-col items-center text-center">
                  <span className={`font-mono text-xs ${last ? 'text-primary' : 'text-muted-foreground'}`}>
                    {step.year}
                  </span>
                  <span
                    className={`relative mt-2 h-2.5 w-2.5 rounded-full ring-4 ring-background ${
                      last ? 'bg-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.25)]' : 'bg-foreground/30'
                    }`}
                  />
                  <span className={`mt-3 text-xs leading-tight ${last ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </Tile>

        {/* Counters */}
        <div ref={statsRef} className="col-span-2 lg:col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {about.stats.map((s, i) => (
            <Tile key={s.label} delay={200 + i * 60}>
              <Stat {...s} start={statsIn} />
            </Tile>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
