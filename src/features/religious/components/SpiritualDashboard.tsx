'use client';

import { useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import PeriodPicker, { PERIODS } from '@/components/ui/PeriodPicker';
import type { PrayerTimings } from '@/features/timetable/slots';
import { OPTIONAL_HABIT_NAMES, PRAYER_HABIT_NAMES } from '@/lib/spiritualHabits';
import { getPeriodRange, type Period } from '@/lib/period';
import {
  daysInRange, formatQuranMemorization, loggedTexts, prayerStats,
  type DayData, type HistoryRecord, type StatsDetail,
} from '@/features/religious/stats';

// Subcomponents
import TodayTrackerModal from './TodayTrackerModal';
import ManageHabitsModal from './ManageHabitsModal';
import PrayerStats from './PrayerStats';
import PrayerRow from './PrayerRow';
import IbadahRegister from './IbadahRegister';
import InsightCard from './InsightCard';
import StatsDetailsModal from './StatsDetailsModal';

interface SpiritualDashboardProps {
  dateStr: string;
  initialTodayData: DayData;
  initialHistory: HistoryRecord[];
  allHabits: Array<{ id: number; name: string }>;
  timings: PrayerTimings | null;
  /** Opens the check-in at once, for the button on the home page. */
  startCheckIn: boolean;
}

export default function SpiritualDashboard({
  dateStr,
  initialTodayData,
  initialHistory,
  allHabits,
  timings,
  startCheckIn,
}: SpiritualDashboardProps) {
  const [isTrackerOpen, setIsTrackerOpen] = useState(startCheckIn);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  const [statsFilter, setStatsFilter] = useState<Period>('month');
  const [statsCustomStart, setStatsCustomStart] = useState<string>('');
  const [statsCustomEnd, setStatsCustomEnd] = useState<string>('');
  const [activeStatsDetail, setActiveStatsDetail] = useState<StatsDetail | null>(null);

  const completedCount = initialTodayData.habits.filter(h => !OPTIONAL_HABIT_NAMES.has(h.name) && h.isCompleted).length;
  const totalCount = initialTodayData.habits.filter(h => !OPTIONAL_HABIT_NAMES.has(h.name)).length;

  const range = getPeriodRange(statsFilter, statsCustomStart, statsCustomEnd);
  const days = daysInRange(initialHistory, initialTodayData, dateStr, range);
  const goodDeeds = loggedTexts(days, 'otherActivities');
  const shortcomings = loggedTexts(days, 'shortcomings');

  const others = initialTodayData.habits.filter(h => !PRAYER_HABIT_NAMES.has(h.name));
  const notes = [
    { label: 'Memorised', text: initialTodayData.quranMemorization && formatQuranMemorization(initialTodayData.quranMemorization) },
    { label: 'Good deeds', text: initialTodayData.otherActivities },
    { label: 'Shortcomings', text: initialTodayData.shortcomings },
  ].filter(({ text }) => text);

  return (
    <div>
      <section className="panel">
        <div className="section-head first">
          <h2>Today</h2>
          <span>{completedCount} of {totalCount} done</span>
        </div>
        <PrayerRow dateStr={dateStr} habits={initialTodayData.habits} timings={timings} />
        <ul className="chips">
          {others.map(habit => (
            <li key={habit.id} className={habit.isCompleted ? 'done' : ''}>
              {habit.isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              {habit.name}
            </li>
          ))}
        </ul>
        {notes.length > 0 && (
          <dl className="day-notes">
            {notes.map(({ label, text }) => <div key={label}><dt>{label}</dt><dd className="clamp">{text}</dd></div>)}
          </dl>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', marginTop: '20px' }}>
          <button type="button" className="primary-btn" onClick={() => setIsTrackerOpen(true)}>Check in</button>
          <button type="button" className="text-btn" onClick={() => setIsManageModalOpen(true)}>Change habits</button>
        </div>
      </section>

      <div className="section-head">
        <h2>How it is going</h2>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <PeriodPicker
            options={PERIODS}
            value={statsFilter}
            onChange={period => setStatsFilter(period as Period)}
            start={statsCustomStart}
            end={statsCustomEnd}
            onDates={(start, end) => {
              setStatsCustomStart(start);
              setStatsCustomEnd(end);
              setStatsFilter('custom');
            }}
          />
        </span>
      </div>
      <div className="panel" style={{ marginBottom: '20px', paddingBlock: '8px' }}>
        <PrayerStats stats={prayerStats(days, range)} onOpen={setActiveStatsDetail} />
      </div>

      <div className="insights">
        <InsightCard
          title="Good deeds"
          entries={goodDeeds}
          emptyText="None written down for this time."
          onClick={() => setActiveStatsDetail({ type: 'deeds', title: 'Good deeds' })}
        />
        <InsightCard
          title="Shortcomings"
          entries={shortcomings}
          emptyText="None written down for this time."
          onClick={() => setActiveStatsDetail({ type: 'shortcomings', title: 'Shortcomings' })}
        />
      </div>

      <IbadahRegister initialHistory={initialHistory} />

      {isTrackerOpen && (
        <TodayTrackerModal onClose={() => setIsTrackerOpen(false)} dateStr={dateStr} initialTodayData={initialTodayData} />
      )}
      {isManageModalOpen && <ManageHabitsModal onClose={() => setIsManageModalOpen(false)} allHabits={allHabits} />}
      {activeStatsDetail && (
        <StatsDetailsModal activeStatsDetail={activeStatsDetail} onClose={() => setActiveStatsDetail(null)} days={days} />
      )}
    </div>
  );
}
