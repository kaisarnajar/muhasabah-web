import { getFitnessLogs } from '@/features/fitness/actions';
import FitnessDashboard from "@/features/fitness/components/FitnessDashboard";

export default async function FitnessPage() {
  const logs = await getFitnessLogs();

  return (
    <div className="container-max">
      <FitnessDashboard initialLogs={logs.map(log => ({ ...log, distance: log.distance && Number(log.distance) }))} />
    </div>
  );
}
