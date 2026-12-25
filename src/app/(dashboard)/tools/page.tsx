import { getFocusSessions } from '@/features/tools/actions';
import ToolsDashboard from '@/features/tools/components/ToolsDashboard';

export default async function ToolsPage() {
  const sessions = await getFocusSessions();

  return (
    <div className="container-max">
      <ToolsDashboard initialSessions={sessions} />
    </div>
  );
}
