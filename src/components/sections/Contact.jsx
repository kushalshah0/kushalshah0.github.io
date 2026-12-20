import { useState, useEffect } from 'react';
import { Mail, MapPin, Send, CheckCircle, AlertCircle, Copy, Check } from 'lucide-react';
import { personalInfo } from '../../data/portfolioData';
import Reveal from '../ui/Reveal';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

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
    const timer = setTimeout(() => setStatus({ type: '', message: '' }), 3000);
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
        setStatus({ type: 'success', message: 'Message sent successfully!' });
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

    const field =
    'w-full px-4 py-3 rounded-xl bg-background/40 border border-foreground/10 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/60 text-foreground';

  return (
    <section id="contact" className="section-container">
      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-20 items-start">
        <Reveal>
          <p className="eyebrow mb-3">Open to full-time roles and freelance work</p>
          <h2 className="text-5xl md:text-6xl font-light tracking-[-0.04em] leading-[1.02] text-foreground">
            Let&apos;s build<br />something.
          </h2>
          <p className="mt-6 text-lg font-light text-muted-foreground leading-relaxed max-w-md">
            Have a project, a role, or a question? Email me, or send a message below.
            I usually reply within a day.
          </p>

          <div className="mt-10 space-y-3 max-w-md">
            <div className="surface flex items-center gap-4 p-4">
              <span className="glass-pill p-2.5 text-primary"><Mail size={18} /></span>
              <a href={`mailto:${personalInfo.email}`} className="min-w-0 group">
                <span className="block eyebrow">Email</span>
                <span className="block break-all font-medium text-foreground group-hover:text-primary transition-colors">{personalInfo.email}</span>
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
            <div className="surface flex items-center gap-4 p-4">
              <span className="glass-pill p-2.5 text-muted-foreground"><MapPin size={18} /></span>
              <span>
                <span className="block eyebrow">Location</span>
                <span className="block font-medium text-foreground">{personalInfo.location}</span>
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className="surface p-6 sm:p-8">
          <p className="eyebrow mb-5">Or send a message</p>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="contact-name" className="text-sm font-medium text-foreground">Name</label>
              <input id="contact-name" name="name" autoComplete="name" value={formData.name} onChange={handleChange} className={field} placeholder="Jane Doe" required />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-email" className="text-sm font-medium text-foreground">Email</label>
              <input type="email" id="contact-email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} className={field} placeholder="jane@company.com" required />
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="text-sm font-medium text-foreground">Message</label>
              <textarea id="contact-message" name="message" rows={5} value={formData.message} onChange={handleChange} className={`${field} resize-none`} placeholder="What are you working on?" required />
            </div>

            {status.message && (
              <div role="status" className={`flex items-center gap-2 p-3 rounded-lg text-sm ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                {status.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {status.message}
              </div>
            )}

            <button
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-foreground text-background font-medium shadow-[0_10px_30px_-12px_hsl(var(--foreground)/0.5)] hover:-translate-y-0.5 transition-transform disabled:opacity-60 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Sending…' : 'Send message'}
              {!isSubmitting && <Send size={18} />}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
};

export default Contact;
