import type {
  Book, DailyTask, DebtRecord, Document, Dua, FitnessLog, FocusSession, Goal, JournalEntry, Note, Prisma,
  RecurringTracker, RelapseLog, TimeTable, Transaction, User, WeekendTask, WeekendTaskLog,
} from '@prisma/client';

/** The JSON contract: money as decimal strings, dates as YYYY-MM-DD, times as ISO 8601 UTC. */
export const amount = (value: Prisma.Decimal) => value.toFixed(2);
export const day = (value: Date) => value.toISOString().substring(0, 10);
export const optionalDay = (value: Date | null) => value && day(value);
export const time = (value: Date) => value.toISOString();

export const toUser = (u: User) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  createdAt: time(u.createdAt),
  settings: {
    latitude: u.latitude,
    longitude: u.longitude,
    locationName: u.locationName,
    calculationMethod: u.calculationMethod,
    asrTiming: u.asrTiming,
    hijriOffset: u.hijriOffset,
  },
});

export const toTransaction = (t: Transaction) => ({
  id: t.id, amount: amount(t.amount), description: t.description, category: t.category, type: t.type,
  date: day(t.date), createdAt: time(t.createdAt),
});

export const toDebtRecord = (d: DebtRecord) => ({
  id: d.id, personId: d.personId, amount: amount(d.amount), type: d.type, status: d.status, notes: d.notes,
  date: day(d.date), createdAt: time(d.createdAt),
});

export const toGoal = (g: Goal) => ({
  id: g.id, title: g.title, description: g.description, category: g.category, priority: g.priority,
  progress: g.progress, targetDate: optionalDay(g.targetDate), isCompleted: g.isCompleted, isTopGoal: g.isTopGoal,
  reminders: g.reminders, createdAt: time(g.createdAt),
});

export const toJournalEntry = (e: JournalEntry) => ({
  id: e.id, category: e.category, content: e.content, subject: e.subject, project: e.project, ticketId: e.ticketId,
  workType: e.workType, duration: e.duration, location: e.location, activity: e.activity, tag: e.tag,
  isPinned: e.isPinned, date: day(e.date), createdAt: time(e.createdAt),
});

export const toTask = (t: DailyTask) => ({
  id: t.id, title: t.title, isCompleted: t.isCompleted, targetDate: optionalDay(t.targetDate), category: t.category,
  createdAt: time(t.createdAt),
});

export const toWeekendTask = (t: WeekendTask & { logs: WeekendTaskLog[] }) => ({
  id: t.id, title: t.title, order: t.order,
  logs: t.logs.map(l => ({ weekStartDate: day(l.weekStartDate), status: l.status })),
});

export const toTracker = (t: RecurringTracker) => ({
  id: t.id, title: t.title, lastDone: optionalDay(t.lastDone), createdAt: time(t.createdAt),
});

export const toFolder = (f: { id: number; name: string; createdAt: Date }) => ({
  id: f.id, name: f.name, createdAt: time(f.createdAt),
});

export const toNote = (n: Note) => ({
  id: n.id, folderId: n.folderId, title: n.title, content: n.content, isPinned: n.isPinned,
  createdAt: time(n.createdAt), updatedAt: time(n.updatedAt),
});

export const toBook = (b: Book) => ({
  id: b.id, folderId: b.folderId, title: b.title, author: b.author, driveLink: b.driveLink, notes: b.notes,
  date: day(b.date), createdAt: time(b.createdAt),
});

export const toDocument = (d: Document) => ({
  id: d.id, folderId: d.folderId, title: d.title, link: d.link, notes: d.notes,
  date: day(d.date), createdAt: time(d.createdAt),
});

export const toDua = (d: Dua) => ({
  id: d.id, title: d.title, content: d.content, translation: d.translation, category: d.category,
  createdAt: time(d.createdAt),
});

export const toFitnessLog = (f: FitnessLog) => ({
  id: f.id, activity: f.activity, duration: f.duration, distance: f.distance?.toFixed(2) ?? null, notes: f.notes,
  muscleGroup: f.muscleGroup, exercisesCount: f.exercisesCount, setsCount: f.setsCount, repsCount: f.repsCount,
  date: day(f.date), createdAt: time(f.createdAt),
});

export const toRelapseLog = (r: RelapseLog) => ({
  id: r.id, date: time(r.date), notes: r.notes, createdAt: time(r.createdAt),
});

export const toFocusSession = (s: FocusSession) => ({
  id: s.id, duration: s.duration, label: s.label, completedAt: time(s.completedAt),
});

export const toTimetable = (t: TimeTable) => ({
  wakeUpTime: t.wakeUpTime, tillSunrise: t.tillSunrise, sunriseTillOffice: t.sunriseTillOffice,
  officeDeparture: t.officeDeparture, officeReturn: t.officeReturn, gymPreference: t.gymPreference,
  maghribToIsha: t.maghribToIsha, ishaTillSleep: t.ishaTillSleep, sleepTime: t.sleepTime,
});
