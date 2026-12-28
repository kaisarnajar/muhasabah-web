# Muhasabah

A personal website for taking account of the day: prayers and habits, tasks and goals, money, journal, library, body and time. The [Android app](https://github.com/kaisarnajar/muhasabah) uses the same account and data.

## What is in it

| Group | Pages |
|---|---|
| Today | The top goal as a growing tree, the five prayers, what comes next, the weekend list, the month's balance and other goals. Reminders are behind the bell. |
| Deen | Prayers and habits with their history, morning, evening and bedtime azkaar, and your own duas |
| Tasks | The weekend list, care reminders and goals |
| Money | Income and expenses with filters and a CSV export, and a ledger of who owes whom |
| Journal | Religious, career, office and miscellaneous entries |
| Library | Notes, books and documents, each with folders |
| Body | Fitness and recovery |
| Time | The day around the prayer times, the Hijri calendar and a focus timer |

The tree has as many leaves as the goal has progress. A prayer is an empty tile until it is logged, light green when it was prayed alone, and full green when it was prayed with jama'at.

Only the emails in `AUTHORIZED_EMAILS` can register or sign in. The website can be installed on a phone's home screen.

## Built with

Next.js 16 (App Router) and React 19, Prisma 7 on PostgreSQL, plain CSS with variables, `jose` and `bcryptjs` for sessions, Lucide icons, the Aladhan API for prayer times, Vitest. It runs on Vercel.

## Where things are

```
src/
├── app/            Pages, and the API of the Android app in api/v1 (see docs/API.md)
├── actions/        One place to import the shared server actions from
├── components/
│   ├── layout/     The side menu, and the tabs and bar on phones
│   ├── shelf/      The folders, search and list that notes, books and documents share
│   └── ui/         Dialog, DialogForm, DeleteConfirmButton, PeriodPicker, Pager and other small parts
├── features/       One folder per subject, with its server actions and components
└── lib/            Dates, money, sessions, Hijri dates, the database client
```

## Run it

Use a local PostgreSQL database, never the live one.

```bash
npm install
npx prisma db push      # creates the tables
npx prisma db seed      # example data, optional
npm run dev             # http://localhost:3000
```

`.env` needs:

| Variable | What it is |
|---|---|
| `DATABASE_URL` | The PostgreSQL database |
| `JWT_SECRET` | Signs the sessions. The live site refuses to sign anyone in without it. |
| `AUTHORIZED_EMAILS` | Who may register and sign in, separated by commas |
| `GLOBAL_PASSWORD` | The password new accounts start with |

The seed makes `test1@example.com` with a full set of data and `test2@example.com` with none, both with the password `password123`. `npm test` needs a local database named `muhasabah_test`.

## Look

- Colours, fonts and shared classes are at the top of `src/app/globals.css`. Light and dark follow the device.
- Young Serif for titles, Figtree for numbers and the rest, an IndoPak font for Arabic.
- Lists are plain rows with a line between them. A row opens a dialog, and editing and deleting are in there.
- Every dialog is `Dialog`, and every form in one is `DialogForm`, which saves the fields by their names.
- Amounts are always shown with `formatMoney`, in rupees.

## Database Schema (Key Models)

| Model | Key Fields / Description |
|---|---|
| `User` | name, email, passwordHash, latitude, longitude, locationName, calculationMethod, asrTiming, hijriOffset |
| `BookFolder` | name, userId |
| `Book` | title, author, driveLink, notes, folderId? |
| `DocumentFolder` | name, userId |
| `Document` | title, link, notes, folderId? |
| `NoteFolder` | name, userId |
| `Note` | title, content, folderId?, isPinned |
| `Transaction` | amount, description, category, type (INCOME/EXPENSE), date |
| `Goal` | title, description, category, priority, progress, targetDate, isCompleted, isTopGoal, reminders |
| `SpiritualHabit` | name, isPrayer |
| `SpiritualHabitLog` | habitId, date, isCompleted, prayedWithJamaat |
| `SpiritualDayLog` | date, quranMemorization, otherActivities, shortcomings |
| `JournalEntry` | content, category (OFFICE/LEARNING/MISC/RELIGIOUS), project, ticketId, workType, duration, location, activity, tag |
| `DailyTask` | title, isCompleted, targetDate, category |
| `WeekendTask` + `WeekendTaskLog` | Recurring weekly checklists & status history matrix |
| `FitnessLog` | activity, duration, distance, muscleGroup, exercisesCount, setsCount, repsCount, date |
| `FocusSession` | duration, label, completedAt |
| `RecurringTracker` | title, lastDone |
| `Person` + `DebtRecord` | Per-person credit/debit ledger with Paid/Pending status |
| `Dua` | title, content, translation, category |
| `TimeTable` | wakeUpTime, officeDeparture, officeReturn, gymPreference, maghribToIsha, ishaTillSleep, sleepTime |
| `RelapseLog` | date, notes |

---

## Setup & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Set DATABASE_URL and AUTHORIZED_EMAILS in .env

# 3. Push database schema
npx prisma db push

# 4. Generate Prisma Client
npx prisma generate

# 5. Seed with realistic mock data (optional)
npx prisma db seed

# 6. Run development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Test Accounts

After running `npx prisma db seed`:

| Email | Password | Data |
|---|---|---|
| `test1@example.com` | `password123` | Full realistic dataset |
| `test2@example.com` | `password123` | Clean / empty account |
