import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BASE_CODE, BREAK_CLIP_MS, BREAK_HOLD_MS, FACEPALM_HOLD_MS, MAX_VISIBLE, PAUSE_MS, SAY_MS, STAGES, TERM_SEED, TIMELINE, TOAST_MS,
  keyDelay, outputDelay,
} from './script';

const sleep = (ms, signal) => new Promise((resolve, reject) => {
  const t = setTimeout(resolve, ms);
  signal.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason); }, { once: true });
});

const TERM_KINDS = new Set(['cmd', 'success', 'error', 'info', 'muted', 'spin']);

let uid = 0;
const seedTerm = () => TERM_SEED.map((l) => ({ ...l, id: uid++ }));
const baseCode = () => BASE_CODE.map((l) => ({ ...l, kind: 'base' }));

// Final frame for reduced motion: every window in its end state, nothing moving.
const finalState = () => {
  const code = baseCode();
  for (const ev of TIMELINE) {
    if (ev.kind === 'type') {
      const at = ev.after ? code.findIndex((l) => l.key === ev.after) + 1 : code.length;
      code.splice(at, 0, { key: ev.key, text: ev.text, kind: ev.after ? 'add' : 'base' });
    }
    if (ev.kind === 'strike') code.find((l) => l.key === ev.key).kind = 'del';
  }
  const term = TIMELINE.filter((e) => TERM_KINDS.has(e.kind)).slice(-MAX_VISIBLE)
    .map((e) => ({ text: e.text, type: e.kind, id: uid++ }));
  return { code, term };
};

/**
 * Plays the day TIMELINE in a loop and exposes what the desktop and each window show.
 * - Switching apps: a new step of the day goes through Mission Control (`mode`
 *   'mission': all windows zoom out, the next is picked, it zooms back in); a hop inside
 *   a step goes through the ⌘-Tab switcher (`hud`).
 * - `active` false (off-screen) or `paused` true holds playback at the next step.
 * - Keystrokes never touch React state: the terminal draft is written to `termDraftRef`
 *   as text, and the editor line being typed is fully rendered but clipped to `n`ch
 *   through `codeDraftRef` (monospace, so 1ch is one character).
 * - With `reduceMotion`, shows the finished day as a static frame.
 * - Break: the character leads, the screen follows. The script cues the break
 *   (`brk.cue`), then waits for the character to report 'started' (or 'none' when it has no
 *   clip to play) before locking the screen, and for 'out' (he's putting the mug down)
 *   before unlocking it. Every wait is pause-aware and capped, so a missing signal can only
 *   shorten the break, never hang the day.
 */
