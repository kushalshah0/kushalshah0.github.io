import { canAnimate, preloadDesk } from './components/terminal/character/deskClips';
import { setIntro, zoomIntro, ZOOM_MS } from './intro';
import aboutIdle from './assets/presenter/about-idle.webm';
import skillsIdle from './assets/presenter/skills-idle.webm';

/*
 * Drives the lock screen in index.html and the opening (phases in src/intro.js):
 *
 *   loading   the ring round the avatar fills with real progress (fonts, React mounted,
 *             the desk clip by bytes); the hint says "Starting up…", then "Loading…"
 *   ready     "Click or press Enter to unlock" ("Tap to unlock" on touch screens)
 *             a click (tap on touch screens), Enter or Space unlocks; input during loading
 *             is remembered and unlocks once loaded. No auto-unlock.
 *   unlock    the clock and avatar lift away and the wallpaper eases back from its zoom,
 *             handing over to the hero desktop full-screen; its menu bar fills in, the dock
 *             rises
 *   zoom      the desktop zooms out into its place in the hero; the page fades in round it
 *
 * A fresh visit to a shared #section link skips the zoom: the lock screen just fades once
 * loaded. Everything else (reloads, reduced motion too) waits for the click and zooms.
 */
const MIN_MS = 1200; // from page start, so the lock screen doesn't just flash
const MAX_MS = 6000; // slow link: stop waiting, the page works without the clip
const FADE_MS = 650; // lock screen content out + fade (index.html)
const DOCK_MS = 1100; // full-screen desktop: menu bar fills, dock rises, call opens; then the zoom
// ?boot=hold keeps the lock screen up, for working on its design.
const HOLD = new URLSearchParams(window.location.search).get('boot') === 'hold';

const boot = document.getElementById('boot');
const html = document.documentElement;
const later = (ms) => new Promise((r) => setTimeout(r, ms));

if (!boot) {
  html.classList.remove('boot-lock', 'boot-intro');
  setIntro('done');
} else {
  const hint = boot.querySelector('.hint');

  // Steps in order; the hint shows the first one not done yet.
  const steps = [
    { id: 'fonts', p: 0 },
    { id: 'app', p: 0 },
    ...(canAnimate() ? [{ id: 'desk', p: 0 }] : []),
  ];
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  let settled = false; // after this, late download progress no longer moves the ring
  const advance = (id, p) => {
    if (settled) return;
    byId[id].p = p;
    hint.textContent = byId.app.p < 1 ? 'Starting up…' : 'Loading…';
    boot.style.setProperty('--p', steps.reduce((a, s) => a + s.p, 0) / steps.length);
  };

  const fonts = document.fonts.ready.then(() => advance('fonts', 1));
  // Two frames after render(): React has committed and painted.
  const app = new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    advance('app', 1),
  );
  const desk = byId.desk
    ? preloadDesk((loaded, total) => {
        if (total) advance('desk', Math.min(loaded / total, 0.99));
      }, [aboutIdle, skillsIdle]).then(() => advance('desk', 1))
    : Promise.resolve();

  const wait = (ms) => later(Math.max(0, ms - performance.now()));

  let markReady;
  const ready = new Promise((r) => { markReady = r; });

  let unlocked = false;
  const unlock = async () => {
    if (unlocked) return;
    unlocked = true;
    INPUTS.forEach((t) => window.removeEventListener(t, ask));
    const zoom = zoomIntro();
    if (zoom) window.scrollTo(0, 0);
    boot.classList.add('unlocking');

    if (!zoom) {
      html.classList.remove('boot-lock', 'boot-intro');
      setIntro('done');
      // The scroll lock swallowed the browser's jump to a #section link; redo it.
      const target = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) target.scrollIntoView({ behavior: 'instant' });
      await later(FADE_MS);
      boot.remove();
      return;
    }

    await later(FADE_MS);
    boot.remove();
    setIntro('unlock'); // menu bar fills in, dock rises, the call window opens
    await later(DOCK_MS);
    html.classList.replace('boot-lock', 'boot-zoom');
    setIntro('zoom');
    // The page fades in round the desktop as it lands.
    await later(ZOOM_MS * 0.55);
    html.classList.remove('boot-zoom');
    await later(ZOOM_MS * 0.45);
    html.classList.remove('boot-intro');
    setIntro('done');
  };

  // A click (or tap), Enter or Space unlocks (once loaded, if that's still going).
  const INPUTS = ['keydown', 'pointerdown'];
  let asked = false;
  const ask = (e) => {
    if (asked || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
    asked = true;
    INPUTS.forEach((t) => window.removeEventListener(t, ask));
    ready.then(unlock);
  };
  if (!HOLD) INPUTS.forEach((t) => window.addEventListener(t, ask, { passive: true }));

  Promise.race([Promise.all([fonts, app, desk, wait(MIN_MS)]), wait(MAX_MS)]).then(() => {
    settled = true;
    boot.style.setProperty('--p', 1);
    boot.classList.add('ready');
    markReady();
    if (!HOLD && !zoomIntro()) {
      unlock(); // shared #section link: go straight there
      return;
    }
    if (!asked) {
      hint.textContent = matchMedia('(pointer: coarse)').matches ? 'Tap to unlock' : 'Click or press Enter to unlock';
    }
  });
}
