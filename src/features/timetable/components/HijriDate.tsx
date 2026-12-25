'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import IslamicMonthPopup from '@/features/religious/components/IslamicMonthPopup';
import { updateHijriOffset } from '@/features/timetable/actions';
import { getHijriDateString, getHijriMonthNumber, ISLAMIC_MONTHS } from '@/lib/hijri';

/** Today's Hijri date, which can be moved by a day or two to follow the local moon sighting. */
export default function HijriDate({ offset: savedOffset }: { offset: number }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [offset, setOffset] = useState(savedOffset);
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [openMonth, setOpenMonth] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const today = new Date();
  const currentMonth = getHijriMonthNumber(today, offset);

  const move = (next: number) => {
    const previous = offset;
    setOffset(next);
    startTransition(async () => {
      try {
        await updateHijriOffset(next);
        router.refresh();
      } catch {
        setOffset(previous);
        showToast('The date was not changed. Try again.', 'error');
      }
    });
  };

  return (
    <section>
      <div className="section-head">
        <h2>{getHijriDateString(today, offset)}</h2>
        <button type="button" className="text-btn" onClick={() => setIsAdjusting(true)}>Adjust date</button>
      </div>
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
      {isAdjusting && (
        <Dialog title="Adjust the Hijri date" note="Match the announcement where you live." onClose={() => setIsAdjusting(false)} width={420}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
            <button type="button" className="icon-btn" onClick={() => move(offset - 1)} disabled={isPending} aria-label="One day earlier">
              <Minus size={22} />
            </button>
            <p style={{ textAlign: 'center' }} aria-live="polite">
              <span className="display" style={{ display: 'block', fontSize: '26px' }}>{getHijriDateString(today, offset)}</span>
              <span className="text-on-surface-variant">
                {offset === 0 ? 'As calculated' : `${Math.abs(offset)} ${Math.abs(offset) === 1 ? 'day' : 'days'} ${offset > 0 ? 'later' : 'earlier'} than calculated`}
              </span>
            </p>
            <button type="button" className="icon-btn" onClick={() => move(offset + 1)} disabled={isPending} aria-label="One day later">
              <Plus size={22} />
            </button>
          </div>
          {offset !== 0 && (
            <div className="dialog-actions">
              <button type="button" className="secondary-btn" onClick={() => move(0)} disabled={isPending}>Use the calculated date</button>
            </div>
          )}
        </Dialog>
      )}
    </section>
  );
}