export const useDayScript = ({ active = true, paused = false, reduceMotion = false } = {}) => {
  // Off-screen and paused (the pause button) both hold the script.
  const running = active && !paused;
  const termDraftRef = useRef(null);
  const codeDraftRef = useRef(null);

  const [app, setApp] = useState('meet');
  const [mode, setMode] = useState('normal'); // normal | mission
  const [hud, setHud] = useState(null); // app key highlighted in the ⌘-Tab switcher
  const [opened, setOpened] = useState(['meet']);
  const [toasts, setToasts] = useState([]);
  const [stage, setStage] = useState(0);
  const [finished, setFinished] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [termLines, setTermLines] = useState(seedTerm);
  const [termTyping, setTermTyping] = useState(false);

  const [code, setCode] = useState(baseCode);
  const [codeTyping, setCodeTyping] = useState(null); // { text, after } while a line is typed

  const [review, setReview] = useState(0);
  const [speaker, setSpeaker] = useState(null);
  const [caption, setCaption] = useState(null);

  const [breakCue, setBreakCue] = useState(false);
  const [lock, setLock] = useState(null); // null | 'locked' | 'leaving'
  const [lockToast, setLockToast] = useState(null);
  const [lockMs, setLockMs] = useState(BREAK_HOLD_MS); // how long the lock should last
  const breakSignal = useRef(null);
  const signalBreak = useCallback((s) => { breakSignal.current = s; }, []);

  const activeRef = useRef(running);
  const resumeRef = useRef(null);
  useEffect(() => {
    activeRef.current = running;
    if (running && resumeRef.current) {
      resumeRef.current();
      resumeRef.current = null;
    }
  }, [running]);

  useEffect(() => {
    if (reduceMotion) {
      const end = finalState();
      setCode(end.code);
      setTermLines(end.term);
      setReview(4);
      setApp('term');
      setOpened(['meet', 'code', 'term', 'web']);
      setStage(STAGES.length - 1);
      setFinished(true);
      return undefined;
    }

    const ac = new AbortController();
    const gate = () => (activeRef.current ? null : new Promise((r) => { resumeRef.current = r; }));
    const wait = async (ms) => {
      await sleep(ms, ac.signal);
      await gate();
    };
    // Poll for a break signal from the character; the clock only runs while playing.
    const until = async (wanted, maxMs) => {
      for (let t = 0; t < maxMs; t += 100) {
        if (wanted.includes(breakSignal.current)) return breakSignal.current;
        await wait(100);
      }
      return 'timeout';
    };
    const pushTerm = (line) =>
      setTermLines((prev) => [...prev.slice(-(MAX_VISIBLE - 1)), { ...line, id: uid++ }]);

    let current = 'meet';
    let currentStage = 0;
    const focus = async (next, stageOf) => {
      const newStep = stageOf !== currentStage;
      currentStage = stageOf;
      if (next === current) return;
      current = next;
      setOpened((o) => (o.includes(next) ? o : [...o, next]));
      if (newStep) {
        setMode('mission');
        await wait(750);
        setApp(next); // picked: highlight moves to it
        await wait(650);
        setMode('normal');
        await wait(700);
      } else {
        setHud(next);
        await wait(650);
        setApp(next);
        await wait(250);
        setHud(null);
        await wait(350);
      }
    };
    const notify = (ev) => {
      const id = uid++;
      setToasts((t) => [...t, { id, app: ev.app, title: ev.title, text: ev.text }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), TOAST_MS);
    };

    const typeTerm = async (cmd) => {
      await wait(260); // think before typing
      setTermTyping(true);
      for (let n = 1; n <= cmd.length; n++) {
        if (termDraftRef.current) termDraftRef.current.textContent = cmd.slice(0, n);
        await wait(keyDelay(cmd[n - 1]));
      }
      await wait(200); // Enter
      if (termDraftRef.current) termDraftRef.current.textContent = '';
      setTermTyping(false);
      pushTerm({ text: cmd, type: 'cmd' });
    };

    const typeCode = async (ev) => {
      setCodeTyping({ key: ev.key, text: ev.text, after: ev.after });
      await wait(220);
      // Leading indentation goes in at once, like an editor's auto-indent.
      const indent = ev.text.length - ev.text.trimStart().length;
      for (let n = indent; n <= ev.text.length; n++) {
        if (codeDraftRef.current) codeDraftRef.current.style.width = `${n}ch`;
        if (n > indent) await wait(keyDelay(ev.text[n - 1]) * 0.85);
      }
      await wait(160);
      setCode((prev) => {
        const next = [...prev];
        const at = ev.after ? next.findIndex((l) => l.key === ev.after) + 1 : next.length;
        next.splice(at, 0, { key: ev.key, text: ev.text, kind: ev.after ? 'add' : 'base' });
        return next;
      });
      setCodeTyping(null);
    };

    (async () => {
      await wait(150); // start straight in the call: no dead air
      for (;;) {
        let prevType = null;
        for (const ev of TIMELINE) {
          if (ev.kind === 'break') {
            currentStage = ev.stage;
            setStage(ev.stage);
            breakSignal.current = null;
            setBreakCue(true);
            const got = await until(['started', 'none'], 12000);
            setLockMs(got === 'started' ? BREAK_CLIP_MS : BREAK_HOLD_MS);
            setLock('locked');
            await wait(1100);
            setLockToast({ ...ev.toast, id: uid++ });
            if (got === 'started') await until(['out'], 9000);
            else await wait(BREAK_HOLD_MS - 1100);
            setLock('leaving');
            setBreakCue(false);
            await wait(450);
            setLock(null);
            setLockToast(null);
            continue;
          }
          if (ev.kind === 'notify') {
            notify(ev);
            await wait(350);
            continue;
          }
          await focus(ev.app, ev.stage);
          setStage(ev.stage);

          if (ev.kind === 'say') {
            setSpeaker(ev.who);
            setCaption({ who: ev.who, text: ev.text, id: uid++ });
            await wait(SAY_MS);
          } else if (ev.kind === 'type') {
            await typeCode(ev);
          } else if (ev.kind === 'strike') {
            await wait(300);
            setCode((prev) => prev.map((l) => (l.key === ev.key ? { ...l, kind: 'del' } : l)));
            await wait(350);
          } else if (ev.kind === 'review') {
            setReview(ev.step);
            await wait(ev.hold);
          } else if (ev.kind === 'cmd') {
            await typeTerm(ev.text);
          } else {
            await wait(outputDelay(prevType));
            if (ev.kind === 'error') breakSignal.current = null;
            pushTerm({ text: ev.text, type: ev.kind });
            // Failed test: hold it on screen until he facepalms, and fix it as his hand
            // comes down. 'none' (no character) moves straight on.
            if (ev.kind === 'error' && (await until(['facepalm', 'none'], 12000)) === 'facepalm') {
              await wait(FACEPALM_HOLD_MS);
            }
          }
          if (TERM_KINDS.has(ev.kind)) prevType = ev.kind;
          if (ev.app !== 'meet') setSpeaker(null);
        }

        // Day done: he does the fist pump and stretches; the next day starts once he's back
        // at the keys ('rested'), or straight away when there's no character ('none').
        breakSignal.current = null;
        setFinished(true);
        await wait(PAUSE_MS);
        await until(['rested', 'none'], 20000);
        setResetting(true);
        await wait(500);
        setTermLines(seedTerm());
        setCode(baseCode());
        setReview(0);
        setCaption(null);
        setOpened([current]);
        setStage(0);
        setFinished(false);
        setResetting(false);
      }
    })().catch(() => {}); // aborted on unmount

    return () => ac.abort();
  }, [reduceMotion]);

  return {
    app, mode, hud, opened, toasts, stage, finished, resetting,
    term: { draftRef: termDraftRef, lines: termLines, typing: termTyping, finished, resetting },
    code: { draftRef: codeDraftRef, lines: code, typing: codeTyping },
    web: { review, merged: stage === STAGES.length - 1 && (finished || termLines.some((l) => l.text.startsWith('✓ merged'))) },
    meet: { speaker, caption },
    brk: { cue: breakCue, lock, ms: lockMs, toast: lockToast, signal: signalBreak },
  };
};
