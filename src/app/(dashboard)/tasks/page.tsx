import { getWeekendTasks, getRecurringTrackers } from '@/features/tasks/actions';
import WeekendTasksClient from '@/features/tasks/components/WeekendTasksClient';
import RecurringTrackers from '@/components/dashboard/RecurringTrackers';
import { ensureDefaultTrackers, ensureDefaultWeekendTasks } from '@/features/tasks/queries';
import { getAuthenticatedUser } from '@/features/auth/actions';

export default async function TasksPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  await Promise.all([ensureDefaultWeekendTasks(user.id), ensureDefaultTrackers(user.id)]);
  const [tasks, trackers] = await Promise.all([
    getWeekendTasks(),
    getRecurringTrackers(),
  ]);

  const uniqueTasks = Array.from(new Map(tasks.map(item => [item.title, item])).values());

  return (
    <div style={{ padding: '0 24px 60px 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <WeekendTasksClient initialTasks={uniqueTasks} />
      <RecurringTrackers initialTrackers={trackers} />
    </div>
  );
}

