import { useEffect, useState } from 'react';

const KEY = 'latest-push-v1';
const TTL = 30 * 60 * 1000;

const ago = (iso) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
};

/**
 * My latest public push on GitHub: { repo, message, url, when } or null.
 * Public API, no token; cached in sessionStorage for 30 min so a visit costs at most one
 * request. Any failure (rate limit, offline, no public pushes) just returns null.
 */
export const useLatestPush = (user) => {
  const [push, setPush] = useState(() => {
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY));
      return c && Date.now() - c.at < TTL ? c.push : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (push) return undefined;
    const ac = new AbortController();
    fetch(`https://api.github.com/users/${user}/events/public?per_page=30`, { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((events) => {
        const ev = events.find((e) => e.type === 'PushEvent' && e.payload?.commits?.length);
        if (!ev) return;
        const commit = ev.payload.commits.at(-1);
        const p = {
          repo: ev.repo.name.split('/')[1],
          message: commit.message.split('\n')[0],
          url: `https://github.com/${ev.repo.name}/commit/${commit.sha}`,
          at: ev.created_at,
        };
        sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), push: p }));
        setPush(p);
      })
      .catch(() => {});
    return () => ac.abort();
  }, [user, push]);

  return push && { ...push, when: ago(push.at) };
};
