import { useEffect, useRef } from 'react';
import { SkillIcon } from './skillIcons';

/*
 * Skills as a slowly turning globe. Plain DOM, no WebGL:
 * - Chips sit on a Fibonacci sphere (even spacing). Each frame one 3x3 rotation matrix is
 *   applied to every point, and each chip gets a 2D translate + scale + opacity from its depth.
 * - Two faint rings take the same rotation as a CSS matrix3d, so the sphere reads as 3D.
 * - The pointer steers the spin; dragging throws it, with inertia. Pauses off-screen and in
 *   background tabs; reduced motion gets a single still frame.
 * `highlight` (a group name or null) dims every chip outside that group and turns the globe
 * until that group's centre faces the viewer (auto-spin stops while a group is in focus).
 */

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const AUTO = { x: -0.06, y: 0.22 }; // rad/s when nobody is touching it

const fibonacci = (n) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r];
  });

// Row-major 3x3 helpers. Screen axes: x right, y down, z toward the viewer (same as CSS).
const mul = (a, b) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return o;
};
const rotX = (t) => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
// Rotation by t around the unit axis (x, y, z) (Rodrigues).
const rotAxis = (x, y, z, t) => {
  const c = Math.cos(t), s = Math.sin(t), C = 1 - c;
  return [
    c + x * x * C, x * y * C - z * s, x * z * C + y * s,
    y * x * C + z * s, c + y * y * C, y * z * C - x * s,
    z * x * C - y * s, z * y * C + x * s, c + z * z * C,
  ];
};

// Re-orthonormalise now and then so float error never skews the sphere.
const tidy = (m) => {
  const a = [m[0], m[3], m[6]];
  const len = Math.hypot(...a);
  const x = a.map((v) => v / len);
  let b = [m[1], m[4], m[7]];
  const d = x[0] * b[0] + x[1] * b[1] + x[2] * b[2];
  b = b.map((v, i) => v - d * x[i]);
  const lb = Math.hypot(...b);
  const y = b.map((v) => v / lb);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
};

