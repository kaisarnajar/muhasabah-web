'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Moon, CheckCircle2, Circle, Settings, ScrollText, Plus } from 'lucide-react';
import { OPTIONAL_HABIT_NAMES } from '@/lib/spiritualHabits';
import { getPeriodRange, type Period } from '@/lib/period';
import {
  daysInRange, formatQuranMemorization, loggedTexts, prayerStats,
  type DayData, type HistoryRecord, type StatsDetail,
} from '@/features/religious/stats';

// Subcomponents
import TodayTrackerModal from './TodayTrackerModal';
import ManageHabitsModal from './ManageHabitsModal';
import PrayerStats from './PrayerStats';
import IbadahRegister from './IbadahRegister';
import InsightCard from './InsightCard';
import StatsDetailsModal from './StatsDetailsModal';

const AZKAAR_PAGES = [
  { href: '/religious/azkaar/morning-evening', label: 'Morning & Evening Azkaar' },
  { href: '/religious/azkaar/sleeping', label: 'Sleeping Azkaar' },
];

interface SpiritualDashboardProps {
  dateStr: string;
  initialTodayData: DayData;
  initialHistory: HistoryRecord[];
  allHabits: Array<{ id: number; name: string }>;
}

export default function SpiritualDashboard({
  dateStr,
  initialTodayData,
  initialHistory,
  allHabits,
}: SpiritualDashboardProps) {
  // Modal states
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Statistics Filter States
  const [statsFilter, setStatsFilter] = useState<Period>('month');
  const [statsCustomStart, setStatsCustomStart] = useState<string>('');
  const [statsCustomEnd, setStatsCustomEnd] = useState<string>('');
  const [isStatsCustomRangeOpen, setIsStatsCustomRangeOpen] = useState(false);
  const [activeStatsDetail, setActiveStatsDetail] = useState<StatsDetail | null>(null);

  const completedCount = initialTodayData.habits.filter(h => !OPTIONAL_HABIT_NAMES.has(h.name) && h.isCompleted).length;
  const totalCount = initialTodayData.habits.filter(h => !OPTIONAL_HABIT_NAMES.has(h.name)).length;

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const range = getPeriodRange(statsFilter, statsCustomStart, statsCustomEnd);
  const days = daysInRange(initialHistory, initialTodayData, dateStr, range);
  const goodDeeds = loggedTexts(days, 'otherActivities');
  const shortcomings = loggedTexts(days, 'shortcomings');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* PAGE HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Moon color="var(--c-primary)" size={28} />
          <h2 className="text-headline-md" style={{ margin: 0, fontWeight: 700 }}>Spiritual Tracker</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>

          <button
            onClick={() => setIsManageModalOpen(true)}
            className="primary-btn"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '10px 20px', 
              borderRadius: '12px', 
              backgroundColor: 'var(--c-primary)', 
              color: '#ffffff', 
              border: 'none',
              boxShadow: 'none',
              fontSize: '14px',
              fontWeight: 600,
              transition: 'var(--transition-fast)'
            }}
          >
            <Settings size={18} /> Manage Habits
          </button>
        </div>
      </div>

      {/* TODAY'S SUMMARY CARD */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <h3 className="text-title-md" style={{ margin: 0, fontWeight: 700 }}>Today&apos;s Progress</h3>
          <p className="text-body-md text-on-surface-variant" style={{ margin: 0, fontWeight: 500 }}>
            {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Summary Progress */}
        {totalCount > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span className="text-body-md" style={{ fontWeight: 600 }}>{completedCount} of {totalCount} completed</span>
              <span className="text-label-sm text-on-surface-variant">{totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'var(--c-surface-container-high)', overflow: 'hidden' }}>
              <div style={{
                width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%`,
                height: '100%',
                borderRadius: '4px',
                backgroundColor: completedCount === totalCount ? 'var(--c-primary)' : 'var(--c-primary)',
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        )}

        {/* Quick view of habits */}
        {totalCount > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px', marginBottom: '20px' }}>
            {initialTodayData.habits.map(habit => (
              <div key={habit.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {habit.isCompleted ? (
                  <CheckCircle2 size={16} color="var(--c-primary)" />
                ) : (
                  <Circle size={16} color="var(--c-on-surface-variant)" style={{ opacity: 0.5 }} />
                )}
                <span className="text-label-sm" style={{ color: habit.isCompleted ? 'var(--c-on-surface)' : 'var(--c-on-surface-variant)', opacity: habit.isCompleted ? 1 : 0.6 }}>
                  {habit.name}
                </span>
              </div>
            ))}
          </div>
        )}

        {initialTodayData.quranMemorization && (
          <div style={{
            marginTop: '8px',
            marginBottom: '20px',
            padding: '10px 14px',
            backgroundColor: 'color-mix(in srgb, var(--c-primary) 5%, transparent)',
            border: '1px solid color-mix(in srgb, var(--c-primary) 15%, transparent)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: 'var(--c-on-surface)'
          }}>
            <ScrollText size={16} color="var(--c-primary)" />
            <span style={{ fontWeight: 600 }}>Memorised today:</span>
            <span>{formatQuranMemorization(initialTodayData.quranMemorization)}</span>
          </div>
        )}

        {initialTodayData.otherActivities && (
          <div style={{
            marginTop: '8px',
            marginBottom: '20px',
            padding: '10px 14px',
            backgroundColor: 'color-mix(in srgb, var(--c-primary) 5%, transparent)',
            border: '1px solid color-mix(in srgb, var(--c-primary) 15%, transparent)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: 'var(--c-on-surface)'
          }}>
            <ScrollText size={16} color="var(--c-primary)" />
            <span style={{ fontWeight: 600 }}>Other activities:</span>
            <span>{initialTodayData.otherActivities}</span>
          </div>
        )}

        {initialTodayData.shortcomings && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: 'var(--c-surface-container-low)', borderRadius: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--c-error)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
            <span>{initialTodayData.shortcomings}</span>
          </div>
        )}

        <button
          onClick={() => setIsTrackerOpen(true)}
          className="primary-btn"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', width: '100%', justifyContent: 'center', fontSize: '16px', fontWeight: 700 }}
        >
          <Moon size={20} /> Open Tracker
        </button>
      </div>

      {/* AZKAAR COLLECTION LINK */}
      <div className="card" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'color-mix(in srgb, var(--c-primary) 10%, transparent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--c-primary)' }}>
            <ScrollText size={24} />
          </div>
          <div>
            <h3 className="text-title-md" style={{ margin: 0, fontWeight: 700 }}>Azkaar Collection</h3>
            <p className="text-body-sm text-on-surface-variant" style={{ margin: 0 }}>Authentic daily supplications from Hisnul Muslim</p>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {AZKAAR_PAGES.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '20px',
                backgroundColor: 'var(--c-primary-container)',
                color: 'var(--c-on-primary-container)',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid var(--c-primary)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--c-primary)';
                e.currentTarget.style.color = 'var(--c-on-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--c-primary-container)';
                e.currentTarget.style.color = 'var(--c-on-primary-container)';
              }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* MONTHLY PRAYER STATISTICS */}
      <PrayerStats
        statsFilter={statsFilter}
        setStatsFilter={setStatsFilter}
        statsCustomStart={statsCustomStart}
        setStatsCustomStart={setStatsCustomStart}
        statsCustomEnd={statsCustomEnd}
        setStatsCustomEnd={setStatsCustomEnd}
        isStatsCustomRangeOpen={isStatsCustomRangeOpen}
        setIsStatsCustomRangeOpen={setIsStatsCustomRangeOpen}
        monthlyStats={prayerStats(days, range)}
        setActiveStatsDetail={setActiveStatsDetail}
      />

      {/* ADDITIONAL STATISTICS (OTHER ACTIVITIES & SHORTCOMINGS) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

        <InsightCard
          icon={<Plus color="var(--c-primary)" size={22} />}
          title="Good Deeds Log"
          accentColor="var(--c-primary)"
          historyLabel="Logged Deeds History"
          entries={goodDeeds}
          emptyText="No other activities logged during this period."
          onClick={() => setActiveStatsDetail({ type: 'deeds', title: 'Good Deeds Log' })}
        />
        <InsightCard
          icon={<span className="material-symbols-outlined" style={{ color: 'var(--c-error)', fontSize: '22px' }}>error</span>}
          title="Recent Shortcomings"
          accentColor="var(--c-error)"
          historyLabel="Logged Shortcomings History"
          entries={shortcomings}
          emptyText="No shortcomings logged during this period."
          onClick={() => setActiveStatsDetail({ type: 'shortcomings', title: 'Recent Shortcomings' })}
        />
      </div>

      {/* IBADAH REGISTER */}
      <IbadahRegister initialHistory={initialHistory} />

      {/* TODAY'S TRACKER MODAL */}
      <TodayTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        dateStr={dateStr}
        initialTodayData={initialTodayData}
      />

      {/* MANAGE HABITS MODAL */}
      <ManageHabitsModal
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
        allHabits={allHabits}
      />

      {activeStatsDetail && mounted && (
        <StatsDetailsModal
          activeStatsDetail={activeStatsDetail}
          onClose={() => setActiveStatsDetail(null)}
          days={days}
        />
      )}
    </div>
  );
}
