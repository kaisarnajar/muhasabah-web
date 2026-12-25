import { z } from 'zod';
import { addDocumentFolder, deleteDocumentFolder, getDocumentFolders, renameDocumentFolder } from '@/features/documents/actions';
import prisma from '@/lib/prisma';
import type { FolderSource } from '@/lib/api/folders';
import { found } from '@/lib/api/guards';
import { LONG_TEXT, optionalId, optionalText, requiredText, TITLE } from '@/lib/api/validation';

export const folders: FolderSource = {
  list: getDocumentFolders,
  find: (id, userId) => prisma.documentFolder.findFirst({ where: { id, userId } }),
  add: addDocumentFolder,
  rename: renameDocumentFolder,
  remove: deleteDocumentFolder,
};

export const documentSchema = z.object({
  title: requiredText(TITLE),
  link: requiredText(4000),
  notes: optionalText(LONG_TEXT),
  folderId: optionalId,
});

export const ownDocument = (id: number, userId: number) =>
  found(prisma.document.findFirst({ where: { id, userId } }), 'Document');
