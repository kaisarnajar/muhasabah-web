import { getJournalEntries } from '@/actions/index';
import JournalDashboard from "@/features/journal/components/JournalDashboard";

export default async function LearningJournalPage() {
  const entries = await getJournalEntries('LEARNING');

  return (
    <div className="container-max">
      <JournalDashboard category="LEARNING" initialEntries={entries} />
    </div>
  );
}
