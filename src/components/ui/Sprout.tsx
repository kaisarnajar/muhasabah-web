const LEAVES = [[13, 33, -28], [31, 29, 28], [12, 24, -28], [32, 20, 28], [15, 15, -30], [22, 8, 90]];

/** The tree at the size of a list: a stem with up to six leaves. */
export default function Sprout({ progress }: { progress: number }) {
  const grown = Math.round((progress / 100) * LEAVES.length);
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style={{ flex: 'none' }}>
      <path d="M22 41V13" stroke="var(--c-outline)" strokeWidth="2.5" strokeLinecap="round" />
      {LEAVES.map(([x, y, turn], i) => (
        <ellipse
          key={turn + y}
          cx={x}
          cy={y}
          rx="8"
          ry="4.5"
          transform={`rotate(${turn} ${x} ${y})`}
          fill={i < grown ? 'var(--c-primary)' : 'var(--c-surface-container-high)'}
        />
      ))}
    </svg>
  );
}
