import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const SPINNER = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';

const TYPE_CLS = {
  cmd:     'text-foreground font-medium',
  success: 'text-emerald-400',
  error:   'text-rose-400',
  info:    'text-primary',
  muted:   'text-muted-foreground',
  spin:    'text-muted-foreground',
};

const Prompt = () => <span className="text-primary select-none">❯ </span>;

const Spinner = ({ active }) => {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const t = setInterval(() => setFrame((f) => (f + 1) % SPINNER.length), 80);
    return () => clearInterval(t);
  }, [active]);
  return <span className="text-primary">{active ? SPINNER[frame] : '✓'} </span>;
};

// Solid while typing, hard on/off blink when idle, like a real terminal.
const Cursor = ({ typing }) => (
  <motion.span
    animate={typing ? { opacity: 1 } : { opacity: [1, 1, 0, 0] }}
    transition={typing ? { duration: 0 } : { duration: 1.06, repeat: Infinity, ease: 'linear', times: [0, 0.5, 0.5, 1] }}
    className="inline-block w-[7px] h-[15px] -mb-[2px] bg-primary/80 rounded-[1px]"
  />
);

// The window chrome and the scrolling log. Purely presentational: state comes from useDayScript.
const TerminalWindow = ({ draftRef, lines, typing, finished, resetting, className = '', style, ...rest }) => {
  const lastId = lines.at(-1)?.id;

  return (
    <div className={`glass-3d overflow-hidden flex flex-col font-mono text-[12px] ${className}`} style={style} {...rest}>
      <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 border-b border-foreground/10">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 min-w-0 truncate text-center text-[11px] text-muted-foreground tracking-wide select-none">
          kushal@dev ~/televault
        </span>
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-signal">
          <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" />
          live
        </span>
      </div>

      {/* Plain flow, no layout animation: framer's layout measurements are thrown off by the
          scaled, tilted screen and left lines overlapping or gaps above the prompt. New lines
          fade in at the bottom and the oldest drop off the top, like a real terminal. */}
      <div className={`px-4 pt-3 pb-3 flex-1 min-h-0 flex flex-col justify-end overflow-hidden transition-opacity duration-500 ${resetting ? 'opacity-0' : 'opacity-100'}`}>
        {lines.map((line) => (
          <p key={line.id} className={`leading-[23px] whitespace-pre truncate animate-[term-in_0.18s_ease-out] ${TYPE_CLS[line.type]}`}>
            {line.type === 'cmd' && <Prompt />}
            {line.type === 'spin' && <Spinner active={line.id === lastId && !finished} />}
            {line.text}
          </p>
        ))}
        <p className={`leading-[23px] whitespace-pre truncate ${TYPE_CLS.cmd}`}>
          <Prompt />
          <span ref={draftRef} />
          <Cursor typing={typing} />
        </p>
      </div>
    </div>
  );
};

export default TerminalWindow;
