import { GOAL } from '@/features/goals/goal';
import Quote from './Quote';

const [aim, deadline] = GOAL.split(/ (?=On )/);

/** The home page's opening: the quote, then the goal. */
export default function GoalHero({ dateText, hijri }: { dateText: string; hijri: string }) {
  return (
    <section className="hero">
      <div className="hero-inner">
        <Quote />
        <div className="hero-goal">
          <p className="kicker">My goal</p>
          <h1>{aim} <span>{deadline}</span></h1>
          <p className="hero-date">{dateText}, {hijri}</p>
        </div>
      </div>
    </section>
  );
}
