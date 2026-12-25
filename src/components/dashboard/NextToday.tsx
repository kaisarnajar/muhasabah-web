'use client';

import { useMinutesNow } from '@/features/timetable/components/useMinutesNow';
import { nextSlots, type Slot } from '@/features/timetable/slots';

export default function NextToday({ slots, initialMinutes }: { slots: Slot[]; initialMinutes: number }) {
  const next = nextSlots(slots, useMinutesNow(initialMinutes), 4);
  if (next.length === 0) return <p className="text-on-surface-variant">The day is done. Rest well.</p>;
  return (
    <div className="row-list">
      {next.map(slot => (
        <div key={`${slot.key}-${slot.startMin}`}>
          <span>{slot.label}</span>
          <span className="text-on-surface-variant num">{slot.time}</span>
        </div>
      ))}
    </div>
  );
}
