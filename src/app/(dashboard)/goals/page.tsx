import { getGoals } from '@/actions/index';
import { GoalsDashboard } from "@/features/goals/components/GoalsDashboard";

export default async function GoalsPage() {
  const goals = await getGoals();

  return (
    <div className="container-max">
      <GoalsDashboard goals={goals} />
    </div>
  );
}
