'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import IslamicMonthPopup from '@/features/religious/components/IslamicMonthPopup';
import { getHijriDateString, getHijriMonthNumber, ISLAMIC_MONTHS } from '@/lib/hijri';

/** Today's Hijri date and the months of its year, each of which opens its events. */
export default function HijriDate({ offset }: { offset: number }) {
  const [openMonth, setOpenMonth] = useState<number | null>(null);
  const today = new Date();
  const currentMonth = getHijriMonthNumber(today, offset);

  return (
    <>
      <div className="section-head"><span className="card-icon"><CalendarDays size={20} /></span><h2>{getHijriDateString(today, offset)}</h2></div>
      <div className="months">
        {ISLAMIC_MONTHS.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-current={index + 1 === currentMonth ? 'date' : undefined}
            onClick={() => setOpenMonth(index + 1)}
          >
            <span className="num">{index + 1}</span> {name}
          </button>
        ))}
      </div>
      {openMonth && <IslamicMonthPopup monthNum={openMonth} onClose={() => setOpenMonth(null)} />}
    </>
  );
}
