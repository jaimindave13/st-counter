import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { WarrantyView } from '../types';
import { warrantySelect, warrantyRowToView, todayISO } from '../lib/warrantyHelpers';

function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// Active warranties expiring within `days` — soonest first. Doubles as a
// resale lead list (battery near end-of-life → offer a new one).
export function useExpiringWarranties(days: number) {
  return useQuery({
    queryKey: ['warranty-expiring', ENV.SHOP_ID, days],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<WarrantyView[]> => {
      const today = todayISO();
      const until = addDaysISO(today, days);
      const { data, error } = await supabase
        .from('warranties')
        .select(warrantySelect())
        .eq('shop_id', ENV.SHOP_ID)
        .eq('status', 'active')
        .gte('expires_on', today)
        .lte('expires_on', until)
        .order('expires_on', { ascending: true });
      if (error) throw error;
      return (data ?? [])
        .map((row) => warrantyRowToView(row))
        .filter((v): v is WarrantyView => v !== null);
    },
  });
}
