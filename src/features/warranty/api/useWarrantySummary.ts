import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { todayISO } from '../lib/warrantyHelpers';

function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export type WarrantySummary = { active: number; expiringSoon: number };

// Counts for the idle screen: total active warranties + how many expire in
// the next 30 days. Two head-count queries (no rows transferred).
export function useWarrantySummary() {
  return useQuery({
    queryKey: ['warranty-summary', ENV.SHOP_ID],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<WarrantySummary> => {
      const today = todayISO();
      const soon = addDaysISO(today, 30);

      const activeQ = supabase
        .from('warranties')
        .select('id', { count: 'exact', head: true })
        .eq('shop_id', ENV.SHOP_ID)
        .eq('status', 'active')
        .gte('expires_on', today);

      const soonQ = supabase
        .from('warranties')
        .select('id', { count: 'exact', head: true })
        .eq('shop_id', ENV.SHOP_ID)
        .eq('status', 'active')
        .gte('expires_on', today)
        .lte('expires_on', soon);

      const [active, expiring] = await Promise.all([activeQ, soonQ]);
      if (active.error) throw active.error;
      if (expiring.error) throw expiring.error;
      return { active: active.count ?? 0, expiringSoon: expiring.count ?? 0 };
    },
  });
}
