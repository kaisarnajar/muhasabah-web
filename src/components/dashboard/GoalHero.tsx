import GoalTree from '@/components/ui/GoalTree';
import { GOAL } from '@/features/goals/goal';

/** The home page's opening: the goal and its full tree. */
export default function GoalHero({ dateText, hijri }: { dateText: string; hijri: string }) {
  return (
    <section className="hero">
      <div className="hero-inner">
        <div>
          <p className="hero-date">{dateText}, {hijri}</p>
          <h1>{GOAL}</h1>
        </div>
        <GoalTree progress={100} />
      </div>
    </section>
  );
}
