import { RelapseLog } from '@prisma/client';

const DAY = 24 * 60 * 60 * 1000;

/** Whole days since the latest entry, with a kind word. */
export const calculateStreak = (logs: RelapseLog[]): { days: number; text: string } => {
  if (logs.length === 0) return { days: 0, text: 'Your count starts with the first day you want to remember.' };
  const latest = Math.max(...logs.map(log => new Date(log.date).getTime()));
  const days = Math.max(0, Math.floor((Date.now() - latest) / DAY));
  return { days, text: days === 0 ? 'Today is a new start.' : 'Keep going, one day at a time.' };
};

export const getCalendarGrid = (year: number) => {
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  
  const grid: (Date | null)[][] = [];
  let currentWeek: (Date | null)[] = Array(7).fill(null);
  
  const startDay = startDate.getDay();
  const cur = new Date(startDate);
  
  for (let i = startDay; i < 7; i++) {
    currentWeek[i] = new Date(cur);
    cur.setDate(cur.getDate() + 1);
  }
  grid.push(currentWeek);
  
  currentWeek = Array(7).fill(null);
  while (cur <= endDate) {
    const dayOfWeek = cur.getDay();
    currentWeek[dayOfWeek] = new Date(cur);
    if (dayOfWeek === 6 || cur.getTime() === endDate.getTime()) {
      grid.push(currentWeek);
      currentWeek = Array(7).fill(null);
    }
    cur.setDate(cur.getDate() + 1);
  }
  
  return grid;
};

export const getYearOptions = (initialLogs: RelapseLog[]) => {
  const yearsSet = new Set<number>();
  yearsSet.add(new Date().getFullYear());
  initialLogs.forEach(log => {
    yearsSet.add(new Date(log.date).getFullYear());
  });
  return Array.from(yearsSet).sort((a, b) => b - a);
};
