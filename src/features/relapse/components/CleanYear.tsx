import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { RelapseLog } from '@prisma/client';
import { getCalendarGrid, getYearOptions } from './utils';

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** On a narrow screen the year opens at its latest days. */
const showLatest = (strip: HTMLElement | null) => {
  const latest = [...(strip?.querySelectorAll<HTMLElement>("[data-state='clean'], [data-state='logged']") ?? [])].at(-1);
  if (strip && latest) strip.scrollLeft = latest.offsetLeft - strip.offsetLeft - strip.clientWidth + 40;
};

/** A year of days since the first entry: the clean ones are filled, the others are a ring. */
export default function CleanYear({ logs }: { logs: RelapseLog[] }) {
  const [year, setYear] = useState(new Date().getFullYear());
  if (logs.length === 0) return null;

  const logged = new Set(logs.map(log => dayKey(new Date(log.date))));
  const first = new Date(Math.min(...logs.map(log => new Date(log.date).getTime())));
  first.setHours(0, 0, 0, 0);
  const now = new Date();

  const stateOf = (day: Date) => (day < first || day > now ? 'none' : logged.has(dayKey(day)) ? 'logged' : 'clean');
  const weeks = getCalendarGrid(year);
  const cleanDays = weeks.flat().filter(day => day && stateOf(day) === 'clean').length;

  return (
    <section className="panel">
      <div className="section-head">
        <h2>{cleanDays} clean {cleanDays === 1 ? 'day' : 'days'} in {year}</h2>
        <span className="picker">
          <select aria-label="Year" value={year} onChange={e => setYear(Number(e.target.value))}>
            {getYearOptions(logs).map(option => <option key={option} value={option}>{option}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </span>
      </div>
      <div key={year} ref={showLatest} className="clean-year" role="img" aria-label={`${cleanDays} clean days in ${year}`}>
        {weeks.map((week, index) => {
          const monthStart = week.find(day => day?.getDate() === 1);
          return (
            <div key={index}>
              <span>{monthStart?.toLocaleDateString('en-IN', { month: 'short' })}</span>
              {week.map((day, weekday) => (
                <i
                  key={weekday}
                  data-state={day ? stateOf(day) : 'outside'}
                  title={day?.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
                />
              ))}
            </div>
          );
        })}
      </div>
      <p className="clean-year-key"><i data-state="clean" /> Clean <i data-state="logged" /> Logged</p>
    </section>
  );
}
