import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { WarrantyView } from '../types';
import { warrantySelect, warrantyRowToView } from '../lib/warrantyHelpers';

export function useWarrantyLookup(serial: string) {
  const normalized = serial.trim().toUpperCase();
  return useQuery({
    queryKey: ['warranty-lookup', ENV.SHOP_ID, normalized],
    enabled: normalized.length >= 6,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<WarrantyView> => {
      // 1. Find the scanned serial.
      const { data: sn, error: snErr } = await supabase
        .from('serial_numbers')
        .select('id, serial, products ( id, brand, model, ah, vehicle_type, warranty_months )')
        .eq('shop_id', ENV.SHOP_ID)
        .eq('serial', normalized)
        .maybeSingle();
      if (snErr) throw snErr;
      if (!sn) return { kind: 'not_found', serial: normalized };

      // 2. Resolve the warranty via the map (original OR any replacement serial).
      const { data: map, error: mapErr } = await supabase
        .from('warranty_serial_map')
        .select('warranty_id')
        .eq('shop_id', ENV.SHOP_ID)
        .eq('serial_id', sn.id)
        .maybeSingle();
      if (mapErr) throw mapErr;
      if (!map?.warranty_id) {
        // Serial exists but isn't tied to any warranty → in stock / unsold.
        return { kind: 'in_stock', serial: sn.serial, product: (sn as any).products };
      }

      // 3. Fetch the full warranty + replacement history.
      const { data: w, error: wErr } = await supabase
        .from('warranties')
        .select(warrantySelect())
        .eq('id', map.warranty_id)
        .single();
      if (wErr) throw wErr;

      const view = warrantyRowToView(w, sn.serial);
      // Fallback shouldn't happen (warranty always has a serial→product), but
      // be safe: treat a product-less row as in_stock on the scanned serial.
      return view ?? { kind: 'in_stock', serial: sn.serial, product: (sn as any).products };
    },
  });
}
