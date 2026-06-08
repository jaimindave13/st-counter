import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { SupplierBalance } from '../types';

// Whole-list query under one stable key — search is filtered client-side so it
// keeps working offline (same pattern as mechanics; suppliers is bounded master
// data, well under ~200 rows for life).
export function useSuppliers() {
  return useQuery({
    queryKey: ['supplier_balances', ENV.SHOP_ID],
    queryFn: async (): Promise<SupplierBalance[]> => {
      const { data, error } = await supabase
        .from('supplier_balances')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .order('balance', { ascending: false });
      if (error) throw error;
      return (data ?? []) as SupplierBalance[];
    },
  });
}
