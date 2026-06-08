import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { CustomerStats } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

/**
 * Single customer fetch from `customer_stats`. Used by the detail screen
 * so it works without holding the full customer list in memory — the
 * paginated list can't be relied on to contain a given id.
 */
export function useCustomer(customerId: string) {
  return useQuery({
    queryKey: ['customer_stats', ENV.SHOP_ID, 'single', customerId],
    enabled: !!customerId,
    queryFn: async (): Promise<CustomerStats | null> => {
      const { data, error } = await supabase
        .from('customer_stats')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .eq('customer_id', customerId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        customer_id: data.customer_id as string,
        shop_id: data.shop_id as string,
        name: data.name as string,
        phone: data.phone as string,
        vehicle: data.vehicle,
        vehicle_number: data.vehicle_number,
        notes: data.notes,
        total_spent: n(data.total_spent),
        visits: n(data.visits),
        last_visit: data.last_visit,
        first_visit: data.first_visit,
      };
    },
  });
}
