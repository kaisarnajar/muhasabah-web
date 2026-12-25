'use client';

import { useState } from 'react';
import { FocusSession } from '@prisma/client';
import { Timer } from 'lucide-react';
import PomodoroTimer from './PomodoroTimer';
import FocusHistoryTable from './FocusHistoryTable';

export default function ToolsDashboard({ initialSessions }: { initialSessions: FocusSession[] }) {
  const [sessions, setSessions] = useState<FocusSession[]>(initialSessions);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Timer color="var(--c-primary)" size={28} />
        <h2 className="text-headline-md" style={{ margin: 0 }}>Focus</h2>
      </div>

      <FocusHistoryTable
        initialSessions={sessions}
        timerComponent={<PomodoroTimer onSessionComplete={(session) => setSessions(current => [session, ...current])} />}
      />
    </div>
  );
}
