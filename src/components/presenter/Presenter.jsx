import { useEffect, useRef, useState } from 'react';

/*
 * Me showing up in a section, cut out (VP9 + alpha) over the page.
 *
 *   intro  (optional) hops into frame, played once the first time the section is on screen
 *   loop   idle loop that starts on the intro's last frame
 * Without an intro clip the loop springs into place instead (rising up, or dropping onto a ledge).
 *
 * Clips load only when the section is about to scroll in, and pause when it scrolls out.
 * `screen`: 'desktop' shows from lg up; 'mobile' shows below lg, for a second, smaller
 * placement on phones. The hidden one never intersects, so it never loads its clip.
 * Safari (no VP9 alpha, so every iPhone browser) gets the still. Reduced motion still plays
 * the clips, on purpose: the character is the point of the site.
 */
const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
const canAnimate = (screen) =>
  window.matchMedia(screen === 'mobile' ? '(max-width: 1023px)' : '(min-width: 1024px)').matches &&
  !isSafari();

// `seat` (optional, % of the clip box): a soft contact shadow where the figure meets the page,
// e.g. { top: 62, left: 30, width: 45 } for someone sitting on an edge.
// `enter` (no intro clip): 'rise' springs up into place, 'drop' lands from just above.
const Presenter = ({ poster, intro, loop, width, height, seat, enter = 'rise', screen = 'desktop', className = '' }) => {
  const rootRef = useRef(null);
  const introRef = useRef(null);
  const loopRef = useRef(null);
  const [animate, setAnimate] = useState(null); // null until known, so no still flashes first
  const [near, setNear] = useState(false); // about a screen away: start loading
  const [onScreen, setOnScreen] = useState(false);
  const [phase, setPhase] = useState('waiting'); // waiting → (intro →) loop
  const [introGone, setIntroGone] = useState(false);
  const [introSettled, setIntroSettled] = useState(false); // landed: show the seat shadow

  useEffect(() => setAnimate(canAnimate(screen)), [screen]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !animate) return undefined;
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      rootMargin: '100% 0px',
    });
    const seenIo = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), {
      threshold: 0.45,
    });
    nearIo.observe(el);
    seenIo.observe(el);
    return () => {
      nearIo.disconnect();
      seenIo.disconnect();
    };
  }, [animate]);

  // Start the loop; it becomes visible from its onPlaying, so there's never an empty frame.
  const startLoop = () => {
    const l = loopRef.current;
    if (!l) return;
    l.currentTime = 0;
    l.play().catch(() => setPhase('loop'));
  };

  // First time it's properly on screen: hop in (or rise in).
  useEffect(() => {
    if (!onScreen || !near || phase !== 'waiting') return;
    if (intro) setPhase('intro');
    else startLoop();
  }, [onScreen, near, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Play the current clip only while on screen with the tab visible.
  useEffect(() => {
    if (!animate || !near || phase === 'waiting') return undefined;
    const sync = () => {
      const on = onScreen && document.visibilityState === 'visible';
      if (phase === 'intro' && introRef.current?.ended) {
        if (on) startLoop(); // scrolled away mid hand-off: don't replay the hop
        return;
      }
      const cur = phase === 'intro' ? introRef.current : loopRef.current;
      [introRef.current, loopRef.current].forEach((v) => v && v !== cur && v.pause());
      if (cur && on) cur.play().catch(() => {});
      else cur?.pause();
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [animate, near, onScreen, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Once the loop has faded in over it, drop the intro's last frame.
  useEffect(() => {
    if (phase !== 'loop' || !intro) return undefined;
    const t = setTimeout(() => setIntroGone(true), 300);
    return () => clearTimeout(t);
  }, [phase, intro]);

  const layer = 'absolute inset-0 w-full h-full';
  const looping = phase === 'loop';

  return (
    <div
      ref={rootRef}
      aria-hidden
      style={{ aspectRatio: `${width} / ${height}` }}
      className={`pointer-events-none select-none absolute ${screen === 'mobile' ? 'lg:hidden' : 'hidden lg:block'} ${className}`}
    >
      {seat && (animate === false || phase === 'loop' || (phase === 'intro' && introSettled)) && (
        <div
          className="absolute -translate-y-1/2 h-[5%] rounded-[50%] bg-[radial-gradient(closest-side,hsl(var(--shadow)/0.9),transparent)] blur-[2px] transition-opacity duration-500"
          style={{ top: `${seat.top}%`, left: `${seat.left}%`, width: `${seat.width}%` }}
        />
      )}
      {animate === false && (
        <img src={poster} alt="" width={width} height={height} loading="lazy" decoding="async" className={layer} />
      )}
      {animate && near && (
        <>
          {intro && (
            <video
              ref={introRef}
              src={intro}
              muted
              playsInline
              preload="auto"
              onEnded={startLoop}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (!introSettled && v.duration && v.currentTime > v.duration * 0.6) setIntroSettled(true);
              }}
              className={layer}
              style={{ visibility: phase === 'intro' || (looping && !introGone) ? 'visible' : 'hidden' }}
            />
          )}
          {/* On top: fades in over the intro's (nearly identical) last frame. */}
          <video
            ref={loopRef}
            src={loop}
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setPhase('loop')}
            className={layer}
            style={{
              opacity: looping ? 1 : 0,
              transform:
                looping || intro ? 'none' : enter === 'drop' ? 'translateY(-14%)' : 'translateY(28px) scale(0.96)',
              transition: intro
                ? 'opacity 0.25s ease'
                : enter === 'drop'
                  ? 'opacity 0.35s ease, transform 0.65s cubic-bezier(0.34, 1.45, 0.64, 1)'
                  : 'opacity 0.5s ease, transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
        </>
      )}
    </div>
  );
};

export default Presenter;
