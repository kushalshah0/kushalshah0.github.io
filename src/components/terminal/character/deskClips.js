import focusWebm from '../../../assets/dev-desk/focus.webm';
import thinkWebm from '../../../assets/dev-desk/think.webm';
import celebrateWebm from '../../../assets/dev-desk/celebrate.webm';
import shadesWebm from '../../../assets/dev-desk/shades.webm';

/*
 * The desk clips, and a cache of fully downloaded copies (blob URLs) for DevDesk to play.
 * The boot loader (src/boot.js) waits for the typing loop; the reactions then download one
 * at a time in the background (parallel downloads starve each other on a slow link), and
 * DevDesk only cuts to a reaction once its whole file is here, so nothing stalls mid-clip.
 */

export { focusWebm };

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
export const HAS_BREAK = BREAK_CLIPS.every((c) => c.src);
// Optional one-shots, also picked up when their files exist.
const EXTRA_FILES = import.meta.glob('../../../assets/dev-desk/{facepalm,stretch}.webm', {
  eager: true, query: '?url', import: 'default',
});
const EXTRA_CLIPS = ['facepalm', 'stretch']
  .map((key) => ({ key, src: EXTRA_FILES[`../../../assets/dev-desk/${key}.webm`] }))
  .filter((c) => c.src);
export const HAS_STRETCH = EXTRA_CLIPS.some((c) => c.key === 'stretch');

// Download order = how soon each is likely needed.
export const ONE_SHOTS = [
  { key: 'think', src: thinkWebm },
  { key: 'celebrate', src: celebrateWebm },
  ...EXTRA_CLIPS,
  ...(HAS_BREAK ? BREAK_CLIPS : []),
  { key: 'shades', src: shadesWebm },
];

const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
// Safari can't draw VP9 alpha, so it gets the still. Reduced motion still plays the clips,
// on purpose: the character is the point of the site.
export const canAnimate = () =>
  typeof window !== 'undefined' &&
  !isSafari();

const blobs = new Map(); // clip src -> blob URL
const subs = new Set();
export const cachedSrc = (src) => blobs.get(src);
export const onCached = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};

const download = async (src, onBytes) => {
  const res = await fetch(src);
  if (!res.ok || !res.body) throw new Error(`${res.status} ${src}`);
  const total = Number(res.headers.get('content-length')) || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onBytes?.(loaded, total);
  }
  blobs.set(src, URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })));
  subs.forEach((fn) => fn());
};

// Into the HTTP cache only (no blob), for clips other sections play from the network.
const warm = async (src) => {
  const res = await fetch(src, { priority: 'low' });
  await res.arrayBuffer();
};

// Resolves when the typing loop is here (the loader waits on that); the reactions follow,
// then `later` (the section presenters), so they're cached before anyone scrolls to them.
// A failed clip is skipped: DevDesk plays from the network or keeps typing instead.
let started;
export const preloadDesk = (onBytes, later = []) => {
  if (!canAnimate()) return Promise.resolve();
  if (started) return started;
  started = download(focusWebm, onBytes).catch(() => {});
  started.then(async () => {
    for (const { src } of ONE_SHOTS) await download(src).catch(() => {});
    for (const src of later) await warm(src).catch(() => {});
  });
  return started;
};
