import { getJournalEntries } from '@/actions/index';
import JournalDashboard from "@/features/journal/components/JournalDashboard";

export default async function OfficeJournalPage() {
  const entries = await getJournalEntries('OFFICE');

  return (
    <div className="container-max">
      <JournalDashboard category="OFFICE" initialEntries={entries} />
    </div>
  );
}
