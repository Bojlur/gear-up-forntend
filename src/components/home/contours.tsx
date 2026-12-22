/** Topographic contour lines around one summit. Pure decoration, drawn from a fixed formula. */
const RINGS = Array.from({ length: 15 }, (_, ring) => {
  const radius = 14 + ring * 25;
  const points = Array.from({ length: 72 }, (_, step) => {
    const angle = (step / 72) * Math.PI * 2;
    const wobble =
      1 + 0.16 * Math.sin(2 * angle + 0.6 + ring * 0.05) + 0.09 * Math.sin(3 * angle + 2) + 0.04 * Math.sin(5 * angle);
    return `${(400 + Math.cos(angle) * radius * wobble * 1.15).toFixed(1)} ${(260 + Math.sin(angle) * radius * wobble).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
});

export function Contours({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" fill="none" className={className}>
      {RINGS.map((path, ring) => (
        <path key={ring} d={path} stroke="currentColor" strokeWidth={ring % 5 === 0 ? 2 : 1} />
      ))}
      <path d="m400 246 13 24h-26Z" className="fill-blaze" />
    </svg>
  );
}
