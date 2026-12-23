import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Wifi, BatteryFull, Pause, Play, Coffee } from 'lucide-react';
import teamsIcon from '../../assets/app-icons/teams.svg';
import trashIcon from '../../assets/app-icons/trash.svg';
import vscodeIcon from '../../assets/app-icons/vscode.svg';
import terminalIcon from '../../assets/app-icons/terminal.svg';
import chromeIcon from '../../assets/app-icons/chrome.svg';
import { useTilt } from '../../hooks/useTilt';
import { useDayScript } from './useDayScript';
import { APPS, DONE_TIME, STAGES, WALLPAPERS } from './script';
import MeetWindow from './MeetWindow';
import CodeWindow from './CodeWindow';
import TerminalWindow from './TerminalWindow';
import BrowserWindow from './BrowserWindow';
import DevDesk from './character/DevDesk';
import avatar from '../../assets/avatar.webp';
import { getIntro, onIntro, useIntro, zoomIntro, ZOOM_MS } from '../../intro';

/*
 * My desktop on a light-framed screen, with me at the desk in front of it. useDayScript plays
 * a working day; this draws it:
 *
 *   menu bar   active app + the day's clock
 *   windows    Teams, Code, Terminal, Chrome; the active one in front, recent ones behind
 *   switching  Mission Control between steps of the day (every window zooms out into a
 *              grid, the next is picked, it zooms in), ⌘-Tab for quick hops inside a step
 *   toasts     calendar / GitHub / Vercel notifications, top right
 *   dock       open apps get a dot; the active one hops. Decorative only: the character's
 *              reactions follow the script, so visitors can't switch apps themselves
 *   controls   a pause button in the menu bar; pausing freezes the screen and the character
 *   break      a coffee break between Code and Test: the screen locks while he leans back
 *
 * The screen is laid out at a fixed 640×400 and scaled to fit, like a real display, so
 * nothing reflows between breakpoints (phones get the same desktop, just smaller).
 * Only transforms and opacity animate.
 */

const W = 640;
const H = 400;
const RECT = { left: 24, top: 34, width: 592, height: 296 };

// Real app logos, bundled (no CDN wait in the hero), on macOS-style app tiles: the
// squircle (a superellipse, not a rounded square), a soft white-to-grey gradient, a light
// rim on top and the dock's drop shadow. The logo fills about 62% of the tile, as on macOS.
// Terminal has its own full-bleed tile.
const SQUIRCLE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 0C88 0 100 12 100 50S88 100 50 100 0 88 0 50 12 0 50 0Z"/></svg>',
)}")`;
const ICONS = {
  meet: { src: teamsIcon, logo: 0.74 },
  code: { src: vscodeIcon, logo: 0.6 },
  term: { src: terminalIcon, logo: 1 },
  web:  { src: chromeIcon, logo: 0.68 },
};

