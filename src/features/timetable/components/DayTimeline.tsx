'use client';

import type { Slot } from '@/features/timetable/slots';
import { useMinutesNow } from './useMinutesNow';

/** The whole day from top to bottom, with the present moment marked. */
export default function DayTimeline({ slots, initialMinutes }: { slots: Slot[]; initialMinutes: number }) {
  const now = useMinutesNow(initialMinutes);
  const current = slots.findLastIndex(slot => slot.startMin <= now);

  return (
    <ol className="timeline">
      {slots.map((slot, index) => {
        const isPrayer = slot.key === 'prayer';
        return (
          <li
            key={`${slot.key}-${slot.startMin}`}
            className={`${isPrayer ? 'prayer' : ''} ${index === current ? 'now' : ''} ${index < current ? 'done' : ''}`}
            aria-current={index === current ? 'time' : undefined}
          >
            <span className="when">{slot.time}</span>
            <span>
              <span className="what">{slot.label}</span>
              {slot.desc && <span className="entry-sub">{slot.desc}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
