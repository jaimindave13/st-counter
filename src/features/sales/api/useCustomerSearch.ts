import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { CustomerSearchHit } from '../types';

export function useCustomerSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ['customer_search', ENV.SHOP_ID, trimmed],
    enabled: trimmed.length >= 3,
    staleTime: 30 * 1000,
    queryFn: async (): Promise<CustomerSearchHit[]> => {
      const { data, error } = await supabase
        .from('customers')
        .select('id, name, phone, vehicle, vehicle_number')
        .eq('shop_id', ENV.SHOP_ID)
        .is('deleted_at', null)
        .or(`phone.ilike.%${trimmed}%,name.ilike.%${trimmed}%`)
        .order('updated_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as CustomerSearchHit[];
    },
  });
}
