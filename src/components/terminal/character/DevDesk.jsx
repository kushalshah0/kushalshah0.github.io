import { useEffect, useReducer, useRef, useState } from 'react';
import poster from '../../../assets/dev-desk/poster.webp';
import { useTheme } from '../../../context/ThemeContext';
import {
  focusWebm, ONE_SHOTS, HAS_BREAK, HAS_STRETCH, canAnimate, cachedSrc, onCached, preloadDesk,
} from './deskClips';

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
 * Clips come from deskClips.js: the boot loader downloads the typing loop, the reactions
 * follow in the background, and a reaction only plays once its whole file is here.
 * Safari can't draw VP9 alpha, so it, tablets and reduced motion get the still.
 */
const REVIEW_STAGE = 4;
const PRIORITY = { stretch: 1, think: 2, facepalm: 3, celebrate: 4, shades: 5, breakIn: 6 };
// What plays after each clip; anything not listed goes back to typing.
const NEXT = { breakIn: 'breakLoop', breakLoop: 'breakOut', ...(HAS_STRETCH ? { celebrate: 'stretch' } : {}) };
const SRC = Object.fromEntries(ONE_SHOTS.map((c) => [c.key, c.src]));
// Downloaded in full (the break needs all three parts).
const has = (key) => !!(SRC[key] && cachedSrc(SRC[key]));
const cached = (key) => (key === 'breakIn' ? HAS_BREAK && ['breakIn', 'breakLoop', 'breakOut'].every(has) : has(key));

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
  const focusSrc = useRef(null); // fixed once the video mounts, so a late download can't reload it
  const [, clipArrived] = useReducer((n) => n + 1, 0);

  // Normally already started by the boot loader; this covers anything that skipped it.
  useEffect(() => {
    preloadDesk();
    return onCached(clipArrived);
  }, []);

  useEffect(() => {
    if (!canAnimate()) return undefined;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1200));
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
    const handle = idle(() => setEnabled(true), { timeout: 2500 });
    return () => cancelIdle(handle);
  }, []);

  // Only clips downloaded in full; anything else is skipped and he keeps typing.
  const queue = (key) => {
    if (!cached(key)) return;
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
    if (!(enabled && ready && cached('celebrate') && cached('stretch'))) onBreak('none');
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  // Test failed: facepalm (the day script holds the failure on screen until it starts).
  useEffect(() => {
    if (!failed) return;
    if (enabled && ready && cached('facepalm')) queue('facepalm');
    else onBreak('none');
  }, [failed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Break cued: queue it, or tell the script straight away there's nothing to play. When the
  // cue ends (break over, or the script gave up waiting), drop it if it never started.
  useEffect(() => {
    if (breakCue) {
      if (enabled && ready && cached('breakIn')) queue('breakIn');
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
      data-intro-fade
      className={`pointer-events-none absolute z-10 w-[178px] sm:w-[220px] lg:w-[230px] xl:w-[310px] 2xl:w-[370px] aspect-square ${className}`}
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
          src={(focusSrc.current ??= cachedSrc(focusWebm) ?? focusWebm)}
          muted
          playsInline
          preload="auto"
          onPlaying={() => setReady(true)}
          onEnded={onFocusEnded}
          className={`${layer} ${shown('focus')}`}
        />
      )}
      {ready &&
        ONE_SHOTS.filter(({ src }) => cachedSrc(src)).map(({ key, src }) => (
          <video
            key={key}
            ref={(el) => { refs.current[key] = el; }}
            src={cachedSrc(src)}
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
