import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Video, MonitorUp, PhoneOff, Users } from 'lucide-react';
import avatar from '../../assets/avatar.webp';
import { PEOPLE } from './script';

/*
 * The morning standup as a video call: four tiles, a ring and level bars on whoever is
 * speaking, live captions underneath. Teammates are roles (Product, Backend, QA), not
 * real people; my tile uses my photo.
 */

const Bars = () => (
  <span className="flex items-end gap-[2px] h-3">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="w-[3px] origin-bottom rounded-full bg-emerald-400 animate-[meet-level_0.9s_ease-in-out_infinite]"
        style={{ animationDelay: `${i * 0.15}s`, height: '100%' }}
      />
    ))}
  </span>
);

const Tile = ({ person, speaking }) => (
  <div
    className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${person.tint} ring-2 transition-[box-shadow,--tw-ring-color] duration-300 ${
      speaking ? 'ring-emerald-400 shadow-[0_0_18px_-4px_rgb(52_211_153/0.7)]' : 'ring-transparent'
    }`}
  >
    {person.key === 'me' ? (
      <span className="absolute inset-0 grid place-items-center">
        <img src={avatar} alt="" className="w-10 h-10 rounded-full object-cover bg-background/60" />
      </span>
    ) : (
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid place-items-center w-10 h-10 rounded-full bg-background/60 font-sans text-xs font-medium text-foreground/80">
          {person.initials}
        </span>
      </span>
    )}
    <span className="absolute left-1.5 bottom-1.5 flex items-center gap-1 rounded-md bg-background/70 px-1.5 py-0.5 font-sans text-[10px] text-foreground/90">
      {speaking ? <Bars /> : person.key === 'qa' ? <MicOff size={10} className="text-rose-400" /> : <Mic size={10} className="text-muted-foreground" />}
      {person.name}
    </span>
  </div>
);

const MeetWindow = ({ speaker, caption, className = '', style, ...rest }) => {
  const who = caption && PEOPLE.find((p) => p.key === caption.who);

  return (
    <div className={`glass-3d overflow-hidden flex flex-col ${className}`} style={style} {...rest}>
      <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 border-b border-foreground/10 font-mono">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 min-w-0 truncate text-center text-[11px] text-muted-foreground tracking-wide select-none">
          Daily standup · 09:30
        </span>
        <span className="flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-rose-400">
          <Users size={11} /> 4
        </span>
      </div>

      <div className="flex-1 min-h-0 flex flex-col p-2.5 gap-2">
        <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-2">
          {PEOPLE.map((p) => <Tile key={p.key} person={p} speaking={speaker === p.key} />)}
        </div>

        {/* Live captions */}
        <div className="h-6 overflow-hidden font-sans text-[11.5px]">
          <AnimatePresence mode="wait" initial={false}>
            {caption && (
              <motion.p
                key={caption.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="truncate text-foreground/85"
              >
                <span className="font-medium text-foreground">{who?.name}:</span> {caption.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-center gap-2">
          {[Mic, Video, MonitorUp].map((Icon, i) => (
            <span key={i} className="grid place-items-center w-7 h-7 rounded-full bg-foreground/[0.07] text-foreground/70">
              <Icon size={13} />
            </span>
          ))}
          <span className="grid place-items-center w-10 h-7 rounded-full bg-rose-500 text-white">
            <PhoneOff size={13} />
          </span>
        </div>
      </div>
    </div>
  );
};

export default MeetWindow;
