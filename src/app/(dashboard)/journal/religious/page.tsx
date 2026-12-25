import { getJournalEntries } from '@/features/journal/actions';
import JournalDashboard from "@/features/journal/components/JournalDashboard";

export default async function ReligiousJournalPage() {
  const entries = await getJournalEntries('RELIGIOUS');

  return (
    <div className="container-max">
      <JournalDashboard category="RELIGIOUS" initialEntries={entries} />
    </div>
  );
}
