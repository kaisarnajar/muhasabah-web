'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { JournalEntry, JournalCategory } from '@prisma/client';
import { matchesFilterTab } from '@/lib/period';
import Pager from '@/components/ui/Pager';
import PeriodPicker, { FILTER_TABS } from '@/components/ui/PeriodPicker';
import SearchInput from '@/components/ui/SearchInput';

import { getLocalDateString, getTodayDateString } from '@/lib/dateUtils';

import JournalEntryCard from './JournalEntryCard';
import AddEntryModal from './AddEntryModal';
import EditEntryModal from './EditEntryModal';
import EntryDetailsModal from './EntryDetailsModal';

interface Props {
  category: JournalCategory;
  initialEntries: JournalEntry[];
}

export default function JournalDashboard({ category, initialEntries }: Props) {
  const [filterPeriod, setFilterPeriod] = useState('ALL');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [search, setSearch] = useState('');
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Filter entries by time period
  const filteredEntries = initialEntries.filter(entry => {
    const d = new Date(entry.date);
    if (filterPeriod === 'TODAY') {
      return getLocalDateString(d, 'UTC') === getTodayDateString();
    }
    return matchesFilterTab(d, filterPeriod, customStart, customEnd);
  }).filter(entry => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      entry.content.toLowerCase().includes(term) ||
      (entry.subject && entry.subject.toLowerCase().includes(term)) ||
      (entry.project && entry.project.toLowerCase().includes(term)) ||
      (entry.ticketId && entry.ticketId.toLowerCase().includes(term)) ||
      (entry.activity && entry.activity.toLowerCase().includes(term)) ||
      (entry.tag && entry.tag.toLowerCase().includes(term))
    );
  });

  // Pagination
  const PAGE_SIZE = 25;
  const totalPages = Math.ceil(filteredEntries.length / PAGE_SIZE) || 1;
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  const paginatedEntries = filteredEntries.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);

  return (
    <div>
      <div className="toolbar">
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
        />
        <div className="grow">
          <SearchInput
            placeholder="Search entries"
            value={search}
            onChange={(val) => { setSearch(val); setCurrentPage(1); }}
            isClientSide
          />
        </div>
        <button type="button" onClick={() => setIsAddOpen(true)} className="primary-btn">
          <Plus size={18} /> Add entry
        </button>
      </div>

      <div className="entries two">
        {paginatedEntries.map(entry => (
          <JournalEntryCard key={entry.id} entry={entry} category={category} onClick={setSelectedEntry} />
        ))}
      </div>
      {paginatedEntries.length === 0 && <p className="empty">No entries for this time.</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setCurrentPage} />

      {/* MODALS */}
      {mounted && (
        <>
          <AddEntryModal 
            isOpen={isAddOpen} 
            onClose={() => setIsAddOpen(false)} 
            category={category}
            onSuccess={() => {
              setIsAddOpen(false);
              setCurrentPage(1);
            }}
          />

          <EntryDetailsModal
            isOpen={!!selectedEntry && !isEditOpen}
            onClose={() => setSelectedEntry(null)}
            selectedEntry={selectedEntry}
            category={category}
            onEditClick={() => setIsEditOpen(true)}
            onDeleteSuccess={() => setSelectedEntry(null)}
          />

          <EditEntryModal
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            category={category}
            selectedEntry={selectedEntry}
            onSuccess={() => {
              setIsEditOpen(false);
              setSelectedEntry(null);
            }}
          />
        </>
      )}
    </div>
  );
}
