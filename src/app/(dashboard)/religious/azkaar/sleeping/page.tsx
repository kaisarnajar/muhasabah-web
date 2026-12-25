import AzkaarList from '@/features/religious/components/AzkaarList';
import { sleepingAzkaar } from '@/features/religious/data/azkaar';

export default function SleepingAzkaarPage() {
  return <AzkaarList azkaar={sleepingAzkaar} defaultReference="None" />;
}