export const AppIcon = ({ app, size = 34 }) => {
  const { src, logo } = ICONS[app];
  const full = logo === 1;
  const mask = { WebkitMaskImage: SQUIRCLE, maskImage: SQUIRCLE, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' };
  return (
    <span className="relative grid shrink-0 [filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.18))_drop-shadow(0_3px_5px_rgb(0_0_0/0.16))]" style={{ width: size, height: size }}>
      <span
        className={`grid place-items-center ${full ? '' : 'bg-gradient-to-b from-white to-[#e4e4ea] shadow-[inset_0_1px_0_rgb(255_255_255),inset_0_-1px_1px_rgb(0_0_0/0.08)]'}`}
        style={{ width: size, height: size, ...mask }}
      >
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          draggable={false}
          className={full ? 'h-full w-full' : 'object-contain [filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.15))]'}
          style={full ? undefined : { width: size * logo, height: size * logo }}
        />
      </span>
    </span>
  );
};

// Normal desktop: the front window, then recent ones peeking out behind it.
const STACK = [
  { transform: 'none', zIndex: 4 },
  { transform: 'translate(-14px, -9px) scale(0.97)', zIndex: 3 },
  { transform: 'translate(14px, -16px) scale(0.94)', zIndex: 2 },
  { transform: 'translate(0, -20px) scale(0.91)', zIndex: 1 },
];
// Mission Control: the open windows, in dock order, laid out centred on the screen like
// macOS does (1 → middle, 2 → side by side, 3 → two over one, 4 → 2×2).
// Offsets are from the window's normal centre.
const MC_SCALE = 0.42;
const LAYOUTS = {
  1: [[0, -8]],
  2: [[-150, -8], [150, -8]],
  // Rows 164px apart: the top row clears the menu bar, each label clears the window below
  // it (outline included), and the bottom labels clear the dock.
  3: [[-150, -88], [150, -88], [0, 76]],
  4: [[-150, -88], [150, -88], [-150, 76], [150, 76]],
};
const missionSpots = (opened) => {
  const open = APPS.filter((a) => opened.includes(a.key));
  const spots = LAYOUTS[open.length] ?? LAYOUTS[4];
  return Object.fromEntries(open.map((a, i) => [a.key, spots[i]]));
};

const useFitScale = (ref) => {
  const [scale, setScale] = useState(0.9);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return scale;
};

const renderWindow = (key, day, props) => {
  if (key === 'meet') return <MeetWindow key={key} {...day.meet} {...props} />;
  if (key === 'code') return <CodeWindow key={key} {...day.code} {...props} />;
  if (key === 'term') return <TerminalWindow key={key} {...day.term} {...props} />;
  return <BrowserWindow key={key} {...day.web} {...props} />;
};

const MenuBar = ({ app, time, paused, locked, onTogglePause }) => (
  <div
    className={`ws-menubar absolute inset-x-0 top-0 z-40 h-[22px] flex items-center gap-3.5 px-3 text-[11px] transition-colors duration-500 ${locked ? 'bg-transparent text-white' : 'bg-white/45 dark:bg-black/40 text-neutral-900 dark:text-white/90'}`}
    style={{ translate: '0 calc(var(--ty, 0px) * -1)' }}
  >
    <span className={`ws-menu-fade flex items-center gap-3.5 transition-opacity duration-300 ${locked ? 'opacity-0' : 'opacity-100'}`}>
      <Command size={11} />
      <span className="font-semibold">{APPS.find((a) => a.key === app)?.name}</span>
      <span className="opacity-80">File</span>
      <span className="opacity-80">Edit</span>
      <span className="opacity-80">View</span>
      <span className="opacity-80">Window</span>
    </span>
    <span className="ml-auto flex items-center gap-3 opacity-90">
      <button
        type="button"
        onClick={onTogglePause}
        aria-label={paused ? 'Play the day' : 'Pause the day'}
        aria-pressed={paused}
        className="grid h-[18px] w-[18px] place-items-center rounded hover:bg-black/10 dark:hover:bg-white/15"
      >
        {paused ? <Play size={11} fill="currentColor" /> : <Pause size={11} fill="currentColor" />}
      </button>
      <Wifi size={12} />
      <BatteryFull size={14} />
      <span className={`ws-menu-fade tabular-nums font-medium transition-opacity duration-300 ${locked ? 'opacity-0' : ''}`}>Tue {time}</span>
    </span>
  </div>
);

const Dock = ({ app, opened }) => (
  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-end gap-2 rounded-2xl border border-white/40 dark:border-white/10 bg-white/35 dark:bg-white/10 px-2.5 pt-1.5 pb-1 backdrop-blur-md">
    {APPS.map((a) => (
      <div key={a.key} className="flex flex-col items-center gap-[3px]">
        <span
          key={app === a.key ? `on-${app}` : a.key}
          className={`block ${app === a.key ? 'animate-[dock-hop_0.5s_ease-out]' : ''}`}
        >
          <AppIcon app={a.key} size={32} />
        </span>
        <span className={`w-1 h-1 rounded-full transition-opacity ${opened.includes(a.key) ? 'bg-neutral-800/70 dark:bg-white/80' : 'opacity-0'}`} />
      </div>
    ))}
    <span className="mx-0.5 mb-2 h-7 w-px bg-neutral-900/15 dark:bg-white/15" />
    <div className="flex flex-col items-center gap-[3px]">
      {/* macOS trash: the bare can, no tile */}
      <img src={trashIcon} alt="" width={32} height={32} draggable={false} className="block w-8 h-8 [filter:drop-shadow(0_2px_3px_rgb(0_0_0/0.22))]" />
      <span className="w-1 h-1 opacity-0" />
    </div>
  </div>
);

const Toasts = ({ toasts }) => (
  <div className="absolute top-[30px] right-2.5 z-30 w-[210px] space-y-1.5">
    <AnimatePresence initial={false}>
      {toasts.map((t) => (
        <motion.div
          key={t.id}
          layout
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2 rounded-xl bg-white/90 dark:bg-neutral-800/95 px-2.5 py-2 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.35)]"
        >
          <AppIcon app={t.app} size={24} />
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold leading-tight text-neutral-900 dark:text-white">{t.title}</p>
            <p className="truncate text-[10.5px] leading-tight text-neutral-600 dark:text-white/70">{t.text}</p>
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

// Centred by a static wrapper: framer-motion owns the panel's transform (for the scale),
// so a translate on the panel itself would be overwritten and push it off-centre.
const Switcher = ({ hud, opened }) => (
  <div className="pointer-events-none absolute inset-0 z-40 grid place-items-center pb-6">
    <AnimatePresence>
      {hud && (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.18 }}
          className="flex gap-2 rounded-2xl bg-neutral-800/60 p-2.5 shadow-2xl"
        >
          {APPS.filter((a) => opened.includes(a.key)).map((a) => (
            <div key={a.key} className={`flex flex-col items-center gap-1 rounded-xl px-2 pt-2 pb-1 transition-colors duration-200 ${hud === a.key ? 'bg-white/25' : ''}`}>
              <AppIcon app={a.key} size={46} />
              <span className={`text-[10px] text-white transition-opacity ${hud === a.key ? 'opacity-100' : 'opacity-0'}`}>{a.name}</span>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

/*
 * Coffee break: the macOS lock screen. A big clock that ticks over to 12:45, an "On a
 * break" pill with a countdown ring, a notification arriving while he's away, and my
 * avatar at the bottom. Fades in over the dimmed wallpaper; on 'leaving' it lifts and
 * fades out like an unlock. Flex-centred.
 * CSS animations only (clock tick, ring), so the pause button freezes it too.
 */
export const LockScreen = ({ brk, className = '', compact = false }) => {
  const on = brk.lock === 'locked';
  const leaving = brk.lock === 'leaving';
  return (
    <div
      aria-hidden={!brk.lock || undefined}
      className={`pointer-events-none absolute inset-0 z-30 flex flex-col items-center text-white transition-[opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        on ? 'opacity-100 scale-100 duration-500' : leaving ? 'opacity-0 scale-[1.04] duration-[450ms]' : 'opacity-0 scale-[0.98] duration-300'
      } ${compact ? 'pt-8' : 'pt-14'} ${className}`}
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/20 via-black/[0.06] to-black/30 dark:from-black/40 dark:via-black/20 dark:to-black/45" />
      <p className={`font-medium text-white/85 ${compact ? 'text-[12px]' : 'text-[13px]'}`}>Tuesday</p>
      {brk.lock && (
        <p className={`flex font-display font-light leading-none tabular-nums tracking-tight ${compact ? 'text-[56px]' : 'text-[76px]'}`}>
          12:4
          <span className="relative inline-block h-[1em] overflow-hidden">
            <span className="flex flex-col animate-[lock-tick_0.45s_cubic-bezier(0.22,1,0.36,1)_1.3s_both]">
              <span>4</span>
              <span>5</span>
            </span>
          </span>
        </p>
      )}

      <div className="mt-3 flex items-center gap-1.5 rounded-full bg-white/20 py-1 pl-1.5 pr-3 text-[11px] font-medium shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]">
        <span className="relative grid h-5 w-5 place-items-center">
          {brk.lock && (
            <svg viewBox="0 0 20 20" className="absolute inset-0 -rotate-90">
              <circle cx="10" cy="10" r="8.5" fill="none" stroke="rgb(255 255 255 / 0.25)" strokeWidth="2" />
              <circle
                cx="10" cy="10" r="8.5" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"
                pathLength="1" strokeDasharray="1" className="animate-[lock-ring_1s_linear_both]"
                style={{ animationDuration: `${brk.ms}ms` }}
              />
            </svg>
          )}
          <Coffee size={10} strokeWidth={2.5} />
        </span>
        On a coffee break
      </div>

      <div className={`mt-4 h-[46px] ${compact ? 'w-[230px]' : 'w-[250px]'}`}>
        <AnimatePresence>
          {brk.toast && (
            <motion.div
              key={brk.toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 rounded-xl bg-white/80 dark:bg-neutral-800/85 px-2.5 py-2 text-neutral-900 dark:text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)]"
            >
              <AppIcon app={brk.toast.app} size={24} />
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold leading-tight">{brk.toast.title}</p>
                <p className="truncate text-[10.5px] leading-tight text-neutral-600 dark:text-white/70">{brk.toast.text}</p>
              </div>
              <span className="ml-auto self-start text-[9px] text-neutral-500 dark:text-white/50">now</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={`mt-auto flex flex-col items-center gap-1 ${compact ? 'pb-5' : 'pb-7'}`}>
        <img src={avatar} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/40" />
        <span className="text-[11px] font-medium text-white/90">Kushal</span>
      </div>
    </div>
  );
};

const ZOOM_EASE = 'cubic-bezier(0.7, 0, 0.2, 1)';

const Screen = ({ day, controls }) => {
  const fitRef = useRef(null);
  const scale = useFitScale(fitRef);
  const mission = day.mode === 'mission';
  const time = day.finished ? DONE_TIME : STAGES[day.stage].time;
  // The break's lock screen; the intro's locked look is CSS (ws-intro-locked, useIntroZoom).
  const locked = day.brk.lock !== null;

  // Front-to-back order for the normal desktop: the current app, then most recent.
  const [order, setOrder] = useState(['meet', 'code', 'term', 'web']);
  useEffect(() => {
    setOrder((o) => (o[0] === day.app ? o : [day.app, ...o.filter((k) => k !== day.app)]));
  }, [day.app]);

  const spots = missionSpots(day.opened);
  const styleFor = (key) => {
    const open = day.opened.includes(key);
    const base = { position: 'absolute', ...RECT };
    if (mission) {
      const [dx, dy] = spots[key] ?? [0, 0];
      return { ...base, transform: `translate(${dx}px, ${dy}px) scale(${MC_SCALE})`, opacity: open ? 1 : 0, zIndex: 2 };
    }
    const s = STACK[order.indexOf(key)];
    if (locked) return { ...base, ...s, opacity: 0, transform: `${s.transform === 'none' ? '' : s.transform} scale(0.96)` };
    return { ...base, ...s, opacity: open ? 1 : 0, ...(open ? {} : { transform: 'scale(0.9)' }) };
  };

  return (
    // Own flat layer in the tilted scene: without it Chromium hit-tests the scaled screen
    // wrongly and the dock / pause buttons can't be clicked.
    <div className="relative [transform:translateZ(0)]" data-paused={controls.paused || undefined} data-mode={day.mode} data-hud={day.hud ?? ''}>
      {/* Light bezel: a hairline gradient rim, like aluminium catching the light */}
      <div className="ws-bezel rounded-[14px] p-[3px] bg-gradient-to-b from-white via-white/70 to-white/40 dark:from-white/30 dark:via-white/10 dark:to-white/5 ring-1 ring-black/[0.06] dark:ring-white/10 shadow-[0_1px_0_rgb(255_255_255/0.8)_inset,0_2px_4px_hsl(var(--shadow)),0_40px_80px_-30px_hsl(var(--shadow))]">
        {/* Always 640×400 in layout. The intro's full-screen shape (useIntroZoom) is drawn
            with --ty: the visible area reaches --ty past the top and bottom (clip-path), the
            menu bar and dock move out by it and the wallpaper stretches to match. Only
            compositor-friendly properties, so the zoom never re-lays-out the page. */}
        <div
          ref={fitRef}
          className="ws-fit relative rounded-[11px]"
          style={{ height: H * scale, clipPath: `inset(calc(var(--ty, 0px) * ${-scale}) 0 round var(--radius, 11px))` }}
        >
          <div className="ws-canvas absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
            {/* Wallpaper, one layer per step so the light changes through the day */}
            {WALLPAPERS.map((bg, i) => (
              <div
                key={bg}
                className="ws-wall absolute inset-0 transition-opacity duration-1000"
                style={{ background: bg, opacity: i === day.stage ? 1 : 0, scale: '1 var(--sy, 1)' }}
              />
            ))}
            <div className={`absolute inset-0 bg-black/45 transition-opacity duration-500 ${mission ? 'opacity-100' : 'opacity-0 dark:opacity-70'}`} />

            <MenuBar app={day.app} time={time} locked={locked} {...controls} />
            <LockScreen brk={day.brk} />

            {/* Windows; on a shorter full-screen desktop (the intro on a wide screen) they're
                scaled down from the top to keep clear of the dock, on a taller one (a phone)
                they're moved down to the middle (--win-s / --win-y from useIntroZoom). Both
                ease back during the zoom. */}
            <div
              className="ws-wins absolute inset-x-0 top-0"
              style={{
                height: H,
                transformOrigin: `50% ${RECT.top}px`,
                transform: 'translateY(var(--win-y, 0px)) scale(var(--win-s, 1))',
              }}
            >
              {APPS.map(({ key }) =>
                renderWindow(key, day, {
                  style: styleFor(key),
                  className: `ws-window ${mission && key === day.app ? 'outline outline-[6px] outline-primary/80 outline-offset-4' : ''}`,
                  'aria-hidden': key !== day.app || undefined,
                }),
              )}
            </div>

            {/* Mission Control labels */}
            {APPS.map(({ key, name }) => (
              <span
                key={key}
                className={`absolute z-10 w-[120px] -ml-[60px] text-center text-[11px] font-medium text-white transition-opacity duration-300 ${
                  mission && day.opened.includes(key) ? 'opacity-100 delay-200' : 'opacity-0'
                }`}
                style={{
                  left: RECT.left + RECT.width / 2 + (spots[key]?.[0] ?? 0),
                  top: RECT.top + RECT.height / 2 + (spots[key]?.[1] ?? 0) + (RECT.height * MC_SCALE) / 2 + 6,
                }}
              >
                {name}
              </span>
            ))}

            <Toasts toasts={day.toasts} />
            <Switcher hud={day.hud} opened={day.opened} />
            <div
              className={`ws-dock absolute inset-0 z-20 transition-[opacity,transform] duration-500 ${locked ? 'opacity-0 translate-y-3' : ''}`}
              style={{ translate: '0 var(--ty, 0px)' }}
            >
              <Dock app={day.app} opened={day.opened} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/*
 * The opening (src/intro.js): while the lock screen is up, the screen takes the viewport's
 * shape (taller or shorter than 640×400, menu bar on top, dock at the bottom) and is scaled
 * to fill it, so when the lock screen fades it's this very desktop, full-screen. On 'zoom'
 * it shrinks back into place and reshapes to 640×400 as it goes.
 * Every screen gets its exact shape, so nothing is cropped; on a phone that's a tall
 * desktop, with the windows in the middle.
 * The screen keeps its locked look (no windows, dock down) until 'unlock'.
 */
// From 32:9 ultrawides (180) to tall phones (1600).
const viewportH = () => Math.round(Math.min(Math.max((W * window.innerHeight) / window.innerWidth, 180), 1600));

// The full-screen shape, as CSS variables on the zoom element (read by Screen): --ty how far
// the screen reaches past the 640×400 box at the top and at the bottom (negative: falls
// short of it, a wide screen), --sy the wallpaper's stretch to match. Windows stay in the
// middle on a taller shape; on a shorter one they follow the menu bar down (--win-y) and
// shrink to keep clear of the dock (--win-s).
const setFullShape = (el) => {
  const ch = viewportH();
  const ty = (ch - H) / 2;
  el.style.setProperty('--ty', `${ty}px`);
  el.style.setProperty('--sy', ch / H);
  el.style.setProperty('--win-y', `${Math.max(0, -ty)}px`);
  el.style.setProperty('--win-s', Math.min(1, (ch - (H - RECT.top - RECT.height) - RECT.top) / RECT.height));
  el.style.setProperty('--radius', '0px'); // square corners full-screen, round as it lands
  return ty;
};
const setDesktopShape = (el) => {
  el.style.setProperty('--ty', '0px');
  el.style.setProperty('--sy', 1);
  el.style.setProperty('--win-y', '0px');
  el.style.setProperty('--win-s', 1);
  el.style.setProperty('--radius', '11px');
};

// Driven on the DOM, not through React: each step re-rendering the whole desktop held its
// first frame back for a long moment on phones (an empty wallpaper after the lock screen,
// a freeze before the zoom).
const useIntroZoom = (ref) => {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !zoomIntro()) return undefined;
    let landing = 0;

    const cover = () => {
      el.style.transition = 'none';
      el.style.transform = 'none';
      const ty = setFullShape(el);
      // Fit the screen itself (the rim is hidden while full-screen) to the viewport. It's
      // 640×400 in layout; what shows is --ty taller at each end. The zoom scales about
      // the element's centre, so the screen's centre lands at e + (f - e) * s.
      const e = el.getBoundingClientRect();
      const f = el.querySelector('.ws-fit').getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // From the width alone: the height follows it (useFitScale) and may not have yet.
      const s = Math.max(vw / f.width, vh / (((H + 2 * ty) * f.width) / W));
      const ex = e.left + e.width / 2;
      const ey = e.top + e.height / 2;
      const dx = vw / 2 - ex - (f.left + f.width / 2 - ex) * s;
      const dy = vh / 2 - ey - (f.top + (H * f.width) / W / 2 - ey) * s;
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    };
    const land = () => {
      clearTimeout(landing);
      el.removeEventListener('transitionend', onEnd);
      el.style.transform = '';
      el.style.transition = '';
      el.classList.remove('ws-morph', 'ws-full');
    };
    const onEnd = (e) => {
      if (e.target === el && e.propertyName === 'transform') land();
    };

    const apply = () => {
      const p = getIntro();
      // Locked look while the lock screen is up (index.css), off from 'unlock' on; no rim
      // while full-screen (it can't follow the taller shape), back once landed.
      el.classList.toggle('ws-intro-locked', p === 'lock');
      el.classList.toggle('ws-full', p !== 'done');
      if (p === 'lock' || p === 'unlock') {
        cover();
      } else if (p === 'zoom') {
        el.classList.add('ws-morph'); // the reshape's transitions (index.css)
        setDesktopShape(el);
        el.style.transition = `transform ${ZOOM_MS}ms ${ZOOM_EASE}`;
        el.style.transform = 'none';
      } else if (el.getAnimations().length) {
        // 'done' while a slow phone is still mid-zoom: clearing the transition now would
        // make it jump the rest of the way, so let it land first.
        el.addEventListener('transitionend', onEnd);
        landing = setTimeout(land, 1000);
      } else {
        land();
      }
    };
    apply();
    const off = onIntro(apply);
    const onResize = () => {
      const p = getIntro();
      if (p === 'lock' || p === 'unlock') cover();
    };
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(onResize); // the hero text reflows when Poppins arrives
    // The desktop settling to its size after this ran (useFitScale, layout): fit again.
    const ro = new ResizeObserver(onResize);
    ro.observe(el.querySelector('.ws-fit'));
    return () => {
      off();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      el.removeEventListener('transitionend', onEnd);
      clearTimeout(landing);
    };
  }, [ref]);
};

// Desktop3D's view of the opening: only 'done' matters to React. useIntroZoom does the rest
// on the DOM, so the desktop re-renders once, at the end, not at each step.
const rendered = (p) => (p === 'done' ? 'done' : 'intro');

const Desktop3D = () => {
  const intro = useIntro(rendered);
  const zoomRef = useRef(null);
  useIntroZoom(zoomRef);
  const tiltRef = useTilt(5);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = tiltRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [tiltRef]);

  const [userPaused, setUserPaused] = useState(false);
  // The day always plays, reduced motion too (on purpose, like the character clips).
  const day = useDayScript({ active: visible && intro === 'done', paused: userPaused });
  const controls = { paused: userPaused, onTogglePause: () => setUserPaused((p) => !p) };

  return (
    <div ref={tiltRef} className="tilt-host relative pt-6 pb-12 sm:px-2">
      <div className="scene-3d relative flex flex-col">
        <div
          aria-hidden
          data-intro-fade
          className="absolute -inset-12 [transform:translateZ(-120px)] bg-[radial-gradient(closest-side,hsl(var(--primary)/0.30),transparent)]"
        />

        <div ref={zoomRef} className="relative z-10 origin-center will-change-transform">
          <Screen day={day} controls={controls} />
        </div>
      </div>

      {/* Outside the tilted scene on purpose: only the desktop reacts to the pointer. */}
      <DevDesk
        active={visible && !userPaused && intro === 'done'}
        stage={day.stage}
        finished={day.finished}
        failed={day.term.lines.some((l) => l.type === 'error')}
        breakCue={day.brk.cue}
        onBreak={day.brk.signal}
        className="-bottom-[68px] -right-2 sm:-bottom-6 sm:-right-2 lg:-right-10 xl:-right-24 2xl:-right-36"
      />
    </div>
  );
};

export default Desktop3D;
