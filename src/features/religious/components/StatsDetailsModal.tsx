'use client';

import Dialog from '@/components/ui/Dialog';
import { loggedTexts, prayerDays, type LoggedDay, type StatsDetail } from '@/features/religious/stats';

interface StatsDetailsModalProps {
  activeStatsDetail: StatsDetail;
  days: LoggedDay[];
  onClose: () => void;
}

const longDate = (date: Date) =>
  date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default function StatsDetailsModal({ activeStatsDetail: detail, days, onClose }: StatsDetailsModalProps) {
  const prayers = detail.type === 'prayer' ? prayerDays(days, detail.prayerName) : [];
  const texts = detail.type === 'prayer'
    ? []
    : loggedTexts(days, detail.type === 'deeds' ? 'otherActivities' : 'shortcomings');

  return (
    <Dialog title={detail.title} onClose={onClose} width={560}>
      <div className="row-list">
        {prayers.map((day, index) => (
          <div key={index}>
            <span>{longDate(day.date)}</span>
            <span style={{ color: day.isCompleted ? 'var(--c-primary)' : 'var(--c-on-surface-variant)', fontWeight: 600, textAlign: 'right' }}>
              {!day.isCompleted ? 'Not logged' : day.prayedWithJamaat ? "With jama'at" : 'Prayed'}
            </span>
          </div>
        ))}
      </div>
      {texts.map((entry, index) => (
        <p key={index} style={{ padding: '14px 0', borderBottom: '1px solid var(--c-outline-variant)' }}>
          <span className="entry-sub">{longDate(entry.date)}</span>
          <span style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{entry.text}</span>
        </p>
      ))}
      {prayers.length + texts.length === 0 && <p className="empty">Nothing logged for this time.</p>}
    </Dialog>
  );
}
