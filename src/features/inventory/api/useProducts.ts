import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { InventoryItem } from '../types';

export type SortKey = 'brand' | 'stock' | 'price' | 'recent';

type Opts = { search?: string; brand?: string | null; sort?: SortKey };

const num = (v: unknown): number => {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(n) ? n : 0;
};

// Fetches the whole shop inventory under one stable query key, then
// filters + sorts in JS. A battery shop has at most a few hundred SKUs, so
// a single cached + persisted query is cheap — and it means search, brand
// filtering, and sorting keep working offline, with no round-trips.
export function useProducts(opts: Opts = {}) {
  const query = useQuery({
    queryKey: ['inventory_view', ENV.SHOP_ID],
    queryFn: async (): Promise<InventoryItem[]> => {
      const { data, error } = await supabase
        .from('inventory_view')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .order('brand')
        .order('model');
      if (error) throw error;
      return data ?? [];
    },
  });

  const search = opts.search?.trim().toLowerCase() ?? '';
  const brand = opts.brand ?? null;
  const sort = opts.sort ?? 'brand';

  const data = useMemo(() => {
    const rows = query.data ?? [];
    const filtered = rows.filter((r) => {
      if (brand && r.brand !== brand) return false;
      if (
        search &&
        !`${r.brand ?? ''} ${r.model ?? ''}`.toLowerCase().includes(search)
      ) {
        return false;
      }
      return true;
    });

    const byBrand = (a: InventoryItem, b: InventoryItem) =>
      (a.brand ?? '').localeCompare(b.brand ?? '') ||
      (a.model ?? '').localeCompare(b.model ?? '');

    const sorted = [...filtered];
    switch (sort) {
      case 'stock': // lowest stock first — surfaces what needs reordering
        sorted.sort((a, b) => num(a.current_qty) - num(b.current_qty) || byBrand(a, b));
        break;
      case 'price': // highest sell price first
        sorted.sort((a, b) => num(b.sell_price) - num(a.sell_price) || byBrand(a, b));
        break;
      case 'recent': // most recently updated first
        sorted.sort((a, b) =>
          (b.updated_at ?? '').localeCompare(a.updated_at ?? '') || byBrand(a, b));
        break;
      case 'brand':
      default:
        sorted.sort(byBrand);
    }
    return sorted;
  }, [query.data, search, brand, sort]);

  // Total stock value across the WHOLE inventory (qty × buy price),
  // independent of the current search / brand filter.
  const stockValue = useMemo(
    () => (query.data ?? []).reduce(
      (sum, r) => sum + num(r.current_qty) * num(r.buy_price),
      0,
    ),
    [query.data],
  );

  return { ...query, data, stockValue };
}
