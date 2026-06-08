import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { CustomerStats } from '../types';

const PAGE_SIZE = 50;

// Sort is applied server-side (not client-side like Inventory): the list is
// paginated, so reordering only the loaded slice would be wrong — e.g.
// "Most spent" must surface the top spender even before their page loads.
export type CustomerSort = 'recent' | 'spent' | 'name';

const ORDER: Record<CustomerSort, { column: string; ascending: boolean }> = {
  recent: { column: 'last_visit', ascending: false },
  spent: { column: 'total_spent', ascending: false },
  name: { column: 'name', ascending: true },
};

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

function toCustomerStats(r: Record<string, unknown>): CustomerStats {
  return {
    customer_id: r.customer_id as string,
    shop_id: r.shop_id as string,
    name: r.name as string,
    phone: r.phone as string,
    vehicle: (r.vehicle as string | null) ?? null,
    vehicle_number: (r.vehicle_number as string | null) ?? null,
    notes: (r.notes as string | null) ?? null,
    total_spent: n(r.total_spent),
    visits: n(r.visits),
    last_visit: (r.last_visit as string | null) ?? null,
    first_visit: (r.first_visit as string | null) ?? null,
  };
}

// Escape ',' and '%' so user input can't break the PostgREST `or` filter.
function safeLikeTerm(raw: string): string {
  return raw.replace(/[%,()]/g, ' ');
}

/**
 * Paginated customer list with optional server-side substring search.
 *
 * - 50 rows per page, oldest visits last (and zero-visit customers at the
 *   bottom of the bottom). FlatList's onEndReached triggers fetchNextPage.
 * - When `search` is non-empty, an `ilike` filter runs across name, phone,
 *   vehicle, and vehicle_number. The `customers_*_trgm` GIN indexes
 *   from migration 0006 keep this fast on a large table.
 * - The query key includes `search`, so each search term gets its own
 *   cache entry — repeated searches are instant.
 */
export function useCustomersInfinite(search: string, sort: CustomerSort = 'recent') {
  return useInfiniteQuery({
    queryKey: ['customer_stats', ENV.SHOP_ID, search, sort],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const order = ORDER[sort];
      let q = supabase
        .from('customer_stats')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .order(order.column, { ascending: order.ascending, nullsFirst: false })
        .range(pageParam, pageParam + PAGE_SIZE - 1);

      const term = search.trim();
      if (term) {
        const like = `%${safeLikeTerm(term)}%`;
        q = q.or(
          `name.ilike.${like},phone.ilike.${like},vehicle.ilike.${like},vehicle_number.ilike.${like}`,
        );
      }

      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []).map((r) => toCustomerStats(r as Record<string, unknown>));
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
  });
}
