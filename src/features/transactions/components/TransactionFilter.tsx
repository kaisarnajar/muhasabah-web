'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import PeriodPicker from '@/components/ui/PeriodPicker';

const PERIODS = [
  { id: 'day', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'quarter', label: 'This quarter' },
  { id: 'year', label: 'This year' },
  { id: 'all', label: 'All time' },
  { id: 'custom', label: 'Choose dates…' },
];

/** The date part of the URL for the current day, week, month, quarter or year. */
function currentDate(period: string, now: Date = new Date()): string {
  const year = now.getFullYear();
  switch (period) {
    case 'day': return now.toISOString().split('T')[0];
    case 'week': {
      const firstDay = new Date(year, 0, 1);
      const week = Math.ceil(((now.getTime() - firstDay.getTime()) / 86400000 + firstDay.getDay() + 1) / 7);
      return `${year}-W${String(week).padStart(2, '0')}`;
    }
    case 'quarter': return `${year}-Q${Math.floor(now.getMonth() / 3) + 1}`;
    case 'year': return String(year);
    default: return now.toISOString().substring(0, 7);
  }
}

/** The period and category of the transactions page, kept in its URL. */
export default function TransactionFilter({ categories }: { categories: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const period = searchParams.get('filter') || 'month';
  const date = searchParams.get('date') || '';
  const thisYear = new Date().getFullYear();
  const isPastYear = period === 'year' && date !== '' && date !== String(thisYear);

  const update = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries({ page: '1', ...changes })) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <>
      <PeriodPicker
        options={PERIODS}
        value={period}
        onChange={filter => update({ filter, date: filter === 'all' ? null : currentDate(filter), start: null, end: null })}
        start={searchParams.get('start') || ''}
        end={searchParams.get('end') || ''}
        onDates={(start, end) => update({ filter: 'custom', date: null, start, end })}
        years={Array.from({ length: thisYear - 2018 }, (_, i) => thisYear - 1 - i)}
        year={isPastYear ? date : 'all'}
        onYear={year => { if (year !== 'all') update({ filter: 'year', date: year, start: null, end: null }); }}
      />
      <span className="picker">
        <select
          aria-label="Category"
          value={searchParams.get('category') || 'all'}
          onChange={e => update({ category: e.target.value })}
        >
          <option value="all">All categories</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </span>
    </>
  );
}
