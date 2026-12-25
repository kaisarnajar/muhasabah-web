import { Prisma, type User } from '@prisma/client';
import prisma from '@/lib/prisma';

/** Null when another account already uses the email. */
export async function saveProfile(user: User, name: string, email: string): Promise<User | null> {
  const data = { name: name.trim(), email: email.trim() };
  if (data.email !== user.email && await prisma.user.findUnique({ where: { email: data.email } })) return null;
  try {
    return await prisma.user.update({ where: { id: user.id }, data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null;
    throw error;
  }
}
