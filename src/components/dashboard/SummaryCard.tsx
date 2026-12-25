import type { ReactNode } from 'react';
import Link from 'next/link';
import { clampLines } from '@/components/ui/clampLines';

/** A titled dashboard card that opens a module. */
export function SummaryCard({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <h4 className="text-title-sm" style={{ fontWeight: 700, color: 'var(--c-on-surface-variant)', margin: 0 }}>{title}</h4>
      <Link
        href={href}
        className="card"
        style={{
          padding: '16px',
          borderRadius: '12px',
          backgroundColor: 'var(--c-surface-container-high)',
          border: '1px solid var(--c-outline-variant)',
          textDecoration: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          flexGrow: 1,
          justifyContent: 'center',
          transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
        }}
      >
        {children}
      </Link>
    </div>
  );
}

export function SummaryBody({ label, labelColor = 'var(--c-secondary)', children }: {
  label: string; labelColor?: string; children: ReactNode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, color: labelColor, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}
        </span>
        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--c-on-surface-variant)' }}>arrow_forward</span>
      </div>
      {children}
    </div>
  );
}

export function SummaryTitle({ children }: { children: ReactNode }) {
  return (
    <h3
      className="text-title-md"
      style={{
        margin: 0,
        fontWeight: 700,
        color: 'var(--c-on-surface)',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </h3>
  );
}

export function SummaryText({ lines = 3, children }: { lines?: number; children: ReactNode }) {
  return (
    <p style={{ margin: 0, lineHeight: 1.6, fontSize: '13px', color: 'var(--c-on-surface-variant)', ...clampLines(lines) }}>
      {children}
    </p>
  );
}

export function SummaryNote({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--c-primary)', fontWeight: 700, marginTop: '4px' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{icon}</span>{children}
    </span>
  );
}

export function SummaryEmpty({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '120px' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--c-on-surface-variant)' }}>{icon}</span>
      <span style={{ fontSize: '11px', color: 'var(--c-on-surface-variant)', fontStyle: 'italic' }}>
        {children}
      </span>
    </div>
  );
}
