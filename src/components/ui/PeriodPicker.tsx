'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import CustomDateRangeDialog from './CustomDateRangeDialog';
import { formatDateForDisplay } from '@/lib/dateUtils';

export interface PeriodOption {
  id: string;
  label: string;
}

/** For the lists that filter with getPeriodRange. */
export const PERIODS: PeriodOption[] = [
  { id: 'day', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'year', label: 'This year' },
  { id: 'all', label: 'All time' },
  { id: 'custom', label: 'Choose dates…' },
];

/** The same choices for the lists that filter with matchesFilterTab. */
export const FILTER_TABS: PeriodOption[] = PERIODS.map(({ id, label }) => ({
  id: id === 'day' ? 'TODAY' : id.toUpperCase(),
  label,
}));

interface PeriodPickerProps {
  options: PeriodOption[];
  value: string;
  onChange: (value: string) => void;
  start: string;
  end: string;
  onDates: (start: string, end: string) => void;
  /** Past years to offer as well, with the chosen one, or 'all' for none. */
  years?: number[];
  year?: string;
  onYear?: (year: string) => void;
}

const shortDate = (date: string) => formatDateForDisplay(date, { day: 'numeric', month: 'short', year: 'numeric' });

/** One menu for the period a list shows: the usual periods, a past year, or two dates. */
export default function PeriodPicker({
  options, value, onChange, start, end, onDates, years = [], year = 'all', onYear,
}: PeriodPickerProps) {
  const [isChoosing, setIsChoosing] = useState(false);
  const isCustom = value.toLowerCase() === 'custom';

  return (
    <>
      <span className="picker">
        <select
          aria-label="Period"
          value={year === 'all' ? value : `year-${year}`}
          onChange={e => {
            const picked = e.target.value;
            if (picked.toLowerCase() === 'custom') return setIsChoosing(true);
            if (picked.startsWith('year-')) return onYear?.(picked.slice(5));
            onYear?.('all');
            onChange(picked);
          }}
        >
          {options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          {years.length > 0 && (
            <optgroup label="A whole year">
              {years.map(y => <option key={y} value={`year-${y}`}>{y}</option>)}
            </optgroup>
          )}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </span>
      {isCustom && year === 'all' && start && end && (
        <button type="button" className="text-btn" onClick={() => setIsChoosing(true)}>
          {shortDate(start)} to {shortDate(end)}
        </button>
      )}
      {isChoosing && (
        <CustomDateRangeDialog
          initialStartDate={start}
          initialEndDate={end}
          onClose={() => setIsChoosing(false)}
          onApply={(from, to) => {
            onYear?.('all');
            onDates(from, to);
            setIsChoosing(false);
          }}
        />
      )}
    </>
  );
}
