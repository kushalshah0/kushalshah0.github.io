import { useEffect, useState } from 'react';

/*
 * Counts up to `value` once `start` turns true. Years (4 digits) count from a few years
 * back rather than from 0, so they read as a date ticking forward. Reduced motion shows
 * the final value straight away.
 */
export const useCountUp = (value, start, duration = 1100) => {
  const from = value >= 1000 ? value - 8 : 0;
  const [n, setN] = useState(from);

  useEffect(() => {
    if (!start) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value);
      return undefined;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      const eased = 1 - (1 - k) ** 3;
      setN(Math.round(from + (value - from) * eased));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [start, value, from, duration]);

  return n;
};
