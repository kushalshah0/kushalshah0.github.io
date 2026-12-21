import { useEffect, useRef, useState } from 'react';
import poster from '../../../assets/dev-desk/poster.webp';
import focusWebm from '../../../assets/dev-desk/focus.webm';
import thinkWebm from '../../../assets/dev-desk/think.webm';
import celebrateWebm from '../../../assets/dev-desk/celebrate.webm';
import shadesWebm from '../../../assets/dev-desk/shades.webm';
import { useTheme } from '../../../context/ThemeContext';

/*
 * Me at my desk, cut out (VP9 + alpha, floor shadows baked in), in front of the terminal.
 *
 *   focus      typing loop (default)
 *   think      chin on fist, then an "aha", when the pipeline reaches Review
 *   celebrate  fist pump, when the run finishes
 *   shades     takes the sunglasses off the cap and puts them on, then (the same clip
 *              reversed) back on the cap, when you switch to dark mode
 *   facepalm   when the test run fails (`failed`); reports 'facepalm' through `onBreak`
 *              when it starts, so the day script holds the failure on screen for it
 *   stretch    arms up, leans back, straight after the fist pump; reports 'rested' through
 *              `onBreak` when he's back at the keys, and the day script starts the next day
 *   break      coffee break, three clips played in a row: break-in (takes the shades off the
 *              cap, puts them on, picks up the mug and phone) → break-loop (sips, scrolls)
 *              → break-out (mug down, back to typing, shades back onto the cap). Cued by the day script (`breakCue`); reports back through
 *              `onBreak`: 'started' once break-in reaches the mug (SIGNALS), so the screen
 *              locks as he leans back, 'out' when break-out shows, so it unlocks as he gets
 *              back to work, or 'none' at once when there's no clip to play.
 *
 * Every clip starts and ends on the same frame, and the typing loop only matches it at its
 * own start/end. So reactions are queued and cut in exactly when the typing loop ends, and
 * cut back to typing at frame 0 when they end: hard cuts between matching frames, no
 * crossfades, nothing for the eye to catch. The typing loop is a 4.3 s forward-and-back
 * of him heads-down at the laptop, so a reaction waits at most that long.
 *
 * Desktop only, loaded when the browser is idle; the reaction clips load after typing plays.
 * Safari can't draw VP9 alpha, so it, tablets and reduced motion get the still.
 */
const REVIEW_STAGE = 4;
const PRIORITY = { stretch: 1, think: 2, facepalm: 3, celebrate: 4, shades: 5, breakIn: 6 };

// Break clips are picked up when the files exist (assets/dev-desk/break-*.webm); until
// then the break runs screen-only.
const BREAK_FILES = import.meta.glob('../../../assets/dev-desk/break-{in,loop,out}.webm', {
  eager: true, query: '?url', import: 'default',
});
const breakSrc = (part) => BREAK_FILES[`../../../assets/dev-desk/break-${part}.webm`];
const BREAK_CLIPS = [
  { key: 'breakIn', src: breakSrc('in') },
  { key: 'breakLoop', src: breakSrc('loop') },
  { key: 'breakOut', src: breakSrc('out') },
];
const HAS_BREAK = BREAK_CLIPS.every((c) => c.src);
// Optional one-shots, also picked up when their files exist.
const EXTRA_FILES = import.meta.glob('../../../assets/dev-desk/{facepalm,stretch}.webm', {
  eager: true, query: '?url', import: 'default',
});
const EXTRA_CLIPS = ['facepalm', 'stretch']
  .map((key) => ({ key, src: EXTRA_FILES[`../../../assets/dev-desk/${key}.webm`] }))
  .filter((c) => c.src);
const HAS_STRETCH = EXTRA_CLIPS.some((c) => c.key === 'stretch');
const HAS_FACEPALM = EXTRA_CLIPS.some((c) => c.key === 'facepalm');
// What plays after each clip; anything not listed goes back to typing.
const NEXT = { breakIn: 'breakLoop', breakLoop: 'breakOut', ...(HAS_STRETCH ? { celebrate: 'stretch' } : {}) };

const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
const canAnimate = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(min-width: 1024px)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !isSafari();

const ONE_SHOTS = [
  { key: 'think', src: thinkWebm },
  { key: 'celebrate', src: celebrateWebm },
  { key: 'shades', src: shadesWebm },
  ...EXTRA_CLIPS,
  ...(HAS_BREAK ? BREAK_CLIPS : []),
];
// Signal sent to the day script, and how far (s) into the clip.
const SIGNALS = { breakIn: ['started', 5.0], breakOut: ['out', 0], facepalm: ['facepalm', 0] };
// Clips rendered taller than the 600px square (extra px on top, for when he sits up or
// raises his arms), drawn that much higher so the rest lines up with the other clips.
const HEADROOM = { breakIn: 24, breakLoop: 24, breakOut: 24, stretch: 64 };
const tallStyle = (key) => {
  const extra = HEADROOM[key];
  if (!extra) return undefined;
  const pct = (extra / 600) * 100;
  return { top: `-${pct}%`, height: `${100 + pct}%` };
};

