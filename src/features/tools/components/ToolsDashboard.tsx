'use client';

import { useState } from 'react';
import { FocusSession } from '@prisma/client';
import FocusHistory from './FocusHistory';
import PomodoroTimer from './PomodoroTimer';

export default function ToolsDashboard({ initialSessions }: { initialSessions: FocusSession[] }) {
  const [sessions, setSessions] = useState(initialSessions);

  return (
    <>
      <PomodoroTimer onSessionComplete={session => setSessions(current => [session, ...current])} />
      <FocusHistory sessions={sessions} onChange={setSessions} />
    </>
  );
}
