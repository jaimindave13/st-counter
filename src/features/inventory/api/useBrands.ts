import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';

export function useBrands() {
  return useQuery({
    queryKey: ['brands', ENV.SHOP_ID],
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase
        .from('products')
        .select('brand')
        .eq('shop_id', ENV.SHOP_ID)
        .is('deleted_at', null);
      if (error) throw error;
      const set = new Set((data ?? []).map((r) => r.brand));
      return Array.from(set).sort();
    },
    staleTime: 60_000,
  });
}
