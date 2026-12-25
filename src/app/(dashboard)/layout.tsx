import Navigation from '@/components/layout/Navigation';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { EVENT_STATUS_LABELS, getUpcomingIslamicEvents } from '@/lib/islamicEvents';
import { overdueTrackers } from '@/features/dashboard/queries';

export interface AppNotification {
  type: 'TRACKER' | 'ISLAMIC_EVENT';
  title: string;
  days?: number;
  lastDone?: Date | null;
  statusLabel?: string;
  dayLabel?: string;
  description?: string;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionUser = await getAuthenticatedUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const now = new Date();
  const trackers = await prisma.recurringTracker.findMany({ where: { userId: sessionUser.id } });

  const notifications: AppNotification[] = [
    ...overdueTrackers(trackers, now).map(tracker => ({ type: 'TRACKER' as const, ...tracker })),
    ...getUpcomingIslamicEvents(now, sessionUser.hijriOffset, 2).map(({ event, status }) => ({
      type: 'ISLAMIC_EVENT' as const,
      title: event.title,
      statusLabel: EVENT_STATUS_LABELS[status],
      dayLabel: event.dayLabel,
      description: event.description,
    })),
  ];

  return (
    <div className="app-layout">
      <Navigation notifications={notifications} />
      <main className="main-content" style={{ width: '100%' }}>
        <div className="container-max">
          {children}
        </div>
      </main>
    </div>
  );
}
