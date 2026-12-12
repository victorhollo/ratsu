import { useSyncExternalStore } from 'react';

// App-wide one-line notices: a new version is waiting, or the browser storage is full.
export interface Notices {
  update?: () => void;
  full?: boolean;
}
let value: Notices = {};
const subs = new Set<() => void>();
export function setNotice(n: Partial<Notices>) {
  value = { ...value, ...n };
  subs.forEach((f) => f());
}
export const useNotices = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => value,
  );
