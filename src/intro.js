import { useSyncExternalStore } from 'react';

/*
 * The opening, shared by src/boot.js (drives it) and the hero desktop (reacts to it):
 *
 *   lock    lock screen up (index.html #boot) while the site loads; the desktop shows its
 *           locked look and the day script waits
 *   unlock  lock screen gone: the menu bar fills in, the dock rises, the call window opens
 *   zoom    the full-screen desktop zooms out into its place in the hero
 *   done    normal page; the day starts
 *
 * The zoom only plays when index.html set `boot-intro` on <html> (first visit this
 * session, no #hash link, motion allowed); otherwise lock goes straight to done.
 */
let phase = document.documentElement.classList.contains('boot-lock') ? 'lock' : 'done';
const subs = new Set();

export const ZOOM_MS = 1300;
export const zoomIntro = () => document.documentElement.classList.contains('boot-intro');
export const setIntro = (next) => {
  phase = next;
  subs.forEach((fn) => fn());
};
const subscribe = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};
export const useIntro = () => useSyncExternalStore(subscribe, () => phase);
