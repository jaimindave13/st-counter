import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { Database } from '../../../types/database';

export type DashboardToday = Database['public']['Views']['dashboard_today']['Row'];

export function useDashboardToday() {
  return useQuery({
    queryKey: ['dashboard_today', ENV.SHOP_ID],
    queryFn: async (): Promise<DashboardToday> => {
      const { data, error } = await supabase
        .from('dashboard_today')
        .select('*')
        .eq('shop_id', ENV.SHOP_ID)
        .single();
      if (error) throw error;
      return data;
    },
    staleTime: 15_000,
  });
}
