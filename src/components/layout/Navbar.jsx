import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Linkedin, Mail, Menu, X, Moon, Sun } from 'lucide-react';
import { navLinks, socialLinks, personalInfo } from '../../data/portfolioData';
import { useTheme } from '../../context/ThemeContext';

const SOCIALS = [
  { icon: Github, href: socialLinks.github, label: 'GitHub' },
  { icon: Linkedin, href: socialLinks.linkedin, label: 'LinkedIn' },
  { icon: Mail, href: socialLinks.email, label: 'Email' },
];

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    // Only reads scrollY (no layout); React skips the render when the boolean is unchanged.
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // A section is active while it crosses the middle band of the viewport.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    navLinks.forEach(({ href }) => {
      const el = document.getElementById(href.slice(1));
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <>
      <nav data-intro-fade className="fixed top-0 inset-x-0 z-50 px-4 pt-4">
        <div
          className={`glass-pill max-w-4xl mx-auto flex items-center justify-between gap-4 pl-5 sm:pl-6 pr-2 py-2 transition-[box-shadow,transform] duration-300 ${
            isScrolled ? '' : 'md:scale-[1.01]'
          }`}
        >
          <a href="#home" className="wordmark whitespace-nowrap">
            {personalInfo.name}
          </a>

          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(({ name, href }) => {
              const isActive = active === href.slice(1);
              return (
                <a
                  key={name}
                  href={href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative px-3.5 py-1.5 rounded-full text-[13px] transition-colors ${
                    isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-foreground/[0.09] shadow-[inset_0_1px_0_hsl(var(--glass-inner))]"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  {name}
                </a>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-0.5 pl-2 border-l border-foreground/10">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/[0.08] transition-colors"
            >
              <ThemeIcon size={18} />
            </button>
            {SOCIALS.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="hidden lg:inline-flex p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/[0.08] transition-colors"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>

          <button
            className="md:hidden p-2 text-foreground"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((o) => !o)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-2xl backdrop-saturate-150 md:hidden flex flex-col pt-28 px-6 pb-8"
          >
            <div className="flex flex-col gap-5">
              {navLinks.map(({ name, href }, i) => (
                <motion.a
                  key={name}
                  href={href}
                  onClick={() => setIsMenuOpen(false)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className={`text-4xl font-display font-light tracking-tight ${
                    active === href.slice(1) ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  {name}
                </motion.a>
              ))}
            </div>

            <div className="mt-auto flex items-center justify-between border-t pt-6">
              <div className="flex gap-2">
                {SOCIALS.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="glass-pill p-3 text-muted-foreground hover:text-foreground"
                  >
                    <Icon size={20} />
                  </a>
                ))}
              </div>
              <button
                onClick={toggleTheme}
                className="glass-pill flex items-center gap-2 px-4 py-2.5 text-sm"
              >
                <ThemeIcon size={18} /> {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
