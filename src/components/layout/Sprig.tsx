const LEAVES = [[40, 150, -40], [66, 104, 30], [92, 112, -35], [112, 66, 28], [142, 78, -30], [158, 34, 25], [190, 50, -25], [204, 14, 15]];

/** The twig in the corner of an inner page. */
export default function Sprig() {
  return (
    <svg className="sprig" viewBox="0 0 240 180" aria-hidden="true">
      <path d="M10 178C60 130 120 90 226 6" fill="none" stroke="var(--tree-bark)" strokeWidth="5" strokeLinecap="round" />
      {LEAVES.map(([x, y, turn], i) => (
        <ellipse key={x} cx={x} cy={y} rx="25" ry="12" transform={`rotate(${turn} ${x} ${y})`} fill={`var(--leaf-${i % 3})`} />
      ))}
      <circle cx="126" cy="90" r="11" fill="var(--blossom)" />
      <circle cx="126" cy="90" r="4" fill="#fff" />
    </svg>
  );
}
