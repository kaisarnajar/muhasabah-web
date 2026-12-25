import { sleepingAzkaar } from '@/features/religious/data/azkaar';
import AzkaarList from '@/features/religious/components/AzkaarList';

export default function SleepingAzkaarPage() {
  return (
    <AzkaarList
      azkaar={sleepingAzkaar}
      defaultReference="None"
      titlePadding="30px"
      heading={
        <>
          <h1 className="text-headline-md" style={{ margin: 0, fontWeight: 700, color: 'var(--c-on-surface)' }}>
            Azkaar Before Sleeping
          </h1>
          <p className="text-body-md text-on-surface-variant" style={{ margin: 0 }}>
            Authentic supplications to recite before going to bed
          </p>
        </>
      }
    />
  );
}
