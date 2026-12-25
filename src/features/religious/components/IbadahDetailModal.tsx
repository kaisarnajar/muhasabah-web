'use client';

import { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { getSpiritualTodayData } from '@/features/religious/actions';
import { formatQuranMemorization, type HistoryRecord } from '@/features/religious/stats';
import { PRAYER_HABIT_NAMES } from '@/lib/spiritualHabits';
import TodayTrackerModal from './TodayTrackerModal';

interface IbadahDetailModalProps {
  record: HistoryRecord;
  onClose: () => void;
}

export default function IbadahDetailModal({ record, onClose }: IbadahDetailModalProps) {
  const { showToast } = useToast();
  const [editData, setEditData] = useState<Awaited<ReturnType<typeof getSpiritualTodayData>> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const dateStr = record.date.toISOString().split('T')[0];

  const handleEdit = async () => {
    setIsLoading(true);
    try {
      setEditData(await getSpiritualTodayData(dateStr));
    } catch {
      showToast('That day did not open. Try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (editData) return <TodayTrackerModal onClose={onClose} dateStr={dateStr} initialTodayData={editData} />;

  const notes = [
    { label: 'Memorised', text: record.quranMemorization && formatQuranMemorization(record.quranMemorization) },
    { label: 'Good deeds', text: record.otherActivities },
    { label: 'Shortcomings', text: record.shortcomings },
  ].filter(({ text }) => text);

  return (
    <Dialog
      title={record.date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
      note={`${record.completedCount} of ${record.totalCount} done`}
      onClose={onClose}
    >
      <div className="row-list">
        {record.habits.map(habit => (
          <div key={habit.name}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {habit.isCompleted ? <CheckCircle2 size={18} color="var(--c-primary)" /> : <Circle size={18} color="var(--c-outline)" />}
              {habit.name}
            </span>
            {PRAYER_HABIT_NAMES.has(habit.name) && (
              <span className="text-on-surface-variant">
                {!habit.isCompleted ? 'Not logged' : habit.prayedWithJamaat ? "With jama'at" : 'Alone'}
              </span>
            )}
          </div>
        ))}
      </div>
      {notes.map(({ label, text }) => (
        <p key={label} style={{ marginTop: '18px', whiteSpace: 'pre-wrap' }}><strong>{label}</strong><br />{text}</p>
      ))}
      <div className="dialog-actions">
        <button type="button" className="primary-btn" onClick={handleEdit} disabled={isLoading}>
          {isLoading ? 'Opening…' : 'Edit this day'}
        </button>
      </div>
    </Dialog>
  );
}
