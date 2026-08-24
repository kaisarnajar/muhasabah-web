import { getJournalEntries } from '@/features/journal/actions';
import { BookOpenText } from 'lucide-react';
import JournalDashboard from "@/features/journal/components/JournalDashboard";

export default async function ReligiousJournalPage() {
  const entries = await getJournalEntries('RELIGIOUS');

  return (
    <div style={{ padding: '0 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
        <BookOpenText color="var(--c-primary)" size={28} />
        <h2 className="text-headline-md" style={{ margin: 0 }}>Religious Learnings</h2>
      </div>
      <JournalDashboard category="RELIGIOUS" initialEntries={entries} />
    </div>
  );
}
