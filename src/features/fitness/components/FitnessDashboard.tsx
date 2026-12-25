'use client';

import { useState } from 'react';
import { Edit, Plus } from 'lucide-react';
import type { Workout } from '@/features/fitness/workout';
import { addFitnessLog, deleteFitnessLog, editFitnessLog } from '@/features/fitness/actions';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import Facts from '@/components/ui/Facts';
import Pager from '@/components/ui/Pager';
import PeriodPicker, { FILTER_TABS } from '@/components/ui/PeriodPicker';
import { getTodayDateString, getLocalDateString } from '@/lib/dateUtils';
import { numberOf, textOf } from '@/lib/forms';
import { matchesFilterTab } from '@/lib/period';
import FitnessFields, { MUSCLE_GROUPS, SPORTS } from './FitnessFields';

const dateOf = (log: Workout) =>
  new Date(log.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export default function FitnessDashboard({ initialLogs }: { initialLogs: Workout[] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterPeriod, setFilterPeriod] = useState('WEEK');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');

  const open = initialLogs.find(log => log.id === openId);
  const close = () => { setOpenId(null); setIsFormOpen(false); };

  const handleSave = (data: FormData) => {
    const activity = textOf(data, 'activity');
    const fields = [
      activity,
      Number(data.get('duration')),
      numberOf(data, 'distance'),
      textOf(data, 'notes') || null,
      new Date(textOf(data, 'date')),
      activity === 'Gym' ? textOf(data, 'muscleGroup') : null,
      numberOf(data, 'exercisesCount'),
      numberOf(data, 'setsCount'),
      numberOf(data, 'repsCount'),
    ] as const;
    return open ? editFitnessLog(open.id, ...fields) : addFitnessLog(...fields);
  };

  const availableYears = Array.from(
    new Set([
      new Date().getFullYear(),
      ...initialLogs
        .map(l => l.date ? new Date(l.date).getFullYear() : null)
        .filter((y): y is number => y !== null)
    ])
  ).sort((a, b) => b - a);

  // Filter logs by period
  const filteredLogs = initialLogs.filter(log => {
    const d = new Date(log.date);
    if (selectedYear !== 'all') {
      if (d.getFullYear().toString() !== selectedYear) {
        return false;
      }
    }

    if (filterPeriod === 'TODAY') {
      return getLocalDateString(d, 'UTC') === getTodayDateString();
    }
    return matchesFilterTab(d, filterPeriod, customStart, customEnd, 'monday');
  });

  // pagination
  const PAGE_SIZE = 25;
  const totalPages = Math.ceil(filteredLogs.length / PAGE_SIZE) || 1;
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  const paginatedLogs = filteredLogs.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);

  // Gym Stats
  const gymLogs = filteredLogs.filter(log => log.activity === 'Gym');
  const gymCount = gymLogs.length;

  const muscles = MUSCLE_GROUPS
    .map(group => ({ group, count: gymLogs.filter(log => (MUSCLE_GROUPS.includes(log.muscleGroup ?? '') ? log.muscleGroup : 'Other') === group).length }))
    .filter(({ count }) => count > 0);

  // Sports Stats
  const sportsLogs = filteredLogs.filter(log => SPORTS.includes(log.activity));
  const sportsCount = sportsLogs.length;
  const sportsMinutes = sportsLogs.reduce((sum, log) => sum + log.duration, 0);

  // Running Stats
  const runningLogs = filteredLogs.filter(log => log.activity === 'Running');
  const runningMinutes = runningLogs.reduce((sum, log) => sum + log.duration, 0);
  const runningDistance = runningLogs.reduce((sum, log) => sum + (log.distance ? log.distance : 0), 0);

  // Total active minutes in period
  const totalMinutes = filteredLogs.reduce((sum, log) => sum + log.duration, 0);

  return (
    <div>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <PeriodPicker
          options={FILTER_TABS}
          value={filterPeriod}
          onChange={period => { setFilterPeriod(period); setCurrentPage(1); }}
          start={customStart}
          end={customEnd}
          onDates={(start, end) => {
            setCustomStart(start);
            setCustomEnd(end);
            setFilterPeriod('CUSTOM');
            setCurrentPage(1);
          }}
          years={availableYears}
          year={selectedYear}
          onYear={year => {
            setSelectedYear(year);
            if (year !== 'all') setFilterPeriod('ALL');
            setCurrentPage(1);
          }}
        />
        <button type="button" onClick={() => setIsFormOpen(true)} className="primary-btn">
          <Plus size={18} /> Log activity
        </button>
      </div>

      <div className="figures">
        <div><p>Active</p><p className="value">{totalMinutes} min</p></div>
        <div>
          <p>Gym</p>
          <p className="value">{gymCount}</p>
          <p className="note">
            {muscles.map(({ group, count }) => `${group} ${count}`).join(', ')}
          </p>
        </div>
        <div>
          <p>Running</p>
          <p className="value">{runningDistance.toFixed(1)} km</p>
          <p className="note">{runningMinutes} min</p>
        </div>
        <div><p>Sports</p><p className="value">{sportsCount}</p><p className="note">{sportsMinutes} min</p></div>
      </div>

      <div className="entries two">
        {paginatedLogs.map(log => (
          <div key={log.id} className="entry">
            <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={() => setOpenId(log.id)}>
              <span className="entry-title">{log.activity}{log.activity === 'Gym' && log.muscleGroup ? `, ${log.muscleGroup.toLowerCase()}` : ''}</span>
              <span className="entry-sub">
                {[
                  dateOf(log),
                  log.distance && `${log.distance} km`,
                  log.exercisesCount && `${log.exercisesCount} exercises`,
                  log.setsCount && `${log.setsCount} sets`,
                  log.repsCount && `${log.repsCount} reps`,
                ].filter(Boolean).join(', ')}
              </span>
              {log.notes && <span className="entry-sub clamp">{log.notes}</span>}
            </button>
            <span className="entry-end">{log.duration} min</span>
          </div>
        ))}
      </div>
      {filteredLogs.length === 0 && <p className="empty">Nothing logged for this time.</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setCurrentPage} />

      {open && !isFormOpen && (
        <Dialog title={open.activity} note={dateOf(open)} onClose={close}>
          <Facts items={[
            ['Time', `${open.duration} min`],
            ['Distance', open.distance && `${open.distance} km`],
            ['Muscles', open.muscleGroup],
            ['Exercises', open.exercisesCount],
            ['Sets', open.setsCount],
            ['Reps', open.repsCount],
          ]} />
          {open.notes && <p className="long-text" style={{ marginTop: '16px' }}>{open.notes}</p>}
          <div className="dialog-actions">
            <DeleteConfirmButton label="Delete" title="Delete this activity?" action={async () => { await deleteFitnessLog(open.id); close(); }} />
            <button type="button" className="secondary-btn" onClick={() => setIsFormOpen(true)}><Edit size={18} /> Edit</button>
          </div>
        </Dialog>
      )}
      {isFormOpen && (
        <Dialog title={open ? 'Edit activity' : 'Log activity'} onClose={close} width={520}>
          <DialogForm onSave={handleSave} onClose={close}><FitnessFields log={open} /></DialogForm>
        </Dialog>
      )}
    </div>
  );
}
