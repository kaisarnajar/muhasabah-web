'use client';

import { useState } from 'react';
import { Edit } from 'lucide-react';
import type { RelapseLog } from '@prisma/client';
import { addRelapseLog, deleteRelapseLog, updateRelapseLog } from '@/features/relapse/actions';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import PeriodPicker, { FILTER_TABS } from '@/components/ui/PeriodPicker';
import { textOf } from '@/lib/forms';
import { matchesFilterTab } from '@/lib/period';
import CleanYear from './CleanYear';
import LogList from './LogList';
import StreakAndActionBlock from './StreakAndActionBlock';

const PAGE_SIZE = 20;

/** The day and time of a moment as the two inputs want them, in local time. */
function inputsOf(moment: Date): { date: string; time: string } {
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    date: `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`,
    time: `${pad(moment.getHours())}:${pad(moment.getMinutes())}`,
  };
}

function LogFields({ log }: { log?: RelapseLog }) {
  const [{ date, time }] = useState(() => inputsOf(log ? new Date(log.date) : new Date()));
  return (
    <>
      <div className="pair">
        <label className="field">
          Date
          <input name="date" type="date" className="search-input" defaultValue={date} required />
        </label>
        <label className="field">
          Time
          <input name="time" type="time" className="search-input" defaultValue={time} required />
        </label>
      </div>
      <label className="field">
        What led to it? (optional)
        <textarea name="notes" className="search-input" defaultValue={log?.notes ?? ''} />
        <small>Only you can read this.</small>
      </label>
    </>
  );
}

export default function RelapseDashboard({ initialLogs }: { initialLogs: RelapseLog[] }) {
  const [period, setPeriod] = useState('ALL');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const open = initialLogs.find(log => log.id === openId);
  const close = () => { setOpenId(null); setIsFormOpen(false); };

  const logs = initialLogs.filter(log => {
    const date = new Date(log.date);
    return period === 'TODAY' ? date.toDateString() === new Date().toDateString() : matchesFilterTab(date, period, start, end);
  });
  const totalPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const activePage = Math.min(page, totalPages);

  const handleSave = (data: FormData) => {
    const moment = new Date(`${textOf(data, 'date')}T${textOf(data, 'time')}`);
    const notes = textOf(data, 'notes');
    return open ? updateRelapseLog(open.id, moment, notes) : addRelapseLog(moment, notes);
  };

  return (
    <div>
      <StreakAndActionBlock initialLogs={initialLogs} onOpenAddModal={() => setIsFormOpen(true)} />
      <CleanYear logs={initialLogs} />

      <div className="section-head">
        <h2>What you logged</h2>
        <PeriodPicker
          options={FILTER_TABS}
          value={period}
          onChange={value => { setPeriod(value); setPage(1); }}
          start={start}
          end={end}
          onDates={(from, to) => { setStart(from); setEnd(to); setPeriod('CUSTOM'); setPage(1); }}
        />
      </div>
      <LogList
        paginatedLogs={logs.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE)}
        setSelectedLog={log => setOpenId(log.id)}
        currentPage={activePage}
        totalPages={totalPages}
        setCurrentPage={setPage}
      />

      {open && !isFormOpen && (
        <Dialog
          title={new Date(open.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          note={new Date(open.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
          onClose={close}
        >
          <p className="long-text">{open.notes || 'No notes for this one.'}</p>
          <div className="dialog-actions">
            <DeleteConfirmButton label="Delete" title="Delete this entry?" action={async () => { await deleteRelapseLog(open.id); close(); }} />
            <button type="button" className="secondary-btn" onClick={() => setIsFormOpen(true)}><Edit size={18} /> Edit</button>
          </div>
        </Dialog>
      )}
      {isFormOpen && (
        <Dialog title={open ? 'Edit entry' : 'Log an occurrence'} note={open ? undefined : 'Writing it down is a step forward.'} onClose={close}>
          <DialogForm onSave={handleSave} onClose={close}><LogFields log={open} /></DialogForm>
        </Dialog>
      )}
    </div>
  );
}
