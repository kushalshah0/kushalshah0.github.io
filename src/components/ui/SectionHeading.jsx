import Reveal from './Reveal';

// `meta` is a fact about the section's content (a count, a range), not decoration.
const SectionHeading = ({ title, meta, children }) => (
  <Reveal className="mb-10 md:mb-14 max-w-2xl">
    {meta && <p className="eyebrow mb-3">{meta}</p>}
    <h2 className="text-4xl md:text-5xl font-light tracking-[-0.03em] text-foreground">{title}</h2>
    {children && <p className="mt-4 text-base md:text-lg font-light text-muted-foreground leading-relaxed">{children}</p>}
  </Reveal>
);

export default SectionHeading;
