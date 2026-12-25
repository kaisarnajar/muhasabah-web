import { z } from 'zod';
import { addNoteFolder, deleteNoteFolder, getNoteFolders, renameNoteFolder } from '@/features/notes/actions';
import prisma from '@/lib/prisma';
import type { FolderSource } from '@/lib/api/folders';
import { found } from '@/lib/api/guards';
import { LONG_TEXT, optionalId, requiredText, TITLE } from '@/lib/api/validation';

export const folders: FolderSource = {
  list: getNoteFolders,
  find: (id, userId) => prisma.noteFolder.findFirst({ where: { id, userId } }),
  add: addNoteFolder,
  rename: renameNoteFolder,
  remove: deleteNoteFolder,
};

export const noteSchema = z.object({
  title: requiredText(TITLE),
  content: requiredText(LONG_TEXT),
  folderId: optionalId,
});

export const ownNote = (id: number, userId: number) =>
  found(prisma.note.findFirst({ where: { id, userId } }), 'Note');
