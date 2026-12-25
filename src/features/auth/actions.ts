'use server';

import { cache } from 'react';
import prisma from '@/lib/prisma';
import { hashPassword, createSession, destroySession, getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { isEmailAuthorized } from './authorization';
import { checkLogin, getGlobalPassword } from './credentials';
import { saveProfile } from './profile';

export async function register(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;

  if (!name || !email) {
    return { error: 'All fields are required.' };
  }

  if (!isEmailAuthorized(email)) {
    return { error: 'Registration is currently restricted. This email is not authorized.' };
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { error: 'User already exists.' };
  }

  const globalPassword = getGlobalPassword();
  if (!globalPassword) {
    return { error: 'Registration is not available right now.' };
  }
  const passwordHash = await hashPassword(globalPassword);
  
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    }
  });

  return { success: 'Registration successful! You can now log in.' };
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const result = await checkLogin(email, password);
  if (!result.ok) {
    switch (result.reason) {
      case 'not_configured': return { error: 'Login is not available right now.' };
      case 'not_authorized': return { error: 'Access denied. This email is not authorized.' };
      default: return { error: 'Invalid email or password.' };
    }
  }
  const { user } = result;

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  redirect('/');
}

export async function logoutAction() {
  await destroySession();
  redirect('/login');
}

/** The layout, the page and its queries all ask for the user: one page load reads it once. */
const findUser = cache((id: number) => prisma.user.findUnique({ where: { id } }));

export async function getAuthenticatedUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await findUser(session.userId);
  // Mobile tokens live for 30 days, so removing an email from the allow-list must end them at once.
  if (user && session.source === 'mobile' && !isEmailAuthorized(user.email)) return null;
  return user;
}

export async function updateProfile(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;

  if (!name || !email) {
    return { error: 'Name and email are required.' };
  }

  const updatedUser = await saveProfile(user, name, email);
  if (!updatedUser) {
    return { error: 'Email address is already in use.' };
  }

  await createSession({
    userId: updatedUser.id,
    email: updatedUser.email,
    name: updatedUser.name,
  });

  return { success: 'Profile updated successfully.' };
}

