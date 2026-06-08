import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { getCounts } from './queue';
import { drainQueue } from './replay';
import type { QueueCounts } from './types';

type SyncContextValue = QueueCounts & {
  syncing: boolean;
  syncNow: () => void;       // drain the queue, then refresh counts
  refreshCounts: () => void; // just re-read counts (no network)
};

const SyncContext = createContext<SyncContextValue>({
  pending: 0,
  failed: 0,
  syncing: false,
  syncNow: () => {},
  refreshCounts: () => {},
});

export function useSyncStatus(): SyncContextValue {
  return useContext(SyncContext);
}

// Mounted inside AuthGate, so the queue only drains while signed in.
export function SyncProvider({ children }: { children: React.ReactNode }) {
  const [counts, setCounts] = useState<QueueCounts>({ pending: 0, failed: 0 });
  const [syncing, setSyncing] = useState(false);
  const runningRef = useRef(false);

  const refreshCounts = useCallback(async () => {
    try {
      setCounts(await getCounts());
    } catch {
      // DB not ready yet — counts stay at their last value.
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setSyncing(true);
    try {
      await drainQueue();
    } finally {
      runningRef.current = false;
      setSyncing(false);
      await refreshCounts();
    }
  }, [refreshCounts]);

  // Drain once on mount (covers an app crash mid-sale).
  useEffect(() => {
    syncNow();
  }, [syncNow]);

  // Drain when the network comes back.
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) syncNow();
    });
    return unsub;
  }, [syncNow]);

  // Drain when the app returns to the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') syncNow();
    });
    return () => sub.remove();
  }, [syncNow]);

  return (
    <SyncContext.Provider
      value={{ ...counts, syncing, syncNow, refreshCounts }}
    >
      {children}
    </SyncContext.Provider>
  );
}
