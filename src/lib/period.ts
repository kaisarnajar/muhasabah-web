export type Period = 'day' | 'week' | 'month' | 'year' | 'all' | 'custom';

/** Both ends are included. Null means the range is open on that side. */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

function startOfDay(date: Date): Date {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

function endOfDay(date: Date): Date {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
}

/** The current day, week (from Monday), month or year in local time, or the custom dates. */
export function getPeriodRange(period: Period, customStart = '', customEnd = '', now: Date = new Date()): DateRange {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  switch (period) {
    case 'day':
      return { start: startOfDay(now), end: endOfDay(now) };
    case 'week': {
      const monday = day - ((now.getDay() + 6) % 7);
      return { start: new Date(year, month, monday), end: endOfDay(new Date(year, month, monday + 6)) };
    }
    case 'month':
      return { start: new Date(year, month, 1), end: endOfDay(new Date(year, month + 1, 0)) };
    case 'year':
      return { start: new Date(year, 0, 1), end: endOfDay(new Date(year, 11, 31)) };
    case 'custom':
      return {
        start: customStart ? startOfDay(new Date(customStart)) : null,
        end: customEnd ? endOfDay(new Date(customEnd)) : null,
      };
    case 'all':
      return { start: null, end: null };
  }
}

export function isInRange(date: Date, { start, end }: DateRange): boolean {
  return !(start && date < start) && !(end && date > end);
}

/**
 * The WEEK, MONTH, YEAR and CUSTOM tabs of the journal, recovery and fitness lists. Unlike getPeriodRange, a week has
 * no end, so later entries stay visible. TODAY is up to the caller: some lists hold dates, others exact times.
 */
export function matchesFilterTab(
  date: Date,
  tab: string,
  customStart: string,
  customEnd: string,
  weekStartsOn: 'sunday' | 'monday' = 'sunday',
): boolean {
  const now = new Date();
  switch (tab) {
    case 'WEEK': {
      const daysIntoWeek = weekStartsOn === 'monday' ? (now.getDay() + 6) % 7 : now.getDay();
      return date >= new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysIntoWeek);
    }
    case 'MONTH':
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    case 'YEAR':
      return date.getFullYear() === now.getFullYear();
    case 'CUSTOM':
      return !customStart || !customEnd || (date >= new Date(customStart) && date <= endOfDay(new Date(customEnd)));
    default:
      return true;
  }
}
