import { getSpiritualHistory } from '@/features/religious/actions';
import { route } from '@/lib/api/route';
import { day } from '@/lib/api/serialize';
import { dateParam, pageParams, paginated } from '@/lib/api/validation';

/** Recorded days, newest first. Days with nothing recorded are left out. */
export const GET = route(async ({ query }) => {
  const page = pageParams(query);
  const from = dateParam(query, 'from');
  const to = dateParam(query, 'to');
  const days = (await getSpiritualHistory())
    .map(entry => ({ ...entry, date: day(entry.date) }))
    .filter(entry => (!from || entry.date >= from) && (!to || entry.date <= to));
  return paginated(days.slice(page.skip, page.skip + page.take), days.length, page);
});