const SkillSphere = ({ items, highlight = null, className = '' }) => {
  const wrapRef = useRef(null);
  const ringRef = useRef(null);
  const chipRefs = useRef([]);
  const highlightRef = useRef(highlight);
  const redrawRef = useRef(() => {});

  useEffect(() => {
    highlightRef.current = highlight;
    redrawRef.current();
  }, [highlight]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Same evenly spaced points, handed out by longitude: items arrive grouped, so each group
    // becomes one wedge of the globe that can be turned to face the viewer as a whole.
    const pts = fibonacci(items.length).sort((a, b) => Math.atan2(a[2], a[0]) - Math.atan2(b[2], b[0]));
    // Each group's centre on the sphere (unit vector), to turn toward the viewer on focus.
    const centres = {};
    items.forEach((it, i) => {
      const c = (centres[it.group] ??= [0, 0, 0]);
      for (let k = 0; k < 3; k++) c[k] += pts[i][k];
    });
    Object.values(centres).forEach((c) => {
      const l = Math.hypot(...c) || 1;
      for (let k = 0; k < 3; k++) c[k] /= l;
    });

    let R = mul(rotX(-0.35), rotY(0.4));
    let radius = 0;
    const vel = { ...AUTO };
    const target = { ...AUTO };
    let dragging = null;
    let raf = 0;
    let last = 0;
    let frames = 0;
    let onScreen = false;

    const draw = () => {
      const hl = highlightRef.current;
      for (let i = 0; i < pts.length; i++) {
        const el = chipRefs.current[i];
        if (!el) continue;
        const [px, py, pz] = pts[i];
        const x = (R[0] * px + R[1] * py + R[2] * pz) * radius;
        const y = (R[3] * px + R[4] * py + R[5] * pz) * radius;
        const z = R[6] * px + R[7] * py + R[8] * pz;
        const depth = (z + 1) / 2; // 0 back … 1 front
        const base = 0.22 + 0.78 * depth;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.62 + 0.48 * depth).toFixed(3)})`;
        // Highlighted group: never fainter than 0.6, even on the far side. Others fade right back.
        const alpha = !hl ? base : items[i].group === hl ? Math.max(0.6, base) : base * 0.18;
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(Math.round(depth * 100));
      }
      if (ringRef.current) {
        // CSS matrix3d is column-major.
        ringRef.current.style.transform = `matrix3d(${R[0]},${R[3]},${R[6]},0,${R[1]},${R[4]},${R[7]},0,${R[2]},${R[5]},${R[8]},0,0,0,0,1)`;
      }
    };
    redrawRef.current = draw;

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      const focus = !dragging && centres[highlightRef.current];
      if (!dragging) {
        const k = Math.min(1, dt * 2.5);
        const goal = focus ? { x: 0, y: 0 } : target;
        vel.x += (goal.x - vel.x) * k;
        vel.y += (goal.y - vel.y) * k;
      }
      R = mul(rotY(vel.y * dt), mul(rotX(vel.x * dt), R));
      if (focus) {
        // Where the group's centre is now; swing it toward the viewer (0, 0, 1).
        const [cx, cy, cz] = focus;
        const vx = R[0] * cx + R[1] * cy + R[2] * cz;
        const vy = R[3] * cx + R[4] * cy + R[5] * cz;
        const vz = R[6] * cx + R[7] * cy + R[8] * cz;
        const angle = Math.acos(Math.max(-1, Math.min(1, vz)));
        const len = Math.hypot(vx, vy);
        if (angle > 0.002 && len > 1e-6) {
          // axis = v × z, normalised
          R = mul(rotAxis(vy / len, -vx / len, 0, angle * Math.min(1, dt * 3)), R);
        }
      }
      if (++frames % 240 === 0) R = tidy(R);
      draw();
    };

    const run = (on) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (on && !reduce) raf = requestAnimationFrame(tick);
    };
    const sync = () => run(onScreen && document.visibilityState === 'visible');

    const ro = new ResizeObserver(([e]) => {
      radius = e.contentRect.width * 0.38;
      draw();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    io.observe(wrap);
    document.addEventListener('visibilitychange', sync);

    // Hover steers the spin toward the pointer; leaving hands it back to the slow auto-spin.
    const steer = (e) => {
      if (dragging || e.pointerType !== 'mouse') return;
      const r = wrap.getBoundingClientRect();
      target.y = ((e.clientX - r.left) / r.width - 0.5) * 1.4;
      target.x = -((e.clientY - r.top) / r.height - 0.5) * 1.4;
    };
    const release = () => { target.x = AUTO.x; target.y = AUTO.y; };

    const down = (e) => {
      if (reduce) return;
      dragging = { x: e.clientX, y: e.clientY, t: performance.now() };
      wrap.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!dragging) return steer(e);
      const now = performance.now();
      const dx = e.clientX - dragging.x;
      const dy = e.clientY - dragging.y;
      const dt = Math.max((now - dragging.t) / 1000, 0.008);
      const ay = dx / radius;
      const ax = -dy / radius;
      R = mul(rotY(ay), mul(rotX(ax), R));
      vel.x = Math.max(-4, Math.min(4, ax / dt));
      vel.y = Math.max(-4, Math.min(4, ay / dt));
      dragging = { x: e.clientX, y: e.clientY, t: now };
      draw();
    };
    const up = () => { dragging = null; release(); };

    wrap.addEventListener('pointerdown', down);
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerup', up);
    wrap.addEventListener('pointercancel', up);
    wrap.addEventListener('pointerleave', release);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      wrap.removeEventListener('pointerdown', down);
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerup', up);
      wrap.removeEventListener('pointercancel', up);
      wrap.removeEventListener('pointerleave', release);
      redrawRef.current = () => {};
    };
  }, [items]);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={`relative aspect-square w-full select-none touch-pan-y cursor-grab active:cursor-grabbing ${className}`}
    >
      {/* Soft core glow + silhouette */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,hsl(var(--primary)/0.14),transparent)]" />
      <div className="absolute inset-[12%] rounded-full ring-1 ring-foreground/[0.07]" />

      {/* Rings that turn with the globe */}
      <div className="absolute inset-[12%] [transform-style:preserve-3d]">
        <div ref={ringRef} className="absolute inset-0 [transform-style:preserve-3d]">
          <div className="absolute inset-0 rounded-full border border-foreground/[0.08] [transform:rotateX(90deg)]" />
          <div className="absolute inset-0 rounded-full border border-foreground/[0.06] [transform:rotateY(90deg)]" />
        </div>
      </div>

      {items.map((item, i) => (
        <span
          key={item.name}
          ref={(el) => { chipRefs.current[i] = el; }}
          className="skill-chip absolute left-1/2 top-1/2 flex items-center gap-1.5 whitespace-nowrap rounded-full p-1.5 sm:pl-2 sm:pr-3 sm:py-1 text-[13px] text-foreground/90 will-change-transform"
          data-group={item.group}
        >
          <SkillIcon name={item.name} size={15} />
          {/* Icon-only on phones; the list below the globe carries the names. */}
          <span className="hidden sm:inline">{item.name}</span>
        </span>
      ))}
    </div>
  );
};

export default SkillSphere;
