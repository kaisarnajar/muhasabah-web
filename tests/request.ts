import { AsyncLocalStorage } from 'node:async_hooks';

const store = new AsyncLocalStorage<{ headers: Headers; setCookies: string[] }>();

function current() {
  const value = store.getStore();
  if (!value) throw new Error('Not inside a request.');
  return value;
}

export const currentHeaders = () => current().headers;
export const setCookies = () => current().setCookies;
export const inRequest = <T>(headers: Headers, run: () => Promise<T>) => store.run({ headers, setCookies: [] }, run);
