import type { DatedText } from '@/features/religious/stats';

interface InsightCardProps {
  title: string;
  entries: DatedText[];
  emptyText: string;
  onClick: () => void;
}

/** The latest few lines the user wrote about a period, with the rest behind "See all". */
export default function InsightCard({ title, entries, emptyText, onClick }: InsightCardProps) {
  return (
    <section className="panel">
      <div className="section-head">
        <h2>{title}</h2>
        {entries.length > 0 && <button type="button" className="text-btn" onClick={onClick}>See all {entries.length}</button>}
      </div>
      {entries.slice(0, 4).map((entry, index) => (
        <p key={index} style={{ padding: '12px 0', borderBottom: '1px solid var(--c-outline-variant)' }}>
          <span className="clamp">{entry.text}</span>
          <span className="entry-sub">{entry.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        </p>
      ))}
      {entries.length === 0 && <p className="empty" style={{ padding: 0 }}>{emptyText}</p>}
    </section>
  );
}
