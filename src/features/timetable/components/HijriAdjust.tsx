'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Moon, Plus } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { updateHijriOffset } from '@/features/timetable/actions';
import { getHijriDateString } from '@/lib/hijri';

/** Moves the Hijri date by a day or two to follow the local moon sighting. */
export default function HijriAdjust({ offset: savedOffset }: { offset: number }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [offset, setOffset] = useState(savedOffset);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const date = getHijriDateString(new Date(), offset);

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
    <>
      <button type="button" className="secondary-btn" onClick={() => setIsOpen(true)}><Moon size={18} /> {date}</button>
      {isOpen && (
        <Dialog title="Adjust the Hijri date" note="Match the announcement where you live." onClose={() => setIsOpen(false)} width={420}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
            <button type="button" className="icon-btn" onClick={() => move(offset - 1)} disabled={isPending} aria-label="One day earlier">
              <Minus size={22} />
            </button>
            <p style={{ textAlign: 'center' }} aria-live="polite">
              <span className="display" style={{ display: 'block', fontSize: '26px' }}>{date}</span>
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
    </>
  );
}
