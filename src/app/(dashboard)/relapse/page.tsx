import { getRelapseLogs } from '@/features/relapse/actions';
import RelapseDashboard from "@/features/relapse/components/RelapseDashboard";

export default async function RelapsePage() {
  const logs = await getRelapseLogs();

  return (
    <div className="container-max">
      <RelapseDashboard initialLogs={logs} />
    </div>
  );
}
