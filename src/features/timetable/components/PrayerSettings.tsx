'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { updateAsrTiming, updateCalculationMethod, updateUserLocation } from '@/features/timetable/actions';

const CALCULATION_METHODS = [
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 2, name: 'Islamic Society of North America (ISNA)' },
  { id: 3, name: 'Muslim World League (MWL)' },
  { id: 4, name: 'Umm Al-Qura University, Makkah' },
  { id: 5, name: 'Egyptian General Authority of Survey' },
  { id: 7, name: 'Institute of Geophysics, University of Tehran' },
  { id: 12, name: 'Union Organisation Islamique de France' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey' },
  { id: 14, name: 'Spiritual Administration of Muslims of Russia' },
];

interface PrayerSettingsProps {
  locationName: string | null;
  hasLocation: boolean;
  calculationMethod: number;
  asrTiming: number;
}

/** The town at these coordinates, or null when it cannot be looked up. */
async function findPlace(latitude: number, longitude: number): Promise<string | null> {
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
    );
    const place = await response.json();
    const city = place.city || place.locality || place.principalSubdivision;
    return city ? `${city}, ${place.countryName}` : place.countryName || null;
  } catch {
    return null;
  }
}

export default function PrayerSettings(prayerSettings: PrayerSettingsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isLocating, setIsLocating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const save = (action: () => Promise<unknown>) => startTransition(async () => {
    try {
      await action();
      showToast('Saved', 'success');
      router.refresh();
    } catch {
      showToast('That was not saved. Try again.', 'error');
    }
  });

  const handleLocate = () => {
    if (!navigator.geolocation) return showToast('This browser cannot share your location.', 'error');
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        const place = await findPlace(latitude, longitude);
        setIsLocating(false);
        save(() => updateUserLocation(latitude, longitude, place));
      },
      () => {
        setIsLocating(false);
        showToast('Your location is blocked. Allow it in the browser settings.', 'error');
      },
    );
  };

  return (
    <>
      <button type="button" className="secondary-btn" onClick={() => setIsOpen(true)}>
        <MapPin size={18} /> {prayerSettings.locationName ?? (prayerSettings.hasLocation ? 'Prayer times' : 'Set location')}
      </button>

      {isOpen && (
        <Dialog title="Prayer times" onClose={() => setIsOpen(false)}>
          <div className="form">
            <div className="field">
              Location
              <span className="text-on-surface-variant" style={{ fontWeight: 500 }}>
                {prayerSettings.locationName ?? (prayerSettings.hasLocation ? 'Saved' : 'Not set, so prayer times are not shown yet.')}
              </span>
              <span>
                <button type="button" className="secondary-btn" onClick={handleLocate} disabled={isLocating || isPending}>
                  <MapPin size={18} /> {isLocating ? 'Finding you…' : 'Use where I am'}
                </button>
              </span>
            </div>
            <label className="field">
              Calculated by
              <select
                className="search-input"
                value={prayerSettings.calculationMethod}
                disabled={isPending}
                onChange={e => { const method = Number(e.target.value); save(() => updateCalculationMethod(method)); }}
              >
                {CALCULATION_METHODS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label className="field">
              Asr
              <select
                className="search-input"
                value={prayerSettings.asrTiming}
                disabled={isPending}
                onChange={e => { const timing = Number(e.target.value); save(() => updateAsrTiming(timing)); }}
              >
                <option value={0}>Earlier, when a shadow is as long as the object</option>
                <option value={1}>Later, when a shadow is twice as long</option>
              </select>
            </label>
          </div>
        </Dialog>
      )}
    </>
  );
}
