import { beforeAll, describe, expect, it } from 'vitest';
import prisma from '@/lib/prisma';
import { newUser, type Client } from './api';

let owner: Client;
let intruder: Client;
beforeAll(async () => {
  owner = await newUser('owner');
  intruder = await newUser('intruder');
});

const transaction = { amount: '10.00', description: 'd', category: 'c', type: 'EXPENSE', date: '2026-01-05' };
const goal = { title: 'g', category: 'CAREER', priority: 'LOW', progress: 5 };
const fitness = { activity: 'Gym', duration: 30, date: '2026-01-05' };
const entry = { content: 'c', date: '2026-01-05' };

/** [name, collection, body to create, body to update (or null), method to update] */
const RESOURCES: Array<[string, unknown, unknown, 'put' | 'patch' | null]> = [
  ['/transactions', transaction, transaction, 'put'],
  ['/people', { name: 'P' }, null, null],
  ['/goals', goal, goal, 'put'],
  ['/spiritual/habits', { name: 'Witr' }, null, null],
  ['/journal', { ...entry, category: 'MISC' }, entry, 'put'],
  ['/tasks', { title: 't' }, { isCompleted: true }, 'patch'],
  ['/weekend-tasks', { title: 'w' }, null, null],
  ['/trackers', { title: 'r' }, { lastDone: '2026-01-05' }, 'patch'],
  ['/notes', { title: 'n', content: 'c' }, { title: 'x', content: 'x' }, 'put'],
  ['/notes/folders', { name: 'F' }, { name: 'G' }, 'put'],
  ['/books', { title: 'b' }, { title: 'x' }, 'put'],
  ['/books/folders', { name: 'F' }, { name: 'G' }, 'put'],
  ['/documents', { title: 'd', link: 'https://example.com' }, { title: 'x', link: 'https://example.com' }, 'put'],
  ['/documents/folders', { name: 'F' }, { name: 'G' }, 'put'],
  ['/duas', { title: 'd', content: 'c', category: 'GENERAL' }, { title: 'x', content: 'x', category: 'GENERAL' }, 'put'],
  ['/fitness', fitness, fitness, 'put'],
  ['/relapse-logs', { date: '2026-01-05T10:00:00Z' }, { date: '2026-01-06T10:00:00Z' }, 'put'],
  ['/focus-sessions', { duration: 25 }, { label: 'x' }, 'patch'],
];

it.each(RESOURCES)('%s belongs to its owner', async (path, create, update, method) => {
  const made = await owner.post(path, create);
  expect(made.status).toBe(201);
  const url = `${path}/${made.body.id}`;

  if (method) {
    expect((await intruder[method](url, update)).status).toBe(404);
    expect((await owner[method](url, update)).status).toBe(200);
  }
  expect((await intruder.del(url)).status).toBe(404);
  expect((await owner.del(url)).status).toBe(204);
  expect((await owner.del(url)).status).toBe(404);
});

describe('ids inside a request', () => {
  it.each([
    ['/notes', { title: 'n', content: 'c' }],
    ['/books', { title: 'b' }],
    ['/documents', { title: 'd', link: 'https://example.com' }],
  ])('%s refuses a folder of someone else', async (path, item) => {
    const folder = (await owner.post(`${path}/folders`, { name: 'Private' })).body.id;
    expect((await intruder.post(path, { ...item, folderId: folder })).status).toBe(404);
    const mine = (await intruder.post(path, item)).body;
    expect((await intruder.put(`${path}/${mine.id}`, { ...item, folderId: folder })).status).toBe(404);
    expect((await owner.post(path, { ...item, folderId: folder })).body.folderId).toBe(folder);
  });

  it('refuses debt records on a person of someone else', async () => {
    const person = (await owner.post('/people', { name: 'Zayd' })).body.id;
    const other = (await intruder.post('/people', { name: 'Zayd' })).body.id;
    const record = { amount: '5.00', type: 'CREDIT', date: '2026-01-05' };
    expect((await intruder.post(`/people/${person}/records`, record)).status).toBe(404);
    const made = (await owner.post(`/people/${person}/records`, record)).body.id;
    for (const via of [person, other]) {
      expect((await intruder.patch(`/people/${via}/records/${made}`, { status: 'PAID' })).status).toBe(404);
      expect((await intruder.del(`/people/${via}/records/${made}`)).status).toBe(404);
    }
    expect((await owner.patch(`/people/${person}/records/${made}`, { status: 'PAID' })).body.status).toBe('PAID');
  });

  it('refuses habits of someone else', async () => {
    const habit = (await owner.get('/spiritual/habits')).body.items[0].id;
    expect((await intruder.put(`/spiritual/days/2026-01-05/habits/${habit}`, { status: 'JAMAAT' })).status).toBe(404);
    const day = { habits: [{ id: habit, isCompleted: true, prayedWithJamaat: true }], otherActivities: '', shortcomings: '' };
    expect((await intruder.put('/spiritual/days/2026-01-05', day)).status).toBe(404);
    expect(await prisma.spiritualHabitLog.count({ where: { habitId: habit } })).toBe(0);
  });

  it('keeps the current top goal when the new one is not yours', async () => {
    const theirs = (await owner.post('/goals', goal)).body.id;
    const mine = (await intruder.post('/goals', goal)).body.id;
    expect((await intruder.put('/goals/top', { goalId: mine })).body.goal.id).toBe(mine);
    expect((await intruder.put('/goals/top', { goalId: theirs })).status).toBe(404);
    expect((await intruder.put('/goals/top', { goalId: theirs, title: 'x' })).status).toBe(404);
    const goals = (await intruder.get('/goals')).body.items;
    expect(goals.filter((g: { isTopGoal: boolean }) => g.isTopGoal).map((g: { id: number }) => g.id)).toEqual([mine]);
  });

  it('refuses weekly marks on a task of someone else', async () => {
    const task = (await owner.post('/weekend-tasks', { title: 'mine' })).body.id;
    expect((await intruder.put(`/weekend-tasks/${task}/weeks/2026-01-05`, { status: 'DONE' })).status).toBe(404);
  });
});

it('lists only your own records', async () => {
  await owner.post('/transactions', transaction);
  for (const path of ['/transactions', '/notes', '/people', '/goals', '/journal', '/fitness', '/relapse-logs']) {
    const ids = (await intruder.get(path)).body.items.map((i: { id: number }) => i.id);
    const theirs = (await owner.get(path)).body.items.map((i: { id: number }) => i.id);
    expect(ids.filter((id: number) => theirs.includes(id))).toEqual([]);
  }
});
