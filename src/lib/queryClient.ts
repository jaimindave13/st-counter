import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,             // 30s — most lists refetch quickly
      gcTime: 24 * 60 * 60 * 1000,   // 24h cache retention
      retry: 2,
      refetchOnWindowFocus: false,    // no concept on RN; explicit refetches drive freshness
    },
    mutations: {
      retry: 0,                       // mutation queue handles retries explicitly
    },
  },
});

export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'shubham-erp-query-cache-v1',  // bump version to invalidate on schema breaks
  throttleTime: 1000,
});
