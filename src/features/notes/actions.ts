'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getAuthenticatedUser } from '@/features/auth/actions';

/** The folder must be the user's own: ids come from the client. */
async function assertOwnFolder(userId: number, folderId: number | null | undefined) {
  if (folderId == null) return;
  const folder = await prisma.noteFolder.findFirst({ where: { id: folderId, userId }, select: { id: true } });
  if (!folder) throw new Error('Folder not found.');
}

// ── Folders ──────────────────────────────────────────────────────────────────

export async function getNoteFolders() {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  return await prisma.noteFolder.findMany({
    where: { userId: user.id },
    orderBy: { name: 'asc' },
  });
}

export async function addNoteFolder(name: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  if (!name.trim()) throw new Error('Folder name is required.');

  const created = await prisma.noteFolder.create({
    data: { name: name.trim(), userId: user.id },
  });
  revalidatePath('/notes');
  return { id: created.id };
}

export async function renameNoteFolder(id: number, name: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  if (!name.trim()) throw new Error('Folder name is required.');

  await prisma.noteFolder.updateMany({
    where: { id, userId: user.id },
    data: { name: name.trim() },
  });
  revalidatePath('/notes');
}

export async function deleteNoteFolder(id: number) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  // Notes inside become unfiled (folderId set to null via SetNull cascade)
  await prisma.noteFolder.deleteMany({ where: { id, userId: user.id } });
  revalidatePath('/notes');
}

// ── Notes ─────────────────────────────────────────────────────────────────────

export async function getNotes() {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  return await prisma.note.findMany({
    where: { userId: user.id },
    orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
  });
}

export async function addNote(
  title: string,
  content: string,
  folderId?: number | null,
) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  if (!title.trim() || !content.trim()) {
    throw new Error('Title and content are required.');
  }

  await assertOwnFolder(user.id, folderId);

  const created = await prisma.note.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      userId: user.id,
      folderId: folderId ?? null,
    },
  });
  revalidatePath('/notes');
  return { id: created.id };
}

export async function updateNote(
  id: number,
  title: string,
  content: string,
  folderId?: number | null,
) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  if (!title.trim() || !content.trim()) {
    throw new Error('Title and content are required.');
  }

  await assertOwnFolder(user.id, folderId);

  await prisma.note.updateMany({
    where: { id, userId: user.id },
    data: {
      title: title.trim(),
      content: content.trim(),
      folderId: folderId ?? null,
    },
  });
  revalidatePath('/notes');
}

export async function deleteNote(id: number) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  await prisma.note.deleteMany({
    where: { id, userId: user.id },
  });
  revalidatePath('/notes');
}

export async function togglePinNote(id: number) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');

  const note = await prisma.note.findFirst({
    where: { id, userId: user.id }
  });
  if (!note) throw new Error('Note not found');

  await prisma.note.update({
    where: { id },
    data: { isPinned: !note.isPinned }
  });

  revalidatePath('/notes');
}