const DevDesk = ({ active, stage, finished, failed = false, breakCue = false, onBreak = () => {}, className = '' }) => {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false); // typing loop has a frame on screen
  const [clip, setClip] = useState('focus');
  const pending = useRef(null); // reaction waiting for the typing loop to end
  const signalled = useRef(null); // clip whose signal went out this play
  const refs = useRef({});

  useEffect(() => {
    if (!canAnimate()) return undefined;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1200));
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
    const handle = idle(() => setEnabled(true), { timeout: 2500 });
    return () => cancelIdle(handle);
  }, []);

  const queue = (key) => {
    if (!pending.current || PRIORITY[key] > PRIORITY[pending.current]) pending.current = key;
  };

  useEffect(() => {
    if (stage === REVIEW_STAGE && !finished) queue('think');
  }, [stage, finished]);

  // Day done: fist pump, then the stretch ('rested' when he's back at the keys). Without
  // the clips, tell the day script at once so it doesn't wait.
  useEffect(() => {
    if (!finished) return;
    if (enabled && ready) queue('celebrate');
    if (!(enabled && ready && HAS_STRETCH)) onBreak('none');
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  // Test failed: facepalm (the day script holds the failure on screen until it starts).
  useEffect(() => {
    if (!failed) return;
    if (enabled && ready && HAS_FACEPALM) queue('facepalm');
    else onBreak('none');
  }, [failed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Break cued: queue it, or tell the script straight away there's nothing to play. When the
  // cue ends (break over, or the script gave up waiting), drop it if it never started.
  useEffect(() => {
    if (breakCue) {
      if (enabled && ready && HAS_BREAK) queue('breakIn');
      else onBreak('none');
    } else if (pending.current === 'breakIn') {
      pending.current = null;
    }
  }, [breakCue]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lights off → shades on. Only on an actual switch, not on first load in dark mode.
  const { theme } = useTheme();
  const lastTheme = useRef(theme);
  useEffect(() => {
    if (theme === 'dark' && lastTheme.current !== 'dark') queue('shades');
    lastTheme.current = theme;
  }, [theme]);

  // Typing loop reached its end: cut to a queued reaction, or go round again.
  const onFocusEnded = () => {
    const f = refs.current.focus;
    const next = pending.current && refs.current[pending.current];
    if (next && next.readyState >= 2) {
      const key = pending.current;
      pending.current = null;
      next.currentTime = 0;
      signalled.current = null;
      setClip(key);
      if (f) f.currentTime = 0; // decode frame 0 now, ready for the cut back
      return;
    }
    if (f) {
      f.currentTime = 0;
      f.play().catch(() => {});
    }
  };

  // A reaction ended: its follow-up, else whatever got queued meanwhile (every clip ends on
  // the pose the next one starts on), else back to typing.
  const onReactionEnded = (key) => (e) => {
    e.currentTarget.currentTime = 0;
    if (key === 'stretch') onBreak('rested');
    let next = NEXT[key];
    if (!next && pending.current && refs.current[pending.current]?.readyState >= 2) {
      next = pending.current;
      pending.current = null;
    }
    if (next && refs.current[next]) {
      refs.current[next].currentTime = 0;
      signalled.current = null;
      setClip(next);
    } else {
      setClip('focus');
    }
  };

  // Play only the visible clip, and only while on-screen with the tab visible.
  useEffect(() => {
    if (!enabled) return undefined;
    const sync = () => {
      const on = active && document.visibilityState === 'visible';
      Object.entries(refs.current).forEach(([key, v]) => {
        if (!v) return;
        if (key === clip && on) v.play().catch(() => {});
        else v.pause();
      });
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [enabled, active, clip, ready]);

  const layer = 'absolute inset-0 w-full h-full';
  const onTime = (key) => (e) => {
    const [signal, at] = SIGNALS[key];
    if (signalled.current !== key && e.currentTarget.currentTime >= at) {
      signalled.current = key;
      onBreak(signal);
    }
  };
  const shown = (key) => (ready && clip === key ? 'opacity-100' : 'opacity-0');

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute hidden sm:block z-10 sm:w-[220px] lg:w-[230px] xl:w-[310px] 2xl:w-[370px] aspect-square ${className}`}
    >
      <img
        src={poster}
        alt=""
        width={600}
        height={600}
        decoding="async"
        className={`${layer} ${ready ? 'opacity-0' : 'opacity-100'}`}
      />
      {enabled && (
        <video
          ref={(el) => { refs.current.focus = el; }}
          src={focusWebm}
          muted
          playsInline
          preload="auto"
          onPlaying={() => setReady(true)}
          onEnded={onFocusEnded}
          className={`${layer} ${shown('focus')}`}
        />
      )}
      {ready &&
        ONE_SHOTS.map(({ key, src }) => (
          <video
            key={key}
            ref={(el) => { refs.current[key] = el; }}
            src={src}
            muted
            playsInline
            preload="auto"
            onTimeUpdate={SIGNALS[key] ? onTime(key) : undefined}
            onEnded={onReactionEnded(key)}
            style={tallStyle(key)}
            className={`${layer} ${shown(key)}`}
          />
        ))}
    </div>
  );
};

export default DevDesk;
