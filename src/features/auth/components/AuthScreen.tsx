import type { ReactNode } from 'react';
import { WindowArt } from '@/features/religious/components/PrayerWindows';
import { PRAYERS } from '@/features/religious/windows';

/** The wall of open windows beside a short form, for signing in and registering. */
export default function AuthScreen({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="gate">
      <div className="wall" aria-hidden="true">
        <div className="windows">
          {PRAYERS.map(({ name }) => <span key={name} className="window" data-status="INDIVIDUAL"><WindowArt prayer={name} /></span>)}
        </div>
      </div>
      <main>
        <h1>{title}</h1>
        <p>{note}</p>
        {children}
      </main>
    </div>
  );
}
