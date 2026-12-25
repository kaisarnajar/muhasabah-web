'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { updateAsrTiming, updateCalculationMethod, updateTimeTable, updateUserLocation } from '@/features/timetable/actions';
import type { TimetableData } from '@/features/timetable/slots';

const GYM_OPTIONS = [
  { value: 'NONE', label: 'No gym' },
  { value: 'AFTER_FAJR', label: 'Right after Fajr' },
  { value: 'BEFORE_OFFICE', label: 'Before leaving for the office' },
  { value: 'MAGHRIB_TO_ISHA', label: 'Between Maghrib and Isha' },
  { value: 'AFTER_ISHA', label: 'After Isha' },
];

const TIMES = [
  { name: 'wakeUpTime', label: 'Wake up' },
  { name: 'officeDeparture', label: 'Leave for the office' },
  { name: 'officeReturn', label: 'Back home' },
  { name: 'sleepTime', label: 'Sleep' },
] as const;

const ACTIVITIES = [
  { name: 'tillSunrise', label: 'Before sunrise' },
  { name: 'sunriseTillOffice', label: 'Sunrise until the office' },
  { name: 'maghribToIsha', label: 'Maghrib to Isha' },
  { name: 'ishaTillSleep', label: 'Isha until sleep' },
] as const;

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

interface TimetableFormProps {
  timetable: TimetableData;
  prayerSettings: { locationName: string | null; hasLocation: boolean; calculationMethod: number; asrTiming: number };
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

export default function TimetableForm({ timetable, prayerSettings }: TimetableFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isLocating, setIsLocating] = useState(false);
  const [open, setOpen] = useState<'day' | 'prayers' | null>(null);

  const save = (action: () => Promise<unknown>, close = false) => startTransition(async () => {
    try {
      await action();
      showToast('Saved', 'success');
      if (close) setOpen(null);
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
      <button type="button" className="primary-btn" onClick={() => setOpen('day')}>Change my day</button>
      <button type="button" className="secondary-btn" onClick={() => setOpen('prayers')}>
        <MapPin size={18} /> {prayerSettings.locationName ?? (prayerSettings.hasLocation ? 'Prayer times' : 'Set location')}
      </button>

      {open === 'day' && (
        <Dialog title="My day" onClose={() => setOpen(null)} width={560}>
          <form
            className="form"
            onSubmit={e => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              save(() => updateTimeTable(formData), true);
            }}
          >
            <div className="pair">
              {TIMES.map(({ name, label }) => (
                <label key={name} className="field">
                  {label}
                  <input type="time" name={name} className="search-input" defaultValue={timetable[name]} required />
                </label>
              ))}
            </div>
            <label className="field">
              Gym
              <select name="gymPreference" className="search-input" defaultValue={timetable.gymPreference}>
                {GYM_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            {ACTIVITIES.map(({ name, label }) => (
              <label key={name} className="field">
                {label}
                <textarea name={name} className="search-input" style={{ minHeight: '80px' }} defaultValue={timetable[name]} />
              </label>
            ))}
            <div className="dialog-actions" style={{ marginTop: 0 }}>
              <button type="submit" className="primary-btn" disabled={isPending}>{isPending ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </Dialog>
      )}

      {open === 'prayers' && (
        <Dialog title="Prayer times" onClose={() => setOpen(null)}>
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
