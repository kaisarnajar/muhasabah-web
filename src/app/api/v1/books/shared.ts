import { z } from 'zod';
import { addBookFolder, deleteBookFolder, getBookFolders, renameBookFolder } from '@/features/books/actions';
import prisma from '@/lib/prisma';
import type { FolderSource } from '@/lib/api/folders';
import { found } from '@/lib/api/guards';
import { LONG_TEXT, optionalId, optionalText, requiredText, TITLE } from '@/lib/api/validation';

export const folders: FolderSource = {
  list: getBookFolders,
  find: (id, userId) => prisma.bookFolder.findFirst({ where: { id, userId } }),
  add: addBookFolder,
  rename: renameBookFolder,
  remove: deleteBookFolder,
};

export const bookSchema = z.object({
  title: requiredText(TITLE),
  author: optionalText(TITLE),
  driveLink: optionalText(4000),
  notes: optionalText(LONG_TEXT),
  folderId: optionalId,
});

export const ownBook = (id: number, userId: number) =>
  found(prisma.book.findFirst({ where: { id, userId } }), 'Book');
