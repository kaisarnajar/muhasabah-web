'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { requireUser } from '@/features/auth/requireUser';
import { getTodayDateString } from '@/lib/dateUtils';
import { fetchPrayerDays } from './queries';

export async function updateUserLocation(latitude: number, longitude: number, locationName: string | null) {
  const user = await requireUser();

  await prisma.user.update({
    where: { id: user.id },
    data: { latitude, longitude, locationName }
  });

  revalidatePath('/');
  revalidatePath('/profile');

  return { success: 'Location updated successfully. Prayer times will now be synced.' };
}

export async function updateCalculationMethod(methodId: number) {
  const user = await requireUser();

  await prisma.user.update({
    where: { id: user.id },
    data: { calculationMethod: methodId }
  });

  revalidatePath('/');
  revalidatePath('/profile');

  return { success: 'Calculation method updated successfully. Prayer times will adjust immediately.' };
}

export async function updateAsrTiming(school: number) {
  const user = await requireUser();

  await prisma.user.update({
    where: { id: user.id },
    data: { asrTiming: school }
  });

  revalidatePath('/');
  revalidatePath('/profile');

  return { success: 'Asr timing preference updated successfully.' };
}

export async function updateHijriOffset(offset: number) {
  const user = await requireUser();

  await prisma.user.update({
    where: { id: user.id },
    data: { hijriOffset: offset }
  });

  revalidatePath('/');
  revalidatePath('/profile');

  return { success: 'Hijri offset updated successfully.' };
}

export async function getPrayerTimesAndMaghribStatus() {
  const user = await getAuthenticatedUser();
  const days = user && await fetchPrayerDays(user, getTodayDateString());
  if (!days?.length) return { prayerTimes: null, timezone: null };

  return { prayerTimes: days[0].timings, timezone: days[0].timezone };
}
