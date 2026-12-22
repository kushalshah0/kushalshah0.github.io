import { ArrowRight, Download } from 'lucide-react';
import { personalInfo, experience } from '../../data/portfolioData';
import Desktop3D from '../terminal/Desktop3D';
import Reveal from '../ui/Reveal';

const Hero = () => {
  const current = experience.find((e) => e.type === 'work');

  return (
    <section id="home" className="relative overflow-hidden min-h-[100svh] flex items-center pt-28 md:pt-24 pb-16 md:pb-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 w-full grid lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-x-10 lg:gap-y-9 items-center">

        {/* Phones: the desktop scene first, then the text, then the buttons. lg: text and buttons left, scene right. */}
        <Reveal className="lg:self-end">
          {current && (
            <p className="eyebrow flex items-center gap-2 mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_10px_hsl(var(--signal))]" />
              {current.title}<span className="max-sm:hidden"> · {personalInfo.location.split(',')[0]}</span>
            </p>
          )}

          <h1 className="text-[1.9rem] sm:text-[2.5rem] lg:text-[2.6rem] xl:text-[2.7rem] font-light tracking-[-0.02em] leading-[1.15] text-foreground">
            I build web apps,
            <br className="hidden sm:block" />{' '}
            <span className="text-foreground/60">UI to API to database.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg font-light text-muted-foreground leading-relaxed max-w-md">
            {personalInfo.name}, a {personalInfo.role.toLowerCase()} in {personalInfo.location.split(',')[0]}. Production apps
            by day; after hours I ship my own tools: a Telegram cloud drive, a password manager, a LaTeX editor.
          </p>

        </Reveal>

        <Reveal delay={150} className="intro-keep max-lg:order-first max-lg:mb-11 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <Desktop3D />
        </Reveal>

        <Reveal delay={200} className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <div className="flex flex-wrap gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center justify-center gap-2 px-6 max-sm:flex-1 max-sm:px-4 py-3 rounded-full bg-foreground text-background text-sm font-medium hover:-translate-y-0.5 transition-transform shadow-[0_10px_30px_-12px_hsl(var(--foreground)/0.5)]"
            >
              View projects <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
            <a
              href="/kushalshah-cv.pdf"
              download="Kushal_Shah_CV.pdf"
              className="glass-pill inline-flex items-center justify-center gap-2 px-6 max-sm:flex-1 max-sm:px-4 py-3 text-sm font-medium text-foreground hover:-translate-y-0.5"
            >
              <Download size={16} /> Download CV
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Hero;
