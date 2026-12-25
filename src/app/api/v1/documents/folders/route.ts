import { folderCollection } from '@/lib/api/folders';
import { folders } from '../shared';

export const { GET, POST } = folderCollection(folders);
