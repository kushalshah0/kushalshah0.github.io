import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { personalInfo, socialLinks } from '../../data/portfolioData';

// One row: copyright, a short note, the social links and back to top.
const Footer = () => {
  const links = [
    { icon: Github, href: socialLinks.github, label: 'GitHub' },
    { icon: Linkedin, href: socialLinks.linkedin, label: 'LinkedIn' },
    { icon: Mail, href: socialLinks.email, label: 'Email' },
  ];

  return (
    <footer className="relative z-10 border-t border-foreground/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} {personalInfo.name}
          <span className="hidden sm:inline"> · Built with React and a lot of coffee</span>
        </p>
        <div className="flex items-center gap-1">
          {links.map(({ icon: Icon, href, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-foreground/[0.06] hover:text-foreground"
            >
              <Icon size={17} />
            </a>
          ))}
          <span className="mx-1 h-5 w-px bg-foreground/15" />
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <ArrowUp size={15} /> Top
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
