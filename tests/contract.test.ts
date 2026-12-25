import { beforeAll, describe, expect, it, vi } from 'vitest';
import { newUser, type Client } from './api';

let me: Client;
beforeAll(async () => { me = await newUser('crud'); });

const transaction = { amount: '10.00', description: 'Tea', category: 'Food & Dining', type: 'EXPENSE', date: '2026-01-05' };

describe('money', () => {
  it.each(['0.10', '0.01', '1234.50', '99999999.99', '33.3'])('keeps %s exact', async amount => {
    const res = await me.post('/transactions', { ...transaction, amount });
    expect(res.body.amount).toBe(amount === '33.3' ? '33.30' : amount);
  });

  it.each(['0', '0.00', '-5', '1.234', '1e5', '100000000', 'abc', '', 12.5, null])('refuses %j', async amount => {
    const res = await me.post('/transactions', { ...transaction, amount });
    expect(res.status).toBe(422);
    expect(res.body.error.fields.amount).toBeTruthy();
  });

  it('adds up balances without rounding errors', async () => {
    const id = (await me.post('/people', { name: 'Bilal' })).body.id;
    for (const amount of ['0.10', '0.20']) {
      await me.post(`/people/${id}/records`, { amount, type: 'CREDIT', date: '2026-01-05' });
    }
    await me.post(`/people/${id}/records`, { amount: '1.00', type: 'DEBIT', date: '2026-01-05' });
    expect((await me.get(`/people/${id}`)).body.netBalance).toBe('-0.70');
  });
});

