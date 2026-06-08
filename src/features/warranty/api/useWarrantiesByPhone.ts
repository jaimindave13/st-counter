import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { isValidPhone } from '../../../lib/phone';
import type { WarrantyView } from '../types';
import { warrantySelect, warrantyRowToView } from '../lib/warrantyHelpers';

// The 10-digit core of an Indian mobile number, ignoring +91 / 91 / spaces.
// Matched with ilike so the lookup works whether the stored phone is
// `+91XXXXXXXXXX` (normalized) or a raw `XXXXXXXXXX` (e.g. migrated rows).
function last10Digits(raw: string): string {
  return raw.replace(/\D/g, '').slice(-10);
}

const KIND_ORDER: Record<string, number> = { active: 0, expired: 1, claimed: 2, voided: 3 };

export function useWarrantiesByPhone(phone: string) {
  const core = last10Digits(phone);
  const enabled = isValidPhone(phone);

  return useQuery({
    queryKey: ['warranty-by-phone', ENV.SHOP_ID, core],
    enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<WarrantyView[]> => {
      const { data, error } = await supabase
        .from('warranties')
        .select(warrantySelect(true))
        .eq('shop_id', ENV.SHOP_ID)
        .ilike('customers.phone', `%${core}`)
        .order('sold_on', { ascending: false });
      if (error) throw error;

      const views = (data ?? [])
        .map((row) => warrantyRowToView(row))
        .filter((v): v is WarrantyView => v !== null);

      views.sort((a, b) => {
        const ka = KIND_ORDER[a.kind] ?? 9;
        const kb = KIND_ORDER[b.kind] ?? 9;
        if (ka !== kb) return ka - kb;
        const sa = 'warranty' in a ? a.warranty.sold_on : '';
        const sb = 'warranty' in b ? b.warranty.sold_on : '';
        return sa < sb ? 1 : -1;
      });
      return views;
    },
  });
}
