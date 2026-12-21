import { useState, useEffect, useRef } from 'react';
import { Mail, MapPin, Send, CheckCircle, AlertCircle, Copy, Check, Github, Linkedin, Clock, Globe2, MessageSquare } from 'lucide-react';
import { personalInfo, socialLinks } from '../../data/portfolioData';
import Reveal from '../ui/Reveal';
import Presenter from '../presenter/Presenter';
import PlaneFlight from '../contact/PlaneFlight';
import idle from '../../assets/presenter/skills-idle.webm';
import poster from '../../assets/presenter/skills-poster.webp';

const SOCIALS = [
  { href: socialLinks.github, label: 'GitHub', Icon: Github },
  { href: socialLinks.linkedin, label: 'LinkedIn', Icon: Linkedin },
];

const FIELDS = [
  { name: 'name', label: 'Name', placeholder: 'Jane Doe', autoComplete: 'name' },
  { name: 'email', label: 'Email', placeholder: 'jane@company.com', autoComplete: 'email', type: 'email' },
  { name: 'message', label: 'Message', placeholder: 'What are you working on?', rows: 5 },
];

const fieldClass =
  'w-full rounded-xl border border-foreground/10 bg-background/50 px-4 py-3 text-foreground shadow-[inset_0_1px_2px_hsl(var(--shadow)/0.35)] outline-none transition-[border-color,box-shadow,background-color] placeholder:text-muted-foreground/60 focus:border-primary/60 focus:bg-background/70 focus:ring-4 focus:ring-primary/15';

// My local time, ticking each minute, so visitors know when a reply is likely.
const useLocalTime = () => {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kathmandu' }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 30000);
    return () => clearInterval(id);
  }, []);
  return time;
};

const Fact = ({ Icon, label, value }) => (
  <div className="min-w-0">
    <dt className="eyebrow flex items-center gap-1.5"><Icon size={12} />{label}</dt>
    <dd className="mt-1 truncate text-sm font-medium text-foreground">{value}</dd>
  </div>
);

