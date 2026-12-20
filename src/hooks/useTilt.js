import { useEffect, useRef } from 'react';

// Writes pointer position to CSS vars (--rx/--ry tilt, --gx/--gy glare) on the host element.
// No React state, so no re-renders; CSS does the transform. Skipped on touch and reduced motion.
export const useTilt = (maxDeg = 6) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    let frame = 0;
    const set = (k, v) => el.style.setProperty(k, v);

    const move = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        set('--ry', `${(x - 0.5) * 2 * maxDeg}deg`);
        set('--rx', `${(0.5 - y) * 2 * maxDeg}deg`);
        set('--gx', `${x * 100}%`);
        set('--gy', `${y * 100}%`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      set('--rx', '0deg');
      set('--ry', '0deg');
    };

    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [maxDeg]);

  return ref;
};
