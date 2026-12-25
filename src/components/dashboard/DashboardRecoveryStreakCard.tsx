'use client';

import { SummaryBody, SummaryCard } from './SummaryCard';

interface DashboardRecoveryStreakCardProps {
  streakDays: number;
  streakText: string;
  latestRelapseDate?: Date | null;
}

export default function DashboardRecoveryStreakCard({
  streakDays,
  streakText,
  latestRelapseDate,
}: DashboardRecoveryStreakCardProps) {
  return (
    <SummaryCard title="Habit Tracker" href="/relapse">
      <SummaryBody label="RECOVERY STATUS" labelColor="#dc3545">
        <h3
          className="text-title-md"
          style={{
            margin: 0,
            fontWeight: 700,
            color: 'var(--c-on-surface)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          Streak: {streakDays} {streakDays === 1 ? 'Day' : 'Days'} Clean
        </h3>
        <p
          style={{
            margin: 0,
            lineHeight: 1.5,
            fontSize: '13px',
            color: 'var(--c-on-surface-variant)',
            fontStyle: 'italic',
            fontWeight: 600,
          }}
        >
          {streakText}
        </p>
        {latestRelapseDate && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', borderLeft: '2px solid rgba(220, 53, 69, 0.3)', paddingLeft: '8px', marginTop: '4px' }}>
            <span style={{ fontSize: '10px', color: 'var(--c-on-surface-variant)', fontWeight: 600 }}>LAST OCCURRENCE LOGGED</span>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--c-on-surface)' }}>
              {new Date(latestRelapseDate).toLocaleDateString()} at {new Date(latestRelapseDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
      </SummaryBody>
    </SummaryCard>
  );
}
