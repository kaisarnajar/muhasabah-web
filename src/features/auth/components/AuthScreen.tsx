import type { ReactNode } from 'react';
import Quote from '@/components/dashboard/Quote';

/** The tree beside a short form, for signing in and registering. */
export default function AuthScreen({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="gate">
      <div className="gate-art"><Quote /></div>
      <main>
        <h1>{title}</h1>
        <p>{note}</p>
        {children}
      </main>
    </div>
  );
}
