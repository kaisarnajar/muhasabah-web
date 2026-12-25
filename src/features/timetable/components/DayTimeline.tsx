'use client';

import type { CSSProperties } from 'react';
import { SKIES } from '@/features/religious/components/PrayerWindows';
import type { Slot } from '@/features/timetable/slots';
import { useMinutesNow } from './useMinutesNow';

/** The whole day from top to bottom, with the present moment marked. */
export default function DayTimeline({ slots, initialMinutes }: { slots: Slot[]; initialMinutes: number }) {
  const now = useMinutesNow(initialMinutes);
  const current = slots.findLastIndex(slot => slot.startMin <= now);

  return (
    <ol className="timeline">
      {slots.map((slot, index) => {
        const sky = slot.key === 'prayer' ? SKIES[slot.label]?.sky : undefined;
        return (
          <li
            key={`${slot.key}-${slot.startMin}`}
            className={`${sky ? 'prayer' : ''} ${index === current ? 'now' : ''} ${index < current ? 'done' : ''}`}
            aria-current={index === current ? 'time' : undefined}
            style={sky && ({ '--sky': `linear-gradient(${sky[0]}, ${sky[1]})` } as CSSProperties)}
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
