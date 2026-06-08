import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { MechanicBalance } from '../types';

// Whole-list query under one stable key — search is filtered client-side
// so it keeps working offline (same pattern as inventory).
export function useMechanics() {
  return useQuery({
    queryKey: ['mechanic_balances', ENV.SHOP_ID],
    queryFn: async (): Promise<MechanicBalance[]> => {
      const { data, error } = await supabase
        .from('mechanic_balances')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .order('balance', { ascending: false });
      if (error) throw error;
      return (data ?? []) as MechanicBalance[];
    },
  });
}
