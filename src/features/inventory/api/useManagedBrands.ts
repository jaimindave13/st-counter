import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';

// The managed brand list (the `brands` table) — the add/removable source for
// the product form's dropdown. Separate from useBrands(), which derives the
// inventory *filter* chips from brands actually present on products.

const KEY = ['managed-brands'];

export function useManagedBrands() {
  return useQuery({
    queryKey: [...KEY, ENV.SHOP_ID],
    staleTime: 60_000,
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase
        .from('brands')
        .select('name')
        .eq('shop_id', ENV.SHOP_ID);
      if (error) throw error;
      return (data ?? [])
        .map((r) => r.name)
        .sort((a, b) => a.localeCompare(b));
    },
  });
}

export function useAddBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const { error } = await supabase
        .from('brands')
        .insert({ shop_id: ENV.SHOP_ID, name: clean });
      // 23505 = already exists (case-insensitive unique) → treat as success.
      if (error && error.code !== '23505') throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useRemoveBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase
        .from('brands')
        .delete()
        .eq('shop_id', ENV.SHOP_ID)
        .ilike('name', name); // case-insensitive exact (no wildcards)
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
