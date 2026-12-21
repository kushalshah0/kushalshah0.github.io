import { useState } from 'react';
import { skills } from '../../data/portfolioData';
import { usageFor } from '../../data/skillUsage';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';
import SkillSphere from '../skills/SkillSphere';
import SkillDeck from '../skills/SkillDeck';

// Grouped by what I build with them; each becomes one card.
const GROUPS = [
  {
    key: 'web', title: 'Web UI', items: skills.web, dot: 'bg-primary',
    blurb: 'Interfaces in React and Next.js, typed with TypeScript and styled with Tailwind.',
  },
  {
    key: 'api', title: 'APIs & data', items: skills.api, dot: 'bg-emerald-400',
    blurb: 'REST APIs in Node and Express, with data in MongoDB, MySQL or Firebase.',
  },
  {
    key: 'mobile', title: 'Mobile', items: skills.mobile, dot: 'bg-violet-400',
    blurb: 'Native Android with Kotlin, Java and XML layouts; cross-platform with Flutter.',
  },
  {
    key: 'ship', title: 'Ship', items: skills.ship, dot: 'bg-amber-400',
    blurb: 'Git and GitHub for every change, Docker, deploys on Vercel and Netlify, Postman for APIs, Figma for designs.',
  },
];

const ITEMS = GROUPS.flatMap((g) => g.items.map((name) => ({ name, group: g.key })));

// Per skill: where it shipped. Per group: how many distinct projects use any of its skills.
const CARDS = GROUPS.map((g) => {
  const skillsIn = g.items.map((name) => ({ name, ...usageFor(name) }));
  const projects = new Set(skillsIn.flatMap((sk) => sk.projects));
  return { ...g, skills: skillsIn, projectCount: projects.size, atWork: skillsIn.some((sk) => sk.work.length) };
});

// The globe is decorative (aria-hidden); the deck is the readable list of every skill.
// Pointing at a card, or opening it, turns the globe to that group.
const Skills = () => {
  const [active, setActive] = useState(null);

  return (
    <section id="skills" className="section-container">
      <SectionHeading title="Skills" meta={`${ITEMS.length} tools`}>
        Grouped by what I build with them. Open a card to see where each one shipped.
      </SectionHeading>

      <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-x-20 items-center">
        <div className="relative hidden md:block max-w-[480px] w-full mx-auto">
          <Reveal>
            <SkillSphere items={ITEMS} highlight={active} />
          </Reveal>
        </div>

        <Reveal delay={120}>
          <SkillDeck cards={CARDS} onFocusGroup={setActive} />
        </Reveal>
      </div>
    </section>
  );
};

export default Skills;
