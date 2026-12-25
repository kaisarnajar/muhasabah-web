import AzkaarList from '@/features/religious/components/AzkaarList';
import { morningEveningAzkaar } from '@/features/religious/data/azkaar';

export default function MorningEveningAzkaarPage() {
  return <AzkaarList azkaar={morningEveningAzkaar} defaultReference="Hisnul Muslim" />;
}
