'use client';

import { useState } from 'react';
import { Edit, Plus } from 'lucide-react';
import type { JournalCategory, JournalEntry } from '@prisma/client';
import { addJournalEntry, deleteJournalEntry, editJournalEntry } from '@/actions/index';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import Facts from '@/components/ui/Facts';
import Pager from '@/components/ui/Pager';
import PeriodPicker, { FILTER_TABS } from '@/components/ui/PeriodPicker';
import SearchInput from '@/components/ui/SearchInput';
import { getLocalDateString, getTodayDateString } from '@/lib/dateUtils';
import { textOf } from '@/lib/forms';
import { matchesFilterTab } from '@/lib/period';
import EntryFormFields from './EntryFormFields';
import JournalEntryCard from './JournalEntryCard';

const PAGE_SIZE = 25;

interface Props {
  category: JournalCategory;
  initialEntries: JournalEntry[];
}

export default function JournalDashboard({ category, initialEntries }: Props) {
  const [period, setPeriod] = useState('ALL');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const open = initialEntries.find(entry => entry.id === openId);
  const close = () => { setOpenId(null); setIsFormOpen(false); };

  const term = search.trim().toLowerCase();
  const entries = initialEntries
    .filter(entry => {
      const date = new Date(entry.date);
      return period === 'TODAY' ? getLocalDateString(date, 'UTC') === getTodayDateString() : matchesFilterTab(date, period, start, end);
    })
    .filter(entry => [entry.content, entry.subject, entry.project, entry.ticketId, entry.location, entry.activity, entry.tag]
      .some(text => text?.toLowerCase().includes(term)));
  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const activePage = Math.min(page, totalPages);

  const handleSave = async (data: FormData) => {
    if (!open) {
      data.set('category', category);
      await addJournalEntry(data);
      return;
    }
    const field = (name: string) => textOf(data, name) || null;
    await editJournalEntry(
      open.id, textOf(data, 'content'), field('subject'), field('project'), field('ticketId'), field('workType'),
      field('duration'), field('location'), field('activity'), field('tag'), field('date'),
    );
  };

  return (
    <div>
      <div className="toolbar">
        <PeriodPicker
          options={FILTER_TABS}
          value={period}
          onChange={value => { setPeriod(value); setPage(1); }}
          start={start}
          end={end}
          onDates={(from, to) => { setStart(from); setEnd(to); setPeriod('CUSTOM'); setPage(1); }}
        />
        <div className="grow">
          <SearchInput placeholder="Search entries" value={search} onChange={value => { setSearch(value); setPage(1); }} isClientSide />
        </div>
        <button type="button" onClick={() => setIsFormOpen(true)} className="primary-btn"><Plus size={18} /> Add entry</button>
      </div>

      <div className="entries two">
        {entries.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE).map(entry => (
          <JournalEntryCard key={entry.id} entry={entry} category={category} onClick={() => setOpenId(entry.id)} />
        ))}
      </div>
      {entries.length === 0 && <p className="empty">{term ? 'No entries found.' : 'No entries for this time.'}</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setPage} />

      {open && !isFormOpen && (
        <Dialog
          title={open.subject || open.project || open.location || 'Entry'}
          note={new Date(open.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          onClose={close}
          width={620}
        >
          <p className="long-text">{open.content}</p>
          <div style={{ marginTop: '14px' }}>
            <Facts items={[
              ['Kind of work', open.workType], ['Ticket', open.ticketId], ['Time spent', open.duration],
              ['Activity', open.activity], ['Occasion', open.tag],
            ]} />
          </div>
          <div className="dialog-actions">
            <DeleteConfirmButton label="Delete" title="Delete this entry?" action={async () => { await deleteJournalEntry(open.id); close(); }} />
            <button type="button" className="secondary-btn" onClick={() => setIsFormOpen(true)}><Edit size={18} /> Edit</button>
          </div>
        </Dialog>
      )}
      {isFormOpen && (
        <Dialog title={open ? 'Edit entry' : 'Add entry'} onClose={close} width={560}>
          <DialogForm onSave={handleSave} onClose={close}><EntryFormFields category={category} entry={open} /></DialogForm>
        </Dialog>
      )}
    </div>
  );
}
