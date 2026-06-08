import { useEffect, useState } from 'react';

/**
 * Returns `value` echoed back after `ms` milliseconds of stillness — the
 * standard debounce primitive. Used to throttle search-bar keystrokes
 * before they trigger a network query.
 */
export function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);

  return debounced;
}
