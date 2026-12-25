'use client';

import { SummaryBody, SummaryCard } from './SummaryCard';

interface DashboardLedgerOverviewProps {
  totalTheyOweMe: number;
  totalIOweThem: number;
}

export default function DashboardLedgerOverview({
  totalTheyOweMe,
  totalIOweThem,
}: DashboardLedgerOverviewProps) {
  return (
    <SummaryCard title="Ledger Overview" href="/debts">
      <SummaryBody label="CONTACT BALANCES">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '4px' }}>
          {/* They Owe You Box */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: 'var(--c-surface)',
              borderLeft: '4px solid var(--c-primary)',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'var(--c-on-surface-variant)', letterSpacing: '0.05em' }}>
              THEY OWE YOU
            </span>
            <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--c-primary)' }}>
              ${totalTheyOweMe.toFixed(2)}
            </span>
          </div>

          {/* You Owe Them Box */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: 'var(--c-surface)',
              borderLeft: '4px solid var(--c-error)',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'var(--c-on-surface-variant)', letterSpacing: '0.05em' }}>
              YOU OWE THEM
            </span>
            <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--c-error)' }}>
              ${totalIOweThem.toFixed(2)}
            </span>
          </div>
        </div>
      </SummaryBody>
    </SummaryCard>
  );
}
