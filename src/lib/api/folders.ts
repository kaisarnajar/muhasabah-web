import { z } from 'zod';
import { found } from './guards';
import { created, route } from './route';
import { toFolder } from './serialize';
import { requiredText } from './validation';

interface Folder { id: number; name: string; createdAt: Date }

/** Notes, books and documents have the same folders, each with its own table and actions. */
export interface FolderSource {
  list: () => Promise<Folder[]>;
  find: (id: number, userId: number) => Promise<Folder | null>;
  add: (name: string) => Promise<{ id: number }>;
  rename: (id: number, name: string) => Promise<void>;
  remove: (id: number) => Promise<void>;
}

const schema = z.object({ name: requiredText(200) });

export const folderCollection = (source: FolderSource) => ({
  GET: route(async () => ({ items: (await source.list()).map(toFolder) })),
  POST: route(async ({ user, body }) => {
    const { id } = await source.add((await body(schema)).name);
    return created(toFolder(await found(source.find(id, user.id), 'Folder')));
  }),
});

export const folderItem = (source: FolderSource) => ({
  PUT: route(async ({ user, id, body }) => {
    await found(source.find(id(), user.id), 'Folder');
    await source.rename(id(), (await body(schema)).name);
    return toFolder(await found(source.find(id(), user.id), 'Folder'));
  }),
  /** What was inside is kept and becomes unfiled. */
  DELETE: route(async ({ user, id }) => {
    await found(source.find(id(), user.id), 'Folder');
    await source.remove(id());
  }),
});

/** Checks a folderId sent by the client. Null means unfiled. */
export async function assertFolder(source: FolderSource, folderId: number | null, userId: number) {
  if (folderId !== null) await found(source.find(folderId, userId), 'Folder');
}
