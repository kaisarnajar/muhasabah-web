import { morningEveningAzkaar } from '@/features/religious/data/azkaar';
import AzkaarList from '@/features/religious/components/AzkaarList';
import { Sun, Moon } from 'lucide-react';

export default function MorningEveningAzkaarPage() {
  return (
    <AzkaarList
      azkaar={morningEveningAzkaar}
      defaultReference="Hisnul Muslim"
      titlePadding="36px"
      heading={
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sun size={20} color="var(--c-primary)" />
            <Moon size={20} color="var(--c-primary)" />
            <h1 className="text-headline-md" style={{ margin: 0, fontWeight: 800, color: 'var(--c-on-surface)' }}>
              Morning & Evening Azkaar
            </h1>
          </div>
          <p className="text-body-md text-on-surface-variant" style={{ margin: 0, marginTop: '4px' }}>
            Authentic daily supplications from Hisnul Muslim (Citadel of the Muslim)
          </p>
        </>
      }
    />
  );
}
