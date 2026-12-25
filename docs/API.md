# Mobile API (`/api/v1`)

The JSON API behind the Android app. It runs in this Next.js app, uses the same server actions as the website, and
reads and writes the same data.

## Basics

- **Auth:** send `Authorization: Bearer <token>` on every request except login. Cookies are ignored.
- **Body:** JSON. `PUT` replaces the editable fields, `PATCH` changes only what is sent.
- **Success:** `200` with data, `201` with the new record, `204` with no body after a delete.
- **Caching:** every response has `Cache-Control: no-store`.
- **Someone else's record** answers `404`, exactly like a missing one.

| Value | Format | Example |
|---|---|---|
| Money, distance | decimal string | `"250.00"` |
| Date only | `YYYY-MM-DD` | `"2026-01-31"` |
| Moment in time | ISO 8601, UTC | `"2026-01-31T18:15:00.000Z"` |
| Time of day | `HH:mm`, 24-hour | `"05:30"` |

"Today" is always the day in `Asia/Kolkata`, whatever the time zone of the phone or server.

### Errors

```json
{ "error": { "code": "validation_failed", "message": "Please check the highlighted fields.", "fields": { "amount": "…" } } }
```

| Status | `code` |
|---|---|
| 400 | `bad_request` (broken JSON) |
| 401 | `unauthorized` (sign in again), `invalid_credentials` |
| 403 | `forbidden` (email not on the allow-list) |
| 404 | `not_found` |
| 409 | `conflict` (duplicate name, default habit) |
| 422 | `validation_failed`, with `fields` |
| 429 | `rate_limited`, with a `Retry-After` header in seconds |
| 503 | `not_configured` (the server has no `GLOBAL_PASSWORD`) |
| 500 | `internal_error` |

### Pages

Lists marked *paged* take `?page=1&pageSize=50` (at most 200) and answer
`{ "items": [], "page": 1, "pageSize": 50, "total": 0 }`. Other lists answer `{ "items": [] }`.

## Account

| Method | Path | Body / notes |
|---|---|---|
| POST | `/auth/login` | `email`, `password` → `token`, `expiresAt`, `user` |
| POST | `/auth/refresh` | A new 30-day token for one that is still valid |
| GET, PUT | `/me` | `name`, `email` (must be on the allow-list) |
| PATCH | `/settings` | `location {latitude, longitude, locationName}`, `calculationMethod` (1, 2, 3, 4, 5, 7, 12, 13, 14), `asrTiming` (0 earlier, 1 later), `hijriOffset` |

Tokens are signed with `JWT_SECRET`, last 30 days and carry their own audience, so a mobile token isn't a web cookie
or the other way round. Every request checks again that the user exists and the email is authorized. There is no list
of issued tokens: signing out forgets the token on the phone, and changing `JWT_SECRET` ends every session.

Login allows 5 failures per email and address, and 20 per address, in 15 minutes. The count is in the memory of each
serverless instance, so it slows guessing down but is not a strict limit. That needs a shared store such as Redis.

## Home

| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard` | Everything on the home screen in one response |
| GET | `/prayer-times?from=&days=1` | At most 31 days. `days` is empty without a location or when Aladhan can't be reached |
| GET, PATCH | `/timetable` | `wakeUpTime`, `tillSunrise`, `sunriseTillOffice`, `officeDeparture`, `officeReturn`, `gymPreference`, `maghribToIsha`, `ishaTillSleep`, `sleepTime` |

## Deen

| Method | Path | Body / notes |
|---|---|---|
| GET, POST | `/spiritual/habits` | `name` |
| DELETE | `/spiritual/habits/{id}` | Also deletes its history. Default habits answer `409` |
| GET | `/spiritual/days/{date}` | Habits and notes of one day |
| PUT | `/spiritual/days/{date}` | `habits [{id, isCompleted, prayedWithJamaat}]`, `otherActivities`, `shortcomings` |
| PATCH | `/spiritual/days/{date}` | Any of `quranMemorization`, `otherActivities`, `shortcomings` |
| PUT | `/spiritual/days/{date}/habits/{habitId}` | `status`: `NONE`, `INDIVIDUAL`, `JAMAAT` for the five prayers; `NONE`, `DONE` for the rest |
| GET | `/spiritual/history?from=&to=` | *Paged*, newest day first |
| GET, POST | `/duas` | *Paged*. `title`, `content`, `translation`, `category` (`PERSONAL`, `FAMILY`, `CAREER`, `GENERAL`) |
| PUT, DELETE | `/duas/{id}` | |

`quranMemorization` holds JSON text, `{"surahNumber":67,"fromVerse":1,"toVerse":5}`. Older entries can be free text.
Future days are refused.

## Tasks

| Method | Path | Body / notes |
|---|---|---|
| GET | `/tasks?date=` or `?view=flexible\|history` | *Paged*. Everything without a filter |
| POST | `/tasks` | `title`, `category` (`TODAY`, `TOMORROW`, `UPCOMING`, `LATER`, `SOMEDAY`, `UNDATED`), `targetDate` |
| PATCH, DELETE | `/tasks/{id}` | `isCompleted` |
| GET, POST | `/weekend-tasks` | `title`. Each task has `logs [{weekStartDate, status}]` |
| DELETE | `/weekend-tasks/{id}` | Also deletes its weekly marks |
| PUT | `/weekend-tasks/{id}/weeks/{monday}` | `status`: `DONE`, `UNDONE`, `UNMARKED` |
| GET, POST | `/trackers` | `title` (unique) |
| PATCH, DELETE | `/trackers/{id}` | `lastDone` (a date or `null`) |

## Money

| Method | Path | Body / notes |
|---|---|---|
| GET | `/transactions?type=&category=&from=&to=&search=` | *Paged* |
| POST | `/transactions` | `amount`, `description`, `category`, `type` (`INCOME`, `EXPENSE`), `date` |
| PUT, DELETE | `/transactions/{id}` | |
| GET, POST | `/people` | *Paged*. `name` (unique). Includes `records` and `netBalance` |
| GET, DELETE | `/people/{id}` | Deleting also deletes all records of the person |
| POST | `/people/{id}/records` | `amount`, `type` (`CREDIT` they owe you, `DEBIT` you owe them), `date`, `notes` |
| PATCH, DELETE | `/people/{id}/records/{recordId}` | `status`: `PENDING`, `PAID` |

A positive `netBalance` means they owe you. Paid records still count towards it, as on the website.

## Goals and journal

| Method | Path | Body / notes |
|---|---|---|
| GET, POST | `/goals` | *Paged*. `title`, `description`, `category` (`RELIGIOUS`, `CAREER`, `FINANCES`, `HEALTH`, `PERSONAL`), `priority` (`LOW`, `MEDIUM`, `HIGH`), `targetDate`, `reminders` |
| PUT, DELETE | `/goals/{id}` | PUT also needs `progress` (0 to 100) |
| PATCH | `/goals/{id}` | Either `isCompleted` or `progress` |
| PUT | `/goals/top` | `{goalId}` picks one, `{goalId: null}` clears it, `{title, description}` creates one |
| GET, POST | `/journal?category=` | *Paged*. `category` (`OFFICE`, `LEARNING`, `RELIGIOUS`, `MISC`), `content`, `date`, and optional `subject`, `project`, `ticketId`, `workType`, `duration`, `location`, `activity`, `tag` |
| PUT, PATCH, DELETE | `/journal/{id}` | PUT can't change the category. PATCH takes `isPinned` |

## Library and more

| Method | Path | Body / notes |
|---|---|---|
| GET, POST | `/notes` | *Paged*. `title`, `content`, `folderId` |
| PUT, PATCH, DELETE | `/notes/{id}` | PATCH takes `isPinned` |
| GET, POST | `/books` | *Paged*. `title`, `author`, `driveLink`, `notes`, `folderId` |
| PUT, DELETE | `/books/{id}` | |
| GET, POST | `/documents` | *Paged*. `title`, `link`, `notes`, `folderId` |
| PUT, DELETE | `/documents/{id}` | |
| GET, POST | `/notes/folders`, `/books/folders`, `/documents/folders` | `name` (unique) |
| PUT, DELETE | `…/folders/{id}` | Deleting a folder keeps its items, unfiled |
| GET, POST | `/fitness` | *Paged*. `activity`, `duration` (minutes), `date`, and optional `distance`, `notes`, `muscleGroup`, `exercisesCount`, `setsCount`, `repsCount` |
| PUT, DELETE | `/fitness/{id}` | |
| GET, POST | `/relapse-logs` | *Paged*. `date` (a moment in time), `notes` |
| PUT, DELETE | `/relapse-logs/{id}` | |
| GET, POST | `/focus-sessions` | *Paged*. `duration` (minutes), `label` |
| PATCH, DELETE | `/focus-sessions/{id}` | `label` |

## Tests

The tests write, so they need a local Postgres database whose name ends in `_test`, and refuse any other.

```bash
createdb muhasabah_test
DATABASE_URL=postgresql://localhost/muhasabah_test npx prisma db push
TEST_DATABASE_URL=postgresql://localhost/muhasabah_test npm test
```
