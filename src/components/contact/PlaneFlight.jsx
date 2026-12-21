import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Send } from 'lucide-react';

// The send button's paper plane taking off: a short dip back, then a climbing curve up
// and out past the top-right of the viewport, nose along the path, leaving a dotted
// trail that fades once it's gone. Fixed overlay, so it can leave the section.
// `from` is the icon's rect at launch. Driven by rAF so every frame is exact.
const DIP_MS = 260;
const FLY_MS = 1500;
const FADE_MS = 500;

const bez = (a, b, c, d, t) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};
const easeOut = (t) => 1 - (1 - t) ** 3;

const PlaneFlight = ({ from, onDone }) => {
  const planeRef = useRef(null);
  const trailRef = useRef(null);
  const svgRef = useRef(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const size = from.width;
    const x0 = from.left + size / 2;
    const y0 = from.top + size / 2;
    const vw = window.innerWidth;
    // Curve from the dip point, out low to the right, then up and off screen.
    const dip = { x: x0 - 16, y: y0 + 12 };
    const p1 = { x: x0 + 220, y: y0 + 50 };
    const p2 = { x: x0 + 420, y: y0 - 260 };
    const p3 = { x: vw + 120, y: -160 };
    const points = [];
    let start = 0;
    let frame = 0;

    const place = (x, y, angle, scale) => {
      // The icon's nose points up-right (-45deg); turn it to face the direction of travel.
      planeRef.current.style.transform =
        `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${angle + 45}deg) scale(${scale})`;
    };

    const tick = (now) => {
      if (!start) start = now;
      const ms = now - start;
      if (ms < DIP_MS) {
        const k = easeOut(ms / DIP_MS);
        place(x0 + (dip.x - x0) * k, y0 + (dip.y - y0) * k, -45 - 10 * k, 1 - 0.15 * k);
      } else if (ms < DIP_MS + FLY_MS) {
        const t = ((ms - DIP_MS) / FLY_MS) ** 1.5; // accelerating
        const x = bez(dip.x, p1.x, p2.x, p3.x, t);
        const y = bez(dip.y, p1.y, p2.y, p3.y, t);
        const e = Math.min(t + 0.01, 1);
        const angle = (Math.atan2(bez(dip.y, p1.y, p2.y, p3.y, e) - y, bez(dip.x, p1.x, p2.x, p3.x, e) - x) * 180) / Math.PI;
        place(x, y, angle, 0.85 + Math.sin(Math.min(t * 1.6, 1) * Math.PI) * 0.75 + t * 0.4);
        points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        trailRef.current.setAttribute('points', points.join(' '));
      } else if (ms < DIP_MS + FLY_MS + FADE_MS) {
        planeRef.current.style.opacity = '0';
        svgRef.current.style.opacity = String(1 - (ms - DIP_MS - FLY_MS) / FADE_MS);
      } else {
        doneRef.current();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from]);

  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">
      <svg ref={svgRef} className="absolute inset-0 h-full w-full overflow-visible">
        <polyline
          ref={trailRef}
          fill="none"
          className="stroke-primary"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="1 9"
        />
      </svg>
      <div
        ref={planeRef}
        className="absolute left-0 top-0 text-primary drop-shadow-[0_6px_10px_hsl(var(--primary)/0.45)]"
        style={{
          width: from.width,
          height: from.height,
          transform: `translate(${from.left}px, ${from.top}px)`,
        }}
      >
        <Send size={from.width} strokeWidth={2.2} />
      </div>
    </div>,
    document.body,
  );
};

export default PlaneFlight;
