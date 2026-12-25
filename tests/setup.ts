import { vi } from 'vitest';
import { currentHeaders, setCookies } from './request';

vi.mock('next/headers', () => ({
  headers: async () => currentHeaders(),
  cookies: async () => ({
    get: (name: string) => {
      const match = currentHeaders().get('cookie')?.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
      return match ? { name, value: match[1] } : undefined;
    },
    set: (name: string, value: string) => setCookies().push(`${name}=${value}`),
  }),
}));

vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
