// Static colour field fixed behind the page. Glass surfaces blur and saturate it,
// which is what makes them read as glass. Static on purpose: moving colour under glass
// forces every visible blurred surface to re-blur each frame.
const BLOBS = [
  { className: 'w-[42rem] h-[42rem] -top-40 -right-40', color: 'hsl(222 100% 62% / 0.55)' },
  { className: 'w-[34rem] h-[34rem] top-[45%] -left-48', color: 'hsl(268 90% 62% / 0.40)' },
  { className: 'w-[30rem] h-[30rem] bottom-[-10rem] right-[10%]', color: 'hsl(172 80% 45% / 0.30)' },
];

const Ambient = () => (
  <div className="ambient" aria-hidden>
    {BLOBS.map((b) => (
      <span key={b.className} className={b.className} style={{ background: b.color }} />
    ))}
  </div>
);

export default Ambient;
