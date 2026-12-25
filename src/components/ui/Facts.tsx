import type { ReactNode } from 'react';

/** What is known about one thing, a line each. Empty values are left out. */
export default function Facts({ items }: { items: Array<[label: string, value: ReactNode]> }) {
  const known = items.filter(([, value]) => value !== null && value !== undefined && value !== '');
  if (known.length === 0) return null;
  return (
    <dl className="row-list facts">
      {known.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
