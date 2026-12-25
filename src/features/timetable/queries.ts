import type { User } from '@prisma/client';
import prisma from '@/lib/prisma';

export async function getOrCreateTimeTable(userId: number) {
  return (
    (await prisma.timeTable.findUnique({ where: { userId } })) ??
    (await prisma.timeTable.create({ data: { userId } }))
  );
}

export type PrayerLocation = Pick<User, 'latitude' | 'longitude' | 'calculationMethod' | 'asrTiming'>;

export interface PrayerDay {
  date: string; // YYYY-MM-DD
  timings: Record<string, string>; // "HH:mm"
  timezone: string | null;
}

interface AladhanDay {
  timings: Record<string, string>;
  date: { gregorian: { date: string } };
  meta?: { timezone?: string };
}

/** Aladhan reads dates as DD-MM-YYYY. Given YYYY-MM-DD it silently answers for a different year. */
export function toAladhanDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${day}-${month}-${year}`;
}

function fromAladhanDate(dateStr: string): string {
  const [day, month, year] = dateStr.split('-');
  return `${year}-${month}-${day}`;
}

function toPrayerDay(day: AladhanDay): PrayerDay {
  return {
    date: fromAladhanDate(day.date.gregorian.date),
    // The range endpoint answers "05:12 (IST)".
    timings: Object.fromEntries(Object.entries(day.timings).map(([name, time]) => [name, time.substring(0, 5)])),
    timezone: day.meta?.timezone ?? null,
  };
}

/** Prayer times from `from` to `to` (YYYY-MM-DD, inclusive), or null when no location is set or Aladhan fails. */
export async function fetchPrayerDays(user: PrayerLocation, from: string, to: string = from): Promise<PrayerDay[] | null> {
  if (!user.latitude || !user.longitude) return null;

  const query = `latitude=${user.latitude}&longitude=${user.longitude}&method=${user.calculationMethod ?? 1}&school=${user.asrTiming ?? 0}`;
  const path = from === to
    ? `timings/${toAladhanDate(from)}`
    : `calendar/from/${toAladhanDate(from)}/to/${toAladhanDate(to)}`;
  try {
    const res = await fetch(`https://api.aladhan.com/v1/${path}?${query}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const { data } = (await res.json()) as { data?: AladhanDay | AladhanDay[] };
    if (!data) return null;
    return (Array.isArray(data) ? data : [data]).map(toPrayerDay);
  } catch (e) {
    console.error('Failed to fetch prayer times:', e instanceof Error ? e.name : 'unknown error');
    return null;
  }
}