describe('dates', () => {
  it('come back unchanged', async () => {
    const res = await me.post('/transactions', { ...transaction, date: '2024-02-29' });
    expect(res.body.date).toBe('2024-02-29');
    expect(res.body.createdAt).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  });

  it.each(['2026-02-30', '2026-13-01', '05-01-2026', '2026-1-5', '2026-01-05T00:00:00Z'])('refuses %s', async date => {
    expect((await me.post('/transactions', { ...transaction, date })).body.error.fields.date).toBeTruthy();
  });

  it('keeps the exact time of a recovery log', async () => {
    const res = await me.post('/relapse-logs', { date: '2026-01-05T23:45:00+05:30', notes: ' ' });
    expect(res.body).toMatchObject({ date: '2026-01-05T18:15:00.000Z', notes: null });
  });

  it('uses the day in India for a new task, not the server day', async () => {
    vi.useFakeTimers({ now: new Date('2026-03-10T20:00:00Z'), toFake: ['Date'] }); // 01:30 on 11 March in India
    try {
      expect((await me.post('/tasks', { title: 'a' })).body.targetDate).toBe('2026-03-11');
      expect((await me.post('/tasks', { title: 'b', category: 'TOMORROW' })).body.targetDate).toBe('2026-03-12');
      expect((await me.post('/tasks', { title: 'c', category: 'SOMEDAY' })).body.targetDate).toBeNull();
      expect((await me.get('/tasks?date=2026-03-11')).body.items.map((t: { title: string }) => t.title)).toEqual(['a']);
      expect((await me.get('/tasks?view=flexible')).body.items.map((t: { title: string }) => t.title)).toEqual(['c']);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('errors', () => {
  it('has one shape for broken JSON, bad ids and duplicates', async () => {
    expect((await me.post('/notes', '{oops')).body.error.code).toBe('bad_request');
    for (const id of ['0', '-1', 'abc', '1.5', '99999999999']) {
      expect((await me.del(`/notes/${id}`)).body.error.code).toBe('not_found');
    }
    await me.post('/notes/folders', { name: 'Work' });
    const res = await me.post('/notes/folders', { name: 'Work' });
    expect(res.status).toBe(409);
    expect(res.body.error.message).toBeTruthy();
  });

  it('hides the details of an unexpected failure', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await me.post('/notes', { title: 'secret title', content: 'bad \u0000 byte' });
    expect(res.status).toBe(500);
    expect(JSON.stringify([res.body, log.mock.calls])).not.toContain('secret title');
    log.mockRestore();
  });
});

describe('lists', () => {
  it('are paged, complete and in a stable order', async () => {
    for (let i = 0; i < 5; i++) await me.post('/duas', { title: `d${i}`, content: 'c', category: 'GENERAL' });
    const pages = await Promise.all([1, 2, 3, 4].map(p => me.get(`/duas?page=${p}&pageSize=2`)));
    expect(pages.map(p => p.body.items.length)).toEqual([2, 2, 1, 0]);
    expect(pages[0].body).toMatchObject({ page: 1, pageSize: 2, total: 5 });
    expect(new Set(pages.flatMap(p => p.body.items.map((d: { id: number }) => d.id))).size).toBe(5);
  });

  it('refuse a page size that is too large', async () => {
    expect((await me.get('/notes?pageSize=201')).status).toBe(422);
    expect((await me.get('/notes?page=0')).status).toBe(422);
  });

  it('filters transactions', async () => {
    await me.post('/transactions', { ...transaction, description: 'Salary', type: 'INCOME', category: 'Salary', date: '2025-06-15' });
    const q = async (query: string) => (await me.get(`/transactions?${query}`)).body.total;
    expect(await q('type=INCOME')).toBe(1);
    expect(await q('from=2025-06-15&to=2025-06-15')).toBe(1);
    expect(await q('from=2025-06-16&to=2025-06-30')).toBe(0);
    expect(await q('search=sALAry')).toBe(1);
    expect((await me.get('/transactions?type=OTHER')).status).toBe(422);
  });
});

describe('spiritual days', () => {
  type Habit = { id: number; name: string; isCompleted: boolean; prayedWithJamaat: boolean };
  const habitOf = (body: { habits: Habit[] }, name: string) => body.habits.find(h => h.name === name)!;

  it('starts with the five prayers and Azkaar, in order', async () => {
    const { body } = await me.get('/spiritual/days/2026-01-05');
    expect(body.habits.map((h: Habit) => h.name)).toEqual(['Fajr', 'Zuhur', 'Asr', 'Maghrib', 'Isha', 'Azkaar']);
  });

  it('records each prayer status, and repeating it changes nothing', async () => {
    const { id } = habitOf((await me.get('/spiritual/days/2026-01-05')).body, 'Fajr');
    const set = async (status: string) =>
      habitOf((await me.put(`/spiritual/days/2026-01-05/habits/${id}`, { status })).body, 'Fajr');
    expect(await set('JAMAAT')).toMatchObject({ isCompleted: true, prayedWithJamaat: true });
    expect(await set('JAMAAT')).toMatchObject({ isCompleted: true, prayedWithJamaat: true });
    expect(await set('INDIVIDUAL')).toMatchObject({ isCompleted: true, prayedWithJamaat: false });
    expect(await set('NONE')).toMatchObject({ isCompleted: false, prayedWithJamaat: false });
    expect((await me.put(`/spiritual/days/2026-01-05/habits/${id}`, { status: 'DONE' })).status).toBe(422);
  });

  it('saves a whole day, and only lets prayers be in jamaat', async () => {
    const day = (await me.get('/spiritual/days/2026-01-06')).body;
    const habits = day.habits.map((h: Habit) => ({ id: h.id, isCompleted: true, prayedWithJamaat: true }));
    const { body } = await me.put('/spiritual/days/2026-01-06', { habits, otherActivities: 'Charity', shortcomings: '' });
    expect(habitOf(body, 'Asr').prayedWithJamaat).toBe(true);
    expect(habitOf(body, 'Azkaar')).toMatchObject({ isCompleted: true, prayedWithJamaat: false });
    const history = (await me.get('/spiritual/history?from=2026-01-06&to=2026-01-06')).body;
    expect(history.items[0]).toMatchObject({ date: '2026-01-06', completedCount: 6, totalCount: 6, otherActivities: 'Charity' });
  });

  it('leaves the other notes alone when one changes', async () => {
    const quran = JSON.stringify({ surahNumber: 67, fromVerse: 1, toVerse: 5 });
    const { body } = await me.patch('/spiritual/days/2026-01-06', { quranMemorization: quran });
    expect(body).toMatchObject({ quranMemorization: quran, otherActivities: 'Charity' });
  });

  it('refuses the future, and deleting a default habit', async () => {
    expect((await me.patch('/spiritual/days/2999-01-01', { shortcomings: 'x' })).status).toBe(422);
    const { id } = habitOf((await me.get('/spiritual/days/2026-01-05')).body, 'Azkaar');
    expect((await me.del(`/spiritual/habits/${id}`)).status).toBe(409);
  });
});

describe('state changes', () => {
  it('completes, reopens and reprioritises a goal like the web', async () => {
    const { id } = (await me.post('/goals', { title: 'g', category: 'HEALTH', priority: 'HIGH' })).body;
    expect((await me.patch(`/goals/${id}`, { isCompleted: true })).body).toMatchObject({ isCompleted: true, progress: 100 });
    expect((await me.patch(`/goals/${id}`, { isCompleted: true })).body.isCompleted).toBe(true);
    expect((await me.patch(`/goals/${id}`, { progress: 40 })).body).toMatchObject({ isCompleted: false, progress: 40 });
    expect((await me.patch(`/goals/${id}`, { progress: 101 })).status).toBe(422);
  });

  it('pins to the requested state', async () => {
    const { id } = (await me.post('/notes', { title: 'n', content: 'c' })).body;
    for (const isPinned of [true, true, false]) {
      expect((await me.patch(`/notes/${id}`, { isPinned })).body.isPinned).toBe(isPinned);
    }
  });

  it('keeps notes when their folder is deleted', async () => {
    const folder = (await me.post('/notes/folders', { name: 'Temp' })).body.id;
    const note = (await me.post('/notes', { title: 'kept', content: 'c', folderId: folder })).body.id;
    await me.del(`/notes/folders/${folder}`);
    const kept = (await me.get('/notes?pageSize=200')).body.items.find((n: { id: number }) => n.id === note);
    expect(kept.folderId).toBeNull();
  });

  it('marks a week by its Monday', async () => {
    const { id } = (await me.post('/weekend-tasks', { title: 'Iron' })).body;
    expect((await me.put(`/weekend-tasks/${id}/weeks/2026-01-06`, { status: 'DONE' })).status).toBe(422);
    const url = `/weekend-tasks/${id}/weeks/2026-01-05`;
    expect((await me.put(url, { status: 'UNDONE' })).body.logs).toEqual([{ weekStartDate: '2026-01-05', status: 'UNDONE' }]);
    expect((await me.put(url, { status: 'UNMARKED' })).body.logs).toEqual([]);
  });

  it('changes only the timetable and settings that are sent', async () => {
    const before = (await me.get('/timetable')).body;
    const after = (await me.patch('/timetable', { wakeUpTime: '04:45' })).body;
    expect(after).toEqual({ ...before, wakeUpTime: '04:45' });
    expect((await me.patch('/timetable', { sleepTime: '25:00' })).status).toBe(422);
    expect((await me.patch('/settings', { hijriOffset: -1 })).body.settings).toMatchObject({ hijriOffset: -1, calculationMethod: 1 });
    expect((await me.patch('/settings', { calculationMethod: 6 })).status).toBe(422);
  });
});
