/*
 * One working day, played on a loop by useDayScript on a small desktop: standup in a
 * call, code the feature, take a short coffee break, test it (one test fails, fix it), get the PR reviewed in the
 * browser, ship it. The feature is real: chunked uploads for TeleVault.
 *
 * Every event names the app it happens in. Moving to a new step of the day goes through
 * Mission Control (all windows zoom out, the next one zooms in); a quick hop inside a
 * step uses the ⌘-Tab switcher. Lines stay <= ~44 chars so nothing wraps.
 */

export const STAGES = [
  { label: 'Standup', time: '09:30' },
  { label: 'Code',    time: '10:15' },
  { label: 'Break',   time: '12:45' },
  { label: 'Test',    time: '13:40' },
  { label: 'Review',  time: '15:10' },
  { label: 'Ship',    time: '17:05' },
];
export const DONE_TIME = '17:20';

// Dock order. `name` shows in the menu bar, Mission Control and the switcher.
export const APPS = [
  { key: 'meet', name: 'Teams' },
  { key: 'code', name: 'Code' },
  { key: 'term', name: 'Terminal' },
  { key: 'web',  name: 'Chrome' },
];

// Wallpaper per step: morning light to evening.
export const WALLPAPERS = [
  'linear-gradient(140deg, #fde4cf 0%, #cfe3ff 55%, #a9c8ff 100%)',
  'linear-gradient(140deg, #d6ecff 0%, #a8ccff 50%, #8fb4ff 100%)',
  'linear-gradient(140deg, #fff1d6 0%, #ffd3a8 45%, #c9a9f0 100%)',
  'linear-gradient(140deg, #c7e3ff 0%, #9fc3f7 45%, #b9b3f5 100%)',
  'linear-gradient(140deg, #ffd9b0 0%, #f6b8a8 45%, #b7a6f2 100%)',
  'linear-gradient(140deg, #f7a98b 0%, #b07cd8 50%, #4d4fa8 100%)',
];

export const PEOPLE = [
  { key: 'pm',  name: 'Product', initials: 'PM', tint: 'from-violet-400/40 to-fuchsia-400/20' },
  { key: 'be',  name: 'Backend', initials: 'BE', tint: 'from-sky-400/40 to-cyan-400/20' },
  { key: 'qa',  name: 'QA',      initials: 'QA', tint: 'from-amber-400/40 to-orange-400/20' },
  { key: 'me',  name: 'Kushal',  initials: 'KS', tint: 'from-emerald-400/40 to-teal-400/20' },
];

// The editor starts with these; `key`s let later steps point at a line.
export const BASE_CODE = [
  { key: 'imp',  text: "import { sendChunk, retry } from './api';" },
  { key: 'b1',   text: '' },
  { key: 'size', text: 'const CHUNK = 8 * 1024 * 1024; // 8 MB' },
  { key: 'b2',   text: '' },
  { key: 'fn',   text: 'export async function upload(file) {' },
  { key: 'tot',  text: '  const total = Math.ceil(file.size / CHUNK);' },
];

// Enough history to fill the window from the first frame, like a terminal that's been open
// all morning. Keep it at MAX_VISIBLE lines.
export const TERM_SEED = [
  { text: 'Last login: Tue 08:58 on ttys001', type: 'muted' },
  { text: 'cd ~/televault', type: 'cmd' },
  { text: 'git switch -c feat/chunked-uploads', type: 'cmd' },
  { text: "Switched to branch 'feat/chunked-uploads'", type: 'muted' },
  { text: 'git pull --rebase origin main', type: 'cmd' },
  { text: 'Already up to date.', type: 'muted' },
  { text: 'npm ci', type: 'cmd' },
  { text: 'added 412 packages in 6s', type: 'muted' },
  { text: '✓ found 0 vulnerabilities', type: 'success' },
];

