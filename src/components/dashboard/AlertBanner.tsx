import type { ReactNode } from 'react';

const TONES = {
  gold: { rgb: '220, 174, 46', icon: 'var(--c-primary)', chip: 'var(--c-primary)', fill: 0.05, border: 0.3, soft: 0.15 },
  red: { rgb: '239, 68, 68', icon: 'var(--c-error)', chip: '#ef4444', fill: 0.04, border: 0.2, soft: 0.1 },
};

interface AlertBannerProps {
  tone: keyof typeof TONES;
  icon: string;
  title: string;
  message: string;
  items: string[];
  action?: ReactNode;
}

export default function AlertBanner({ tone, icon, title, message, items, action }: AlertBannerProps) {
  const { rgb, fill, border, soft, ...colors } = TONES[tone];
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '16px 20px',
        borderRadius: '16px',
        backgroundColor: `rgba(${rgb}, ${fill})`,
        border: `1.5px solid rgba(${rgb}, ${border})`,
        marginBottom: '24px',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: `rgba(${rgb}, ${soft})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: colors.icon,
            flexShrink: 0,
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px', fontWeight: 'bold' }}>{icon}</span>
        </div>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--c-on-surface)' }}>{title}</h3>
          <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: 'var(--c-on-surface-variant)', fontWeight: 550 }}>{message}</p>
        </div>
        {action}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingLeft: '48px' }}>
        {items.map((item, idx) => (
          <span
            key={idx}
            style={{
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: `rgba(${rgb}, ${soft})`,
              color: colors.chip,
              padding: '4px 12px',
              borderRadius: '20px',
              border: `1px solid rgba(${rgb}, ${border})`,
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
