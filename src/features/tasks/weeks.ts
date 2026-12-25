/** The Monday of the week a local date falls in, as "2026-12-21". */
export function mondayOf(date: Date): string {
  const daysIntoWeek = (date.getDay() + 6) % 7;
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() - daysIntoWeek)).toISOString().split('T')[0];
}

/** "21 to 27 Dec 2026" for the week that starts on the given Monday. */
export function weekLabel(monday: string): string {
  const start = new Date(monday);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  const isOneMonth = start.getUTCMonth() === end.getUTCMonth();
  const from = start.toLocaleDateString('en-GB', { day: 'numeric', month: isOneMonth ? undefined : 'short', timeZone: 'UTC' });
  const to = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return `${from} to ${to}`;
}

/** "Yesterday" or "12 days ago" for a date stored without a time. */
export function daysAgo(stored: Date, now: Date = new Date()): string {
  const date = new Date(stored);
  const days = Math.round(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
      - Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())) / 86_400_000,
  );
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days > 1) return `${days} days ago`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