// kinds: notify (toast, stays in the current app) · say (call caption) · break (lock screen)
//        type (editor line) · strike (mark a line removed) · review (PR page step)
//        cmd/success/error/info/muted/spin (terminal)
export const TIMELINE = [
  // Standup
  { stage: 0, kind: 'notify', app: 'meet', title: 'Calendar', text: 'Daily standup · now' },
  { stage: 0, app: 'meet', kind: 'say', who: 'pm', text: 'Morning! Quick round, then we split.' },
  { stage: 0, app: 'meet', kind: 'say', who: 'be', text: 'Upload API is merged. Chunks next?' },
  { stage: 0, app: 'meet', kind: 'say', who: 'qa', text: 'Staging regression pass is all green.' },
  { stage: 0, app: 'meet', kind: 'say', who: 'me', text: 'Taking chunked uploads for TeleVault.' },
  { stage: 0, app: 'meet', kind: 'say', who: 'pm', text: 'Nice. Ping me when the PR is up.' },
  // Code
  { stage: 1, app: 'code', kind: 'type', key: 'for',  text: '  for (let i = 0; i < total; i++) {' },
  { stage: 1, app: 'code', kind: 'type', key: 'part', text: '    const part = slice(file, i, CHUNK);' },
  { stage: 1, app: 'code', kind: 'type', key: 'send', text: '    await sendChunk(part, i, total);' },
  { stage: 1, app: 'code', kind: 'type', key: 'c1',   text: '  }' },
  { stage: 1, app: 'code', kind: 'type', key: 'c2',   text: '}' },
  // Break: he leans back with coffee and the phone, the screen locks. Waits for the
  // character's clips (see useDayScript), so the screen and the clips stay in step.
  { stage: 2, kind: 'break', toast: { app: 'web', title: 'GitHub', text: 'Backend merged #41 · nice work' } },
  // Test: one fails, ⌘-Tab to the editor to fix it, back to run again, open the PR
  { stage: 3, app: 'term', kind: 'cmd',     text: 'npx vitest run upload' },
  { stage: 3, app: 'term', kind: 'spin',    text: 'running 14 tests' },
  { stage: 3, app: 'term', kind: 'error',   text: '✗ retries a dropped chunk' },
  { stage: 3, app: 'term', kind: 'muted',   text: 'Tests  1 failed | 13 passed' },
  { stage: 3, app: 'code', kind: 'strike',  key: 'send' },
  { stage: 3, app: 'code', kind: 'type',    key: 'fix', after: 'send', text: '    await retry(() => sendChunk(part, i));' },
  { stage: 3, app: 'term', kind: 'cmd',     text: 'npx vitest run upload' },
  { stage: 3, app: 'term', kind: 'spin',    text: 'running 14 tests' },
  { stage: 3, app: 'term', kind: 'success', text: '✓ Tests  14 passed (14)' },
  { stage: 3, app: 'term', kind: 'cmd',     text: 'gh pr create --fill' },
  { stage: 3, app: 'term', kind: 'muted',   text: '↳ PR #42 opened → main' },
  // Review, on the PR page
  { stage: 4, app: 'web', kind: 'review', step: 1, hold: 1300 }, // checks pass
  { stage: 4, kind: 'notify', app: 'web', title: 'GitHub', text: 'Backend commented on #42' },
  { stage: 4, app: 'web', kind: 'review', step: 2, hold: 2300 }, // comment
  { stage: 4, app: 'web', kind: 'review', step: 3, hold: 1600 }, // my reply
  { stage: 4, app: 'web', kind: 'review', step: 4, hold: 1700 }, // approved
  // Ship
  { stage: 5, app: 'term', kind: 'cmd',     text: 'gh pr merge 42 --squash' },
  { stage: 5, app: 'term', kind: 'success', text: '✓ merged into main' },
  { stage: 5, app: 'term', kind: 'cmd',     text: 'vercel --prod' },
  { stage: 5, app: 'term', kind: 'spin',    text: 'building · 1,912 modules' },
  { stage: 5, app: 'term', kind: 'success', text: '✓ Live → televault.vercel.app' },
  { stage: 5, kind: 'notify', app: 'term', title: 'Vercel', text: 'Deployment ready · production' },
  { stage: 5, app: 'term', kind: 'info',    text: 'p95 128ms · error rate 0.02%' },
];

export const PR = {
  title: 'feat: chunked uploads with retry',
  number: 42,
  branch: 'feat/chunked-uploads',
  url: 'github.com/kushalshah0/TeleVault/pull/42',
  checks: 'lint · test · build',
  comment: { who: 'Backend', text: 'Back off between retries?' },
  reply: { who: 'Kushal', text: 'Done: exponential, 3 tries.' },
};

// Lines kept in the terminal log: 9 + the prompt line fill the window exactly.
export const MAX_VISIBLE = 9;
export const PAUSE_MS = 3600;
export const SAY_MS = 2100;
export const TOAST_MS = 3200;
// Break with no character clip to follow (phones, tablets, Safari, reduced motion, or the
// clips not loaded): how long the lock screen stays up.
export const BREAK_HOLD_MS = 3800;
// With the clips: from his 'started' (1.6 s into break-in, 5.1 s long) through the 4.5 s
// sip loop to 'out'. Only sets how long the lock screen's ring takes to fill.
export const BREAK_CLIP_MS = 8000;
// From the start of his facepalm clip to the palm on his forehead and back down a little.
export const FACEPALM_HOLD_MS = 4200;

// Human-ish typing: uneven keystrokes, a longer beat after spaces and symbols.
export const keyDelay = (ch) => 18 + Math.random() * 32 + (/[\s\-/.(]/.test(ch) ? 30 : 0);

// How long the "machine" takes before printing the next terminal line.
export const outputDelay = (prevType) =>
  prevType === 'spin' ? 1300 : prevType === 'cmd' ? 340 : 160 + Math.random() * 160;
