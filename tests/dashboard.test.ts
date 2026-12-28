import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getHomeData } from '@/features/dashboard/home';
import { getSpending, overdueTrackers, recoveryStreakDays } from '@/features/dashboard/queries';
import { toAladhanDate } from '@/features/timetable/queries';
import { addDays } from '@/lib/dateUtils';
import prisma from '@/lib/prisma';
import { newUser, type Client } from './api';

let me: Client;
const fetchMock = vi.fn();
beforeAll(async () => {
  me = await newUser('dash');
  vi.stubGlobal('fetch', fetchMock);
});
afterAll(() => vi.unstubAllGlobals());

const aladhan = (date: string) => ({
  timings: { Fajr: '05:22 (IST)', Dhuhr: '12:20 (IST)' }, date: { gregorian: { date } }, meta: { timezone: 'Asia/Kolkata' },
});

describe('prayer times', () => {
  it('asks Aladhan in day-month-year order', () => expect(toAladhanDate('2026-07-04')).toBe('04-07-2026'));

  it('are empty without a location', async () => {
    expect((await me.get('/prayer-times')).body).toEqual({ hasLocation: false, days: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns clean times for a range', async () => {
    await me.patch('/settings', { location: { latitude: 12.97, longitude: 77.59, locationName: 'Bengaluru' } });
    fetchMock.mockResolvedValueOnce(Response.json({ data: [aladhan('31-12-2026'), aladhan('01-01-2027')] }));
    const { body } = await me.get('/prayer-times?from=2026-12-31&days=2');
    expect(fetchMock.mock.calls[0][0]).toContain('/calendar/from/31-12-2026/to/01-01-2027?');
    expect(body.days[1]).toEqual({ date: '2027-01-01', timings: { Fajr: '05:22', Dhuhr: '12:20' }, timezone: 'Asia/Kolkata' });
  });

  it('still answers when Aladhan is down', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('offline'));
    expect((await me.get('/prayer-times')).body).toEqual({ hasLocation: true, days: [] });
    expect((await me.get('/dashboard')).body.prayerDay).toBeNull();
    log.mockRestore();
  });
});

it('sums spending from the start of the week, month and year', async () => {
  const add = (date: string, amount: string, type = 'EXPENSE') =>
    me.post('/transactions', { date, amount, type, description: 'd', category: 'c' });
  // 2026-03-04 is a Wednesday; its week starts on Sunday 1 March.
  await Promise.all([
    add('2026-03-04', '0.10'), add('2026-03-01', '0.20'), add('2026-02-28', '1.00'), add('2025-12-31', '5.00'),
    add('2026-03-04', '99.00', 'INCOME'),
  ]);
  const spending = await getSpending(me.user.id, '2026-03-04');
  expect(Object.values(spending).map(v => v.toFixed(2))).toEqual(['0.10', '0.30', '0.30', '1.30']);
});

it('counts whole days of recovery', () => {
  const now = new Date('2026-01-10T12:00:00Z');
  expect(recoveryStreakDays(null, now)).toBeNull();
  expect(recoveryStreakDays(new Date('2026-01-09T12:00:01Z'), now)).toBe(0);
  expect(recoveryStreakDays(new Date('2026-01-09T12:00:00Z'), now)).toBe(1);
  expect(recoveryStreakDays(new Date('2026-01-11T12:00:00Z'), now)).toBe(0);
});

it('warns after 35 days, or when never done', () => {
  const now = new Date('2026-02-10T00:00:00Z');
  const lastDone = (days: number) => new Date(now.getTime() - days * 86_400_000);
  expect(overdueTrackers([
    { title: 'Trim Toenails', lastDone: lastDone(35) },
    { title: 'Trim Fingernails', lastDone: lastDone(36) },
    { title: 'Remove Body Hair', lastDone: null },
    { title: 'Haircut', lastDone: null },
  ], now).map(t => [t.title, t.days])).toEqual([['Trim Fingernails', 36], ['Remove Body Hair', 36]]);
});

it('moves dates across months and leap days', () => {
  expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
});

it('fills the home screen', async () => {
  await prisma.goal.create({ data: { userId: me.user.id, title: 'Latest' } });
  const { status, body } = await me.get('/dashboard');
  expect(status).toBe(200);
  expect(body.spiritual.habits).toHaveLength(6);
  expect(body.topGoal.title).toBe('Latest');
  expect(body.ledger).toEqual({ theyOweMe: '0.00', iOweThem: '0.00' });
  expect(body.recovery).toEqual({ latest: null, streakDays: null });
});

it('keeps the same goal on the home page when its progress is saved', async () => {
  const user = await prisma.user.findUniqueOrThrow({ where: { email: 'dash@test.local' } });
  await prisma.goal.deleteMany({ where: { userId: user.id } });
  const createdAt = new Date('2026-12-01');
  await prisma.goal.createMany({ data: ['First', 'Second', 'Third'].map(title => ({ title, createdAt, userId: user.id })) });
  const { topGoal } = await getHomeData(user);
  await prisma.goal.update({ where: { id: topGoal!.id }, data: { progress: 60 } });
  expect((await getHomeData(user)).topGoal).toMatchObject({ id: topGoal!.id, progress: 60 });
  await prisma.goal.update({ where: { id: topGoal!.id }, data: { isCompleted: true } });
  expect((await getHomeData(user)).topGoal!.id).not.toBe(topGoal!.id);
});
