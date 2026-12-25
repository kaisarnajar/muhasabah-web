'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import PeriodPicker, { PERIODS } from '@/components/ui/PeriodPicker';
import IbadahDetailModal from './IbadahDetailModal';
import DayMosaic from './DayMosaic';
import TodayTrackerModal from './TodayTrackerModal';
import { getSpiritualTodayData } from '@/features/religious/actions';
import { formatQuranMemorization, type HistoryRecord } from '@/features/religious/stats';
import { getPeriodRange, isInRange, type Period } from '@/lib/period';
import { getTodayDateString, getLocalDateString } from '@/lib/dateUtils';
import Pager from '@/components/ui/Pager';

interface IbadahRegisterProps {
  initialHistory: HistoryRecord[];
}

export default function IbadahRegister({ initialHistory }: IbadahRegisterProps) {
  const [registerFilter, setRegisterFilter] = useState<Period>('all');
  const [registerCustomStart, setRegisterCustomStart] = useState<string>('');
  const [registerCustomEnd, setRegisterCustomEnd] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedHistoryIndex, setSelectedHistoryIndex] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('all');

  // Past day entry states
  const [isAddingPastDay, setIsAddingPastDay] = useState(false);
  const [pastDayDate, setPastDayDate] = useState<string>('');
  const [isEditingNew, setIsEditingNew] = useState(false);
  const [editData, setEditData] = useState<Awaited<ReturnType<typeof getSpiritualTodayData>> | null>(null);
  const [isLoadingNew, setIsLoadingNew] = useState(false);

  const handleStartAddingPastDay = async () => {
    if (!pastDayDate) return;
    setIsLoadingNew(true);
    try {
      const data = await getSpiritualTodayData(pastDayDate);
      setEditData(data);
      setIsEditingNew(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingNew(false);
    }
  };

  const availableYears = Array.from(
    new Set([
      new Date().getFullYear(),
      ...initialHistory
        .map(r => r.date ? new Date(r.date).getFullYear() : null)
        .filter((y): y is number => y !== null)
    ])
  ).sort((a, b) => b - a);

  const range = getPeriodRange(registerFilter, registerCustomStart, registerCustomEnd);
  const filteredHistory = initialHistory.filter(record => {
    const recDate = new Date(record.date);

    // Apply Year Dropdown if selected
    if (selectedYear !== 'all') {
      if (recDate.getFullYear().toString() !== selectedYear) {
        return false;
      }
    }

    return isInRange(recDate, range);
  });

  const PAGE_SIZE = 20;
  const totalPages = Math.ceil(filteredHistory.length / PAGE_SIZE) || 1;
  const activePage = currentPage > totalPages ? totalPages : currentPage;
  const paginatedHistory = filteredHistory.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE);
  const selectedRecord = selectedHistoryIndex !== null ? filteredHistory[selectedHistoryIndex] : null;

  return (
    <>
      <div className="section-head">
        <h2>Past days</h2>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {initialHistory.length > 0 && (
            <PeriodPicker
              options={PERIODS}
              value={registerFilter}
              onChange={period => { setRegisterFilter(period as Period); setCurrentPage(1); }}
              start={registerCustomStart}
              end={registerCustomEnd}
              onDates={(start, end) => {
                setRegisterCustomStart(start);
                setRegisterCustomEnd(end);
                setRegisterFilter('custom');
                setCurrentPage(1);
              }}
              years={availableYears}
              year={selectedYear}
              onYear={year => {
                setSelectedYear(year);
                if (year !== 'all') setRegisterFilter('all');
                setCurrentPage(1);
              }}
            />
          )}
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setIsAddingPastDay(true);
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              setPastDayDate(getLocalDateString(yesterday));
            }}
          >
            <Plus size={18} /> Fill in a day
          </button>
        </span>
      </div>

      {isAddingPastDay && (
        <div className="toolbar">
          <label style={{ fontWeight: 600 }}>
            Which day?{' '}
            <input
              type="date"
              className="search-input"
              style={{ width: 'auto', marginLeft: '8px' }}
              value={pastDayDate}
              onChange={e => setPastDayDate(e.target.value)}
              max={getTodayDateString()}
            />
          </label>
          <button type="button" className="primary-btn" onClick={handleStartAddingPastDay} disabled={!pastDayDate || isLoadingNew}>
            {isLoadingNew ? 'Opening…' : 'Continue'}
          </button>
          <button type="button" className="text-btn" onClick={() => { setIsAddingPastDay(false); setPastDayDate(''); }}>
            Cancel
          </button>
        </div>
      )}

      <div className="entries two">
        {paginatedHistory.map((record, index) => {
          const notes = [formatQuranMemorization(record.quranMemorization), record.otherActivities, record.shortcomings].filter(Boolean);
          const isToday = getLocalDateString(record.date, 'UTC') === getTodayDateString();
          return (
            <button
              key={String(record.date)}
              type="button"
              className="entry"
              onClick={() => setSelectedHistoryIndex((activePage - 1) * PAGE_SIZE + index)}
            >
              <span className="entry-main">
                <span className="entry-title">
                  {isToday ? 'Today' : new Date(record.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                </span>
                {notes.length > 0 && <span className="entry-sub clamp" style={{ WebkitLineClamp: 1 }}>{notes.join(', ')}</span>}
              </span>
              <DayMosaic habits={record.habits} />
              <span className="entry-end" style={{ minWidth: '44px' }}>{record.completedCount}/{record.totalCount}</span>
            </button>
          );
        })}
      </div>
      {filteredHistory.length === 0 && <p className="empty">No days saved for this time.</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setCurrentPage} />

      <IbadahDetailModal
        selectedRecord={selectedRecord}
        onClose={() => setSelectedHistoryIndex(null)}
      />

      {isEditingNew && editData && (
        <TodayTrackerModal
          isOpen={true}
          onClose={() => {
            setIsEditingNew(false);
            setIsAddingPastDay(false);
            setPastDayDate('');
            setEditData(null);
          }}
          dateStr={pastDayDate}
          initialTodayData={editData}
        />
      )}
    </>
  );
}
