import { PRAYERS } from '@/features/religious/prayers';

interface DayMosaicProps {
  habits: Array<{ name: string; isCompleted: boolean; prayedWithJamaat: boolean }>;
}

/** The five prayers of one day: empty, soft when prayed alone, full with jama'at. */
export default function DayMosaic({ habits }: DayMosaicProps) {
  return (
    <span className="day-mosaic" aria-hidden="true">
      {PRAYERS.map(({ name }) => {
        const habit = habits.find(h => h.name === name);
        return <i key={name} data-status={!habit?.isCompleted ? 'NONE' : habit.prayedWithJamaat ? 'JAMAAT' : 'INDIVIDUAL'} />;
      })}
    </span>
  );
}
