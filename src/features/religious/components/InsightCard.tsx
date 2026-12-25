import type { ReactNode } from 'react';
import type { DatedText } from '@/features/religious/stats';

interface InsightCardProps {
  icon: ReactNode;
  title: string;
  accentColor: string;
  historyLabel: string;
  entries: DatedText[];
  emptyText: string;
  onClick: () => void;
}

export default function InsightCard({
  icon, title, accentColor, historyLabel, entries, emptyText, onClick,
}: InsightCardProps) {
  return (
    <div
      className="card"
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        height: '100%',
        cursor: 'pointer',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        border: '1px solid var(--c-outline-variant)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.borderColor = accentColor;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = 'var(--c-outline-variant)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
        {icon}
        <h3 className="text-title-md" style={{ margin: 0, fontWeight: 700 }}>{title}</h3>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'var(--c-surface-container-low)', border: '1px solid var(--c-outline-variant)' }}>
        <span style={{ fontSize: '13px', color: 'var(--c-on-surface-variant)', fontWeight: 600 }}>Active Days</span>
        <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--c-on-surface)' }}>{entries.length}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
        <span style={{ fontSize: '12px', color: 'var(--c-on-surface-variant)', fontWeight: 600 }}>{historyLabel}</span>
        <div style={{
          maxHeight: '130px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          paddingRight: '4px',
        }}>
          {entries.length > 0 ? (
            entries.map((entry, index) => (
              <div
                key={index}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--c-surface-container-lowest)',
                  border: '1px solid var(--c-outline-variant)',
                  fontSize: '13px',
                  color: 'var(--c-on-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <span style={{ fontSize: '10px', color: 'var(--c-on-surface-variant)', fontWeight: 600 }}>
                  {entry.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
                <span style={{ whiteSpace: 'pre-wrap' }}>{entry.text}</span>
              </div>
            ))
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--c-on-surface-variant)', margin: 0, fontStyle: 'italic', opacity: 0.7 }}>
              {emptyText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
