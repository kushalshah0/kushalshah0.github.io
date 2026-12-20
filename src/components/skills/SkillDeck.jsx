import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { SkillIcon } from './skillIcons';

/*
 * The skill groups as a deck of liquid-glass cards, stacked upright like a wallet:
 * each card sits a step lower and nearer than the one behind it, so every card's top
 * strip (name, count, icons) shows. The whole deck is turned slightly in 3D.
 *
 *   hover   the card under the pointer slides up, showing more of itself
 *   click   the card flies out, turns flat to face you and settles in the middle of the
 *           screen with the details; Esc, the close button or the backdrop sends it back
 *
 * The flight is a FLIP: the open card starts where the deck card is on screen, in the
 * deck's turn, and animates to flat and centred. The deck card hides while it's out.
 * Every card is a button and the open card is a modal dialog, so it all works by keyboard.
 */

const TILT = { rotateX: 12, rotateY: -16 };
const CARD_W = 340;
const CARD_H = 200;
const PEEK = 58; // px of each card showing above the one in front of it
const DEPTH = 18; // px each card sits nearer than the one behind it
const OPEN_W = 480;

const DeckCard = ({ card, index, hovered, hidden, onHover, onOpen, cardRef }) => (
  <button
    ref={cardRef}
    type="button"
    aria-haspopup="dialog"
    aria-label={`${card.title}: ${card.items.length} skills. Open details`}
    onMouseEnter={() => onHover(card.key)}
    onFocus={() => onHover(card.key)}
    onClick={() => onOpen(card.key)}
    className="liquid-glass absolute left-0 top-0 flex flex-col p-5 text-left transition-[transform,opacity] duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
    style={{
      width: CARD_W,
      height: CARD_H,
      zIndex: index + 1,
      // Hover slides the card up out of the deck but keeps it behind the card in front.
      transform: `translateY(${index * PEEK - (hovered ? 18 : 0)}px) translateZ(${index * DEPTH + (hovered ? 6 : 0)}px)`,
      opacity: hidden ? 0 : 1,
    }}
  >
    {/* Top strip: the part of every card that shows above the one in front. */}
    <span className="flex items-center gap-2">
      <span className={`h-2 w-2 shrink-0 rounded-full ${card.dot}`} />
      <span className="text-[16px] font-medium text-foreground">{card.title}</span>
      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
        {String(card.items.length).padStart(2, '0')}
      </span>
      <span className="ml-auto flex items-center gap-1.5">
        {card.skills.slice(0, 5).map((sk) => <SkillIcon key={sk.name} name={sk.name} size={15} />)}
        {card.skills.length > 5 && <span className="font-mono text-[10px] text-muted-foreground">+{card.skills.length - 5}</span>}
      </span>
    </span>
    <span className="mt-3 line-clamp-2 text-[13px] font-light leading-snug text-muted-foreground">{card.blurb}</span>
    <span className="mt-auto font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
      {card.projectCount ? `In ${card.projectCount} project${card.projectCount > 1 ? 's' : ''}` : 'No public project yet'}
      {card.atWork && <span className="text-emerald-600 dark:text-emerald-400"> · at work</span>}
    </span>
  </button>
);

const Detail = ({ card, onClose, from, reduce }) => {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const width = Math.min(OPEN_W, vw - 32);
  // Start pose: on top of the deck card, in the deck's tilt, at its size.
  const start = from && !reduce
    ? { x: from.x, y: from.y, ...TILT, scale: CARD_W / width, opacity: 1 }
    : { opacity: 0, scale: 0.96 };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4" role="presentation">
      <motion.div
        className="absolute inset-0 bg-background/75"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`deck-${card.key}-title`}
        className="liquid-glass liquid-glass-strong relative p-6"
        style={{ width, transformPerspective: 1200 }}
        initial={start}
        animate={{ x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1, opacity: 1 }}
        exit={{ ...start, transition: reduce ? { duration: 0 } : { duration: 0.42, ease: [0.4, 0, 0.2, 1] } }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 22, mass: 0.9 }}
      >
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${card.dot}`} />
          <h3 id={`deck-${card.key}-title`} className="text-xl font-light tracking-tight text-foreground">{card.title}</h3>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ml-auto grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <X size={16} />
          </button>
        </div>
        <p className="mt-2 text-[14px] font-light leading-relaxed text-muted-foreground">{card.blurb}</p>

        <ul className="mt-4 divide-y divide-foreground/[0.07]">
          {card.skills.map((sk) => (
            <li key={sk.name} className="flex items-center gap-3 py-2">
              <SkillIcon name={sk.name} size={17} />
              <span className="w-[112px] shrink-0 text-[14px] text-foreground">{sk.name}</span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-light text-muted-foreground">
                {sk.projects.length ? sk.projects.join(' · ') : <span className="opacity-60">No public project yet</span>}
              </span>
              {sk.work.length > 0 && (
                <span className="shrink-0 rounded-full bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                  work
                </span>
              )}
            </li>
          ))}
        </ul>

        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {card.projectCount ? `In ${card.projectCount} project${card.projectCount > 1 ? 's' : ''}` : 'No public project yet'}
          {card.atWork && <span className="text-emerald-600 dark:text-emerald-400"> · used at work</span>}
        </p>
      </motion.div>
    </div>
  );
};

const SkillDeck = ({ cards, onFocusGroup }) => {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(null);
  const [out, setOut] = useState(null); // card hidden in the deck while open or flying back
  const [from, setFrom] = useState(null);
  const refs = useRef({});

  useEffect(() => { onFocusGroup?.(open ?? hovered); }, [open, hovered, onFocusGroup]);

  const openCard = (key) => {
    const r = refs.current[key]?.getBoundingClientRect();
    setFrom(r ? { x: r.left + r.width / 2 - window.innerWidth / 2, y: r.top + r.height / 2 - window.innerHeight / 2 } : null);
    setOpen(key);
    setOut(key);
  };
  const close = useCallback(() => setOpen(null), []);

  const card = cards.find((c) => c.key === open);

  return (
    <>
      <div
        className="relative mx-auto h-[420px] w-full max-w-[440px] [perspective:1400px] max-sm:h-[370px] max-sm:scale-[0.86] max-sm:origin-top"
        onMouseLeave={() => setHovered(null)}
      >
        <div
          className="absolute left-1/2 top-6 [transform-style:preserve-3d]"
          style={{
            width: CARD_W,
            height: CARD_H,
            marginLeft: -CARD_W / 2,
            transform: `rotateX(${TILT.rotateX}deg) rotateY(${TILT.rotateY}deg)`,
          }}
        >
          {cards.map((c, i) => (
            <DeckCard
              key={c.key}
              card={c}
              index={i}
              hovered={hovered === c.key}
              hidden={out === c.key}
              onHover={setHovered}
              onOpen={openCard}
              cardRef={(el) => { refs.current[c.key] = el; }}
            />
          ))}
        </div>
      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence onExitComplete={() => { refs.current[out]?.focus({ preventScroll: true }); setOut(null); }}>
          {card && <Detail key={card.key} card={card} onClose={close} from={from} reduce={reduce} />}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};

export default SkillDeck;
