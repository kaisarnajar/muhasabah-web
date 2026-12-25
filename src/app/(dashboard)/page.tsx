import { getAuthenticatedUser } from '@/features/auth/actions';
import TimetableDashboardCard from '@/components/dashboard/TimetableDashboardCard';
import HijriDateDisplay from '@/components/ui/HijriDateDisplay';
import TopGoalCard from '@/components/dashboard/TopGoalCard';
import DashboardFinancialOverview from '@/components/dashboard/DashboardFinancialOverview';
import DashboardSpiritualOverview from '@/components/dashboard/DashboardSpiritualOverview';
import DashboardRecoveryStreakCard from '@/components/dashboard/DashboardRecoveryStreakCard';
import DashboardLedgerOverview from '@/components/dashboard/DashboardLedgerOverview';
import AlertBanner from '@/components/dashboard/AlertBanner';
import {
  SummaryBody, SummaryCard, SummaryEmpty, SummaryNote, SummaryText, SummaryTitle,
} from '@/components/dashboard/SummaryCard';
import { clampLines } from '@/components/ui/clampLines';
import { EVENT_STATUS_LABELS } from '@/lib/islamicEvents';
import { isArabicText } from '@/lib/text';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getDashboardData } from '@/features/dashboard/queries';

export default async function Dashboard() {
  const sessionUser = await getAuthenticatedUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const {
    spending, timetable, prayerDay, monthlyPrayerStats, recentGoodDeeds, recentShortcomings,
    latestGoal, topGoal, allGoals, latestDua, latestBook, latestFitnessLog, recovery, ledger,
    overdueTrackers, upcomingIslamicEvents,
  } = await getDashboardData(sessionUser);

  const streakDays = recovery.streakDays ?? 0;
  let streakText = 'No occurrences logged. Start your recovery journey!';
  if (recovery.streakDays === 0) {
    streakText = 'Last logged occurrence was today. Reset, refocus, and stay strong!';
  } else if (recovery.streakDays) {
    streakText = `${streakDays} ${streakDays === 1 ? 'day' : 'days'} clean recovery streak. Keep going!`;
  }

  const isArabicDua = isArabicText(latestDua?.content ?? '');

  return (
    <>
      {/* UMAR RA QUOTE */}
      <div className="quote-card" style={{ marginBottom: '24px' }}>
        {/* Decorative Quote Icon Background */}
        <span className="material-symbols-outlined quote-icon">format_quote</span>
        
        <p className="quote-arabic">
          حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا، وَزِنُوا أَعْمَالَكُمْ قَبْلَ أَنْ تُوزَنَ عَلَيْكُمْ
        </p>
        
        <div className="quote-divider">
          <div className="quote-divider-line" />
          <span className="material-symbols-outlined quote-divider-symbol">diamond</span>
          <div className="quote-divider-line" />
        </div>
        
        <p className="quote-english">
          "Hold yourselves accountable before you are held accountable, and weigh your deeds before they are weighed against you."
        </p>
        
        <div className="quote-author">
          <div className="quote-author-line" />
          <span className="quote-author-name">Umar ibn al-Khattab</span>
          <span className="quote-author-honorific">رضي الله عنه</span>
          <div className="quote-author-line" />
        </div>
      </div>

      {upcomingIslamicEvents.length > 0 && (
        <AlertBanner
          tone="gold"
          icon="brightness_3"
          title="Upcoming Islamic (Hijri) Event Alert"
          message={`You have ${upcomingIslamicEvents.length} event${upcomingIslamicEvents.length !== 1 ? 's' : ''} upcoming within 2 days:`}
          items={upcomingIslamicEvents.map(({ event, status }) => `🌙 ${event.title} (${event.dayLabel} — ${EVENT_STATUS_LABELS[status]})`)}
        />
      )}

      {overdueTrackers.length > 0 && (
        <AlertBanner
          tone="red"
          icon="warning"
          title="Periodic Tracker Alert"
          message={`You have ${overdueTrackers.length} hygiene/personal care tracker${overdueTrackers.length !== 1 ? 's' : ''} that crossed the 35-day limit:`}
          items={overdueTrackers.map(tracker => `⚠️ ${tracker.title} (${tracker.days} days ago)`)}
          action={
            <Link
              href="/tasks"
              className="primary-btn"
              style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textDecoration: 'none', boxShadow: 'none' }}
            >
              Update Now
            </Link>
          }
        />
      )}

      {/* HIJRI DATE DISPLAY */}
      <div style={{ marginBottom: '24px' }}>
        <HijriDateDisplay baseOffset={sessionUser.hijriOffset} />
      </div>

      {/* TOP GOAL NOTE SECTION */}
      <div style={{ marginBottom: '24px' }}>
        <TopGoalCard 
          topGoal={topGoal} 
          allGoals={allGoals} 
        />
      </div>

      {/* TIMETABLE SECTION */}
      <div style={{ marginBottom: '24px' }}>
        <TimetableDashboardCard timetable={timetable} prayerTimes={prayerDay?.timings} />
      </div>

      {/* SUMMARY GRIDS */}
      <div className="dashboard-summary-grid">
        
        {/* SPENDING SUMMARY */}
        <DashboardFinancialOverview
          dailySpending={Number(spending.today)}
          weeklySpending={Number(spending.week)}
          monthlySpending={Number(spending.month)}
          yearlySpending={Number(spending.year)}
        />

        {/* SPIRITUAL SUMMARY */}
        <DashboardSpiritualOverview
          monthlyPrayerStats={monthlyPrayerStats}
          recentGoodDeeds={recentGoodDeeds}
          recentShortcomings={recentShortcomings}
        />

        <SummaryCard title="Latest Goal" href="/goals">
          {latestGoal ? (
            <SummaryBody label={`${latestGoal.category} OBJECTIVE`}>
              <SummaryTitle>{latestGoal.title}</SummaryTitle>
              {latestGoal.description && <SummaryText>{latestGoal.description}</SummaryText>}
              {latestGoal.targetDate && (
                <SummaryNote icon="event">Deadline: {new Date(latestGoal.targetDate).toLocaleDateString()}</SummaryNote>
              )}
            </SummaryBody>
          ) : (
            <SummaryEmpty icon="target">No goals defined yet. Click to add!</SummaryEmpty>
          )}
        </SummaryCard>

        <SummaryCard title="Latest Supplication" href="/dua">
          {latestDua ? (
            <SummaryBody label={`${latestDua.category} DUA`}>
              <SummaryTitle>{latestDua.title}</SummaryTitle>
              <p
                className={isArabicDua ? 'arabic-text' : ''}
                style={{
                  margin: 0,
                  lineHeight: isArabicDua ? 2.3 : 1.6,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  direction: isArabicDua ? 'rtl' : 'ltr',
                  textAlign: isArabicDua ? 'right' : 'left',
                  fontFamily: isArabicDua ? 'var(--font-arabic)' : 'inherit',
                  fontSize: isArabicDua ? '22px' : '13px',
                  color: 'var(--c-on-surface-variant)',
                  ...clampLines(3),
                }}
              >
                {latestDua.content}
              </p>
              {latestDua.translation && (
                <p
                  className="text-label-sm"
                  style={{ margin: 0, fontStyle: 'italic', color: 'var(--c-on-surface-variant)', opacity: 0.8, ...clampLines(1) }}
                >
                  {latestDua.translation}
                </p>
              )}
            </SummaryBody>
          ) : (
            <SummaryEmpty icon="favorite">No supplications added yet. Click to add!</SummaryEmpty>
          )}
        </SummaryCard>

        <SummaryCard title="Latest Book" href="/books">
          {latestBook ? (
            <SummaryBody label="READING REFERENCE">
              <SummaryTitle>{latestBook.title}</SummaryTitle>
              {latestBook.author && (
                <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: 'var(--c-on-surface-variant)' }}>
                  by {latestBook.author}
                </p>
              )}
              {latestBook.notes && <SummaryText>{latestBook.notes}</SummaryText>}
              {latestBook.driveLink && <SummaryNote icon="link">Google Drive Link Available</SummaryNote>}
            </SummaryBody>
          ) : (
            <SummaryEmpty icon="menu_book">No books added yet. Click to add!</SummaryEmpty>
          )}
        </SummaryCard>

        <SummaryCard title="Latest Fitness Activity" href="/fitness">
          {latestFitnessLog ? (
            <SummaryBody label={latestFitnessLog.activity.toUpperCase()}>
              <SummaryTitle>
                {latestFitnessLog.duration} mins {latestFitnessLog.distance ? `• ${latestFitnessLog.distance}km` : ''}
              </SummaryTitle>
              {latestFitnessLog.notes && <SummaryText lines={2}>{latestFitnessLog.notes}</SummaryText>}
              <SummaryNote icon="event">
                {new Date(latestFitnessLog.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
              </SummaryNote>
            </SummaryBody>
          ) : (
            <SummaryEmpty icon="fitness_center">No fitness activities logged. Click to add!</SummaryEmpty>
          )}
        </SummaryCard>

        {/* HABIT TRACKER SUMMARY */}
        <DashboardRecoveryStreakCard
          streakDays={streakDays}
          streakText={streakText}
          latestRelapseDate={recovery.latest}
        />

        {/* LEDGER SUMMARY */}
        <DashboardLedgerOverview
          totalTheyOweMe={Number(ledger.theyOweMe)}
          totalIOweThem={Number(ledger.iOweThem)}
        />

      </div>
    </>
  );
}