const Field = ({ name, label, rows, type = 'text', value, onChange, ...rest }) => {
  const id = `contact-${name}`;
  const props = { id, name, value, onChange, required: true, className: fieldClass, ...rest };
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      {rows ? <textarea rows={rows} {...props} className={`${fieldClass} resize-none`} /> : <input type={type} {...props} />}
    </div>
  );
};

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [flight, setFlight] = useState(null); // icon rect while the plane is in the air
  const planeRef = useRef(null);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  const handleChange = (e) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
    if (!status.message) return;
    const timer = setTimeout(() => setStatus({ type: '', message: '' }), 5000);
    return () => clearTimeout(timer);
  }, [status.message]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: 'b7fa0521-9482-47d9-a429-1daa7e6ccaec',
          ...formData,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const icon = planeRef.current;
        if (icon && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setFlight(icon.getBoundingClientRect());
        }
        setStatus({ type: 'success', message: "Sent. I'll get back to you within a day." });
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus({ type: 'error', message: data.message || 'Failed to send message.' });
      }
    } catch {
      setStatus({ type: 'error', message: 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const time = useLocalTime();
  const sent = status.type === 'success';

  return (
    <section id="contact" className="section-container">
      <Reveal className="surface overflow-hidden p-4 sm:p-10 xl:p-12">
        {/* Colour for the glass to bend: two slow blobs inside the panel. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-primary/20 blur-3xl dark:bg-primary/25" />
          <span className="absolute -right-16 -top-20 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl dark:bg-indigo-500/20" />
          <span className="absolute bottom-[-30%] left-[38%] h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-500/10" />
        </div>

        <div className="relative grid gap-10 lg:grid-cols-[1fr_250px_1fr] xl:grid-cols-[1fr_300px_1.05fr] lg:gap-4">
          <div className="flex flex-col">
            <span className="glass-pill inline-flex w-fit items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-foreground">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Open to roles &amp; freelance work
            </span>
            <h2 className="mt-6 text-5xl md:text-6xl font-light tracking-[-0.04em] leading-[1.02] text-foreground">
              Let&apos;s build<br />
              <span className="inline-block pb-1 bg-gradient-to-r from-primary to-sky-500 bg-clip-text text-transparent dark:to-sky-300">something.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg font-light leading-relaxed text-muted-foreground">
              Have a project, a role, or a question? Email me or send a message.
            </p>


            <div className="mt-8 mb-10 max-w-md space-y-3">
              <div className="liquid-glass flex items-center gap-3 sm:gap-4 !rounded-2xl p-3 sm:p-4">
                <span className="glass-pill p-2.5 text-primary"><Mail size={18} /></span>
                <a href={`mailto:${personalInfo.email}`} className="group min-w-0">
                  <span className="eyebrow block">Email</span>
                  <span className="block truncate text-[15px] sm:text-base font-medium text-foreground transition-colors group-hover:text-primary">{personalInfo.email}</span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={copied ? 'Email copied' : 'Copy email'}
                  title={copied ? 'Copied' : 'Copy email'}
                  className={`ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${
                    copied ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground'
                  }`}
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                </button>
                <span role="status" aria-live="polite" className="sr-only">{copied ? 'Email copied to clipboard' : ''}</span>
              </div>
              <div className="liquid-glass flex items-center gap-3 sm:gap-4 !rounded-2xl p-3 sm:p-4">
                <span className="glass-pill p-2.5 text-muted-foreground"><MapPin size={18} /></span>
                <span className="min-w-0">
                  <span className="eyebrow block">Location</span>
                  <span className="block whitespace-nowrap text-[15px] sm:text-base font-medium text-foreground">{personalInfo.location}</span>
                </span>
                <span className="ml-auto flex gap-2">
                  {SOCIALS.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="glass-pill grid h-9 w-9 place-items-center text-muted-foreground hover:-translate-y-0.5 hover:text-foreground"
                    >
                      <Icon size={16} />
                    </a>
                  ))}
                </span>
              </div>
            </div>
            <dl className="mt-auto grid max-w-md grid-cols-3 gap-4 border-t border-foreground/[0.08] pt-5 lg:mb-1">
              <Fact Icon={MessageSquare} label="Reply" value="Within a day" />
              <Fact Icon={Clock} label="My time" value={`${time} NPT`} />
              <Fact Icon={Globe2} label="Work" value="Remote" />
            </dl>
          </div>

          {/* Full column width, feet down in the panel's bottom padding, presenting the headline. */}
          <div className="relative hidden lg:block">
            <Presenter
              loop={idle}
              poster={poster}
              width={360}
              height={714}
              className="-bottom-8 xl:-bottom-10 left-0 w-full"
            />
          </div>

          {/* Phones: he stands on the form's top edge, pointing at the line that introduces it. */}
          <div className="relative -mb-10 h-[214px] lg:hidden">
            <p className="absolute left-1 top-9 max-w-[58%] text-lg font-light leading-snug text-foreground">
              Prefer a form? <span className="text-muted-foreground">Write it here.</span>
            </p>
            <Presenter
              screen="mobile"
              loop={idle}
              poster={poster}
              width={360}
              height={714}
              className="bottom-0 right-4 w-[108px]"
            />
          </div>

          <div className="liquid-glass liquid-glass-strong relative p-5 sm:p-8">
            <p className="text-xl font-light tracking-tight text-foreground">Send a message</p>
            <p className="mt-1 text-sm text-muted-foreground">It lands straight in my inbox.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {FIELDS.map((f) => (
                <Field key={f.name} {...f} value={formData[f.name]} onChange={handleChange} />
              ))}

              {status.message && (
                <div role="status" className={`flex items-center gap-2 rounded-xl p-3 text-sm ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                  {status.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                  {status.message}
                </div>
              )}

              <button
                disabled={isSubmitting}
                className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full py-3.5 font-medium shadow-[inset_0_1px_0_hsl(0_0%_100%/0.25),0_10px_30px_-12px_hsl(var(--foreground)/0.5)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 ${
                  sent ? 'bg-emerald-600 text-white' : 'bg-foreground text-background'
                }`}
              >
                {/* Light sweep across the pill on hover. */}
                <span aria-hidden className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-[left] duration-700 ease-out group-hover:left-[120%]" />
                {isSubmitting ? 'Sending…' : sent ? 'Sent' : 'Send message'}
                {sent ? (
                  <Check size={18} />
                ) : (
                  <span ref={planeRef} className={`inline-flex ${flight ? 'opacity-0' : ''} ${isSubmitting ? 'animate-pulse' : ''}`}>
                    <Send size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      </Reveal>
      {flight && <PlaneFlight from={flight} onDone={() => setFlight(null)} />}
    </section>
  );
};

export default Contact;
