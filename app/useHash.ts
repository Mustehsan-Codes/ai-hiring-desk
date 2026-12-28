'use client';

import { useSyncExternalStore } from 'react';

const subscribe = (changed: () => void) => {
  window.addEventListener('hashchange', changed);
  return () => window.removeEventListener('hashchange', changed);
};

// The part of the address after the #, or null while the server draws the page, which never sees it.
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
