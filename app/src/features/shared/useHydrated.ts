import { useSyncExternalStore } from 'react';

const subscribeNever = () => () => undefined;

/** False in the static HTML, true once the buttons can answer. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}
