'use client';

import { useState } from 'react';
import { FocusSession } from '@prisma/client';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import Pager from '@/components/ui/Pager';
import PeriodPicker, { PERIODS } from '@/components/ui/PeriodPicker';
import { useToast } from '@/context/ToastContext';
import { deleteFocusSession, updateFocusSessionLabel } from '@/features/tools/actions';
import { getPeriodRange, isInRange, type Period } from '@/lib/period';

const PAGE_SIZE = 12;
const minutesOf = (sessions: FocusSession[]) => sessions.reduce((sum, session) => sum + session.duration, 0);

interface FocusHistoryProps {
  sessions: FocusSession[];
  onChange: (sessions: FocusSession[]) => void;
}

export default function FocusHistory({ sessions, onChange }: FocusHistoryProps) {
  const { showToast } = useToast();
  const [period, setPeriod] = useState<Period>('all');
  const [year, setYear] = useState('all');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editing, setEditing] = useState<FocusSession | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const years = Array.from(new Set(sessions.map(s => new Date(s.completedAt).getFullYear()))).sort((a, b) => b - a);
  const range = getPeriodRange(period, start, end);
  const shown = sessions.filter(({ completedAt }) => {
    const date = new Date(completedAt);
    return isInRange(date, range) && (year === 'all' || date.getFullYear() === Number(year));
  });
  const today = getPeriodRange('day');
  const totalPages = Math.ceil(shown.length / PAGE_SIZE) || 1;
  const page = Math.min(currentPage, totalPages);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    const label = String(new FormData(e.currentTarget).get('label')).trim() || null;
    setIsSaving(true);
    try {
      await updateFocusSessionLabel(editing.id, label);
      onChange(sessions.map(s => (s.id === editing.id ? { ...s, label } : s)));
      setEditing(null);
    } catch {
      showToast('The name was not saved. Try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section>
      <div className="section-head">
        <h2>Time well spent</h2>
        <PeriodPicker
          options={PERIODS}
          value={period}
          onChange={value => { setPeriod(value as Period); setCurrentPage(1); }}
          start={start}
          end={end}
          onDates={(from, to) => { setStart(from); setEnd(to); setPeriod('custom'); setCurrentPage(1); }}
          years={years}
          year={year}
          onYear={value => {
            setYear(value);
            if (value !== 'all') setPeriod('all');
            setCurrentPage(1);
          }}
        />
      </div>

      <div className="figures">
        <div><p>Today</p><p className="value">{minutesOf(sessions.filter(s => isInRange(new Date(s.completedAt), today)))} min</p></div>
        <div><p>In all</p><p className="value">{(minutesOf(shown) / 60).toFixed(1)} h</p></div>
        <div><p>Sessions</p><p className="value">{shown.length}</p></div>
        <div><p>Usual length</p><p className="value">{shown.length ? Math.round(minutesOf(shown) / shown.length) : 0} min</p></div>
      </div>

      <div className="entries two">
        {shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(session => (
          <button key={session.id} type="button" className="entry" onClick={() => setEditing(session)}>
            <span className="entry-main">
              <span className="entry-title">{session.label || 'Focus'}</span>
              <span className="entry-sub">
                {new Date(session.completedAt).toLocaleString('en-IN', {
                  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
                })}
              </span>
            </span>
            <span className="entry-end">{session.duration} min</span>
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="empty">No sessions for this time.</p>}
      <Pager page={page} totalPages={totalPages} onPage={setCurrentPage} />

      {editing && (
        <Dialog title={`${editing.duration} minutes`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSave}>
            <label className="field">
              What you worked on
              <input name="label" className="search-input" defaultValue={editing.label ?? ''} />
            </label>
            <div className="dialog-actions" style={{ alignItems: 'center' }}>
              <span style={{ flex: 'none', marginRight: 'auto' }}>
                <DeleteConfirmButton
                  action={async () => {
                    await deleteFocusSession(editing.id);
                    onChange(sessions.filter(s => s.id !== editing.id));
                    setEditing(null);
                  }}
                  title="Delete this session?"
                />
              </span>
              <button type="submit" className="primary-btn" disabled={isSaving}>Save</button>
            </div>
          </form>
        </Dialog>
      )}
    </section>
  );
}
