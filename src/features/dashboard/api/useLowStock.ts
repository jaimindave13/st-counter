import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { InventoryItem } from '../../inventory/types';

export function useLowStock(limit = 8) {
  return useQuery({
    queryKey: ['low_stock', ENV.SHOP_ID, limit],
    queryFn: async (): Promise<InventoryItem[]> => {
      const { data, error } = await supabase
        .from('inventory_view')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .in('stock_status', ['low', 'out'])
        .order('current_qty', { ascending: true })
        .limit(limit);
      if (error) throw error;
      return data ?? [];
    },
  });
}
