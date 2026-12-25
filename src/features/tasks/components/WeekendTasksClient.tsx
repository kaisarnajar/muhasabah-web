'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { WeekendTask, WeekendTaskLog } from '@prisma/client';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import Pager from '@/components/ui/Pager';
import { useToast } from '@/context/ToastContext';
import { addWeekendTask, deleteWeekendTask, updateWeekendTaskStatus } from '@/features/tasks/actions';
import { mondayOf, weekLabel } from '@/features/tasks/weeks';

type TaskWithLogs = WeekendTask & { logs: WeekendTaskLog[] };
type Status = 'DONE' | 'UNDONE' | 'UNMARKED';

const WEEKS_PER_PAGE = 10;
const dayOf = (date: Date | string) => new Date(date).toISOString().split('T')[0];

export default function WeekendTasksClient({ initialTasks }: { initialTasks: TaskWithLogs[] }) {
  const { showToast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [openWeek, setOpenWeek] = useState<string | null>(null);
  const [isPickingWeek, setIsPickingWeek] = useState(false);
  const [isManaging, setIsManaging] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const thisWeek = mondayOf(new Date());
  const pastWeeks = Array.from(new Set(initialTasks.flatMap(task => task.logs.map(log => dayOf(log.weekStartDate)))))
    .filter(week => week !== thisWeek)
    .sort()
    .reverse();
  const totalPages = Math.ceil(pastWeeks.length / WEEKS_PER_PAGE) || 1;
  const page = Math.min(currentPage, totalPages);

  /** A past week without a record counts as not done; the current one is still open. */
  const statusIn = (task: TaskWithLogs, week: string): Status => {
    const log = task.logs.find(entry => dayOf(entry.weekStartDate) === week);
    return (log?.status as Status | undefined) ?? (week === thisWeek ? 'UNMARKED' : 'UNDONE');
  };
  const doneIn = (week: string) => initialTasks.filter(task => statusIn(task, week) === 'DONE');

  const setStatus = async (id: number, status: Status, week: string) => {
    try {
      await updateWeekendTaskStatus(id, status, week);
    } catch {
      showToast('That was not saved. Try again.', 'error');
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsAdding(true);
    try {
      await addWeekendTask(newTitle);
      setNewTitle('');
    } catch {
      showToast('The task was not added. Try again.', 'error');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <section>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>This weekend</h2>
          <p className="text-on-surface-variant">
            {weekLabel(thisWeek)}, {doneIn(thisWeek).length} of {initialTasks.length} done
          </p>
        </div>
        <button type="button" className="secondary-btn" onClick={() => setIsManaging(true)}>Change tasks</button>
      </div>

      <div className="entries two">
        {initialTasks.map(task => {
          const isDone = statusIn(task, thisWeek) === 'DONE';
          return (
            <button
              key={task.id}
              type="button"
              className="entry"
              aria-pressed={isDone}
              onClick={() => setStatus(task.id, isDone ? 'UNMARKED' : 'DONE', thisWeek)}
            >
              <span className={`habit-checkbox ${isDone ? 'checked' : ''}`}><Check size={18} strokeWidth={3} /></span>
              <span className="entry-main entry-title">{task.title}</span>
            </button>
          );
        })}
      </div>
      {initialTasks.length === 0 && <p className="empty">No weekend tasks yet.</p>}

      <div className="section-head">
        <h2>Past weekends</h2>
        <button type="button" className="secondary-btn" onClick={() => setIsPickingWeek(true)}>
          <Plus size={18} /> Fill in a week
        </button>
      </div>
      <div className="entries two">
        {pastWeeks.slice((page - 1) * WEEKS_PER_PAGE, page * WEEKS_PER_PAGE).map(week => {
          const done = doneIn(week);
          return (
            <button key={week} type="button" className="entry" onClick={() => setOpenWeek(week)}>
              <span className="entry-main">
                <span className="entry-title">{weekLabel(week)}</span>
                <span className="entry-sub clamp" style={{ WebkitLineClamp: 1 }}>{done.map(task => task.title).join(', ') || 'Nothing done'}</span>
              </span>
              <span className="entry-end">{done.length}/{initialTasks.length}</span>
            </button>
          );
        })}
      </div>
      {pastWeeks.length === 0 && <p className="empty">Past weekends appear here.</p>}
      <Pager page={page} totalPages={totalPages} onPage={setCurrentPage} />

      {openWeek && (
        <Dialog title={weekLabel(openWeek)} note="Tick what you did." onClose={() => setOpenWeek(null)}>
          {initialTasks.map(task => {
            const isDone = statusIn(task, openWeek) === 'DONE';
            return (
              <button
                key={task.id}
                type="button"
                className="entry"
                aria-pressed={isDone}
                onClick={() => setStatus(task.id, isDone ? 'UNDONE' : 'DONE', openWeek)}
              >
                <span className={`habit-checkbox ${isDone ? 'checked' : ''}`}><Check size={18} strokeWidth={3} /></span>
                <span className="entry-main entry-title">{task.title}</span>
              </button>
            );
          })}
        </Dialog>
      )}

      {isPickingWeek && (
        <Dialog title="Fill in a week" onClose={() => setIsPickingWeek(false)}>
          <form
            onSubmit={e => {
              e.preventDefault();
              const [year, month, day] = String(new FormData(e.currentTarget).get('day')).split('-').map(Number);
              setIsPickingWeek(false);
              setOpenWeek(mondayOf(new Date(year, month - 1, day)));
            }}
          >
            <label className="field">
              Any day in that week
              <input type="date" name="day" className="search-input" required />
            </label>
            <div className="dialog-actions"><button type="submit" className="primary-btn">Continue</button></div>
          </form>
        </Dialog>
      )}

      {isManaging && (
        <Dialog title="Weekend tasks" note="These come back every week." onClose={() => setIsManaging(false)}>
          <form onSubmit={handleAdd} className="toolbar" style={{ marginBottom: '12px' }}>
            <span className="grow">
              <input
                aria-label="New task"
                placeholder="New task"
                className="search-input"
                style={{ width: '100%' }}
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
              />
            </span>
            <button type="submit" className="primary-btn" disabled={isAdding || !newTitle.trim()}>Add</button>
          </form>
          {initialTasks.map(task => (
            <div key={task.id} className="entry" style={{ minHeight: '56px', padding: '4px 0' }}>
              <span className="entry-main entry-title">{task.title}</span>
              <DeleteConfirmButton
                action={() => deleteWeekendTask(task.id)}
                title="Delete task"
                message={`"${task.title}" and its history will be deleted.`}
              />
            </div>
          ))}
        </Dialog>
      )}
    </section>
  );
}
