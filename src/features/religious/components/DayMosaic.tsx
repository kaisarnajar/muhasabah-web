import { SKIES } from './PrayerWindows';

interface DayMosaicProps {
  habits: Array<{ name: string; isCompleted: boolean; prayedWithJamaat: boolean }>;
}

const ARCH = 'M1 23V9C1 5 5 4 8 1C11 4 15 5 15 9V23Z';

/** The five prayers of one day as tiny windows: empty, open, or open with a gold frame for jama'at. */
export default function DayMosaic({ habits }: DayMosaicProps) {
  return (
    <svg width="96" height="24" viewBox="0 0 96 24" aria-hidden="true" style={{ flex: 'none' }}>
      {Object.entries(SKIES).map(([name, { sky }], index) => {
        const habit = habits.find(h => h.name === name);
        return (
          <path
            key={name}
            d={ARCH}
            transform={`translate(${index * 20})`}
            fill={habit?.isCompleted ? sky[0] : 'none'}
            stroke={habit?.isCompleted ? (habit.prayedWithJamaat ? '#e2a93b' : sky[0]) : 'var(--c-outline)'}
            strokeWidth={habit?.prayedWithJamaat ? 2.4 : 1.4}
          />
        );
      })}
    </svg>
  );
}
