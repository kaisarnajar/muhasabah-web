import { getDuas } from '@/features/dua/actions';
import DuaDashboard from "@/features/dua/components/DuaDashboard";

export default async function DuaPage() {
  const duas = await getDuas();

  return (
    <div className="container-max">
      <DuaDashboard initialDuas={duas} />
    </div>
  );
}
