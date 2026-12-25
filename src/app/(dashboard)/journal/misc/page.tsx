import { getJournalEntries } from '@/actions/index';
import JournalDashboard from "@/features/journal/components/JournalDashboard";

export default async function MiscJournalPage() {
  const entries = await getJournalEntries('MISC');

  return (
    <div className="container-max">
      <JournalDashboard category="MISC" initialEntries={entries} />
    </div>
  );
}
