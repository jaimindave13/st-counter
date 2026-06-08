import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { WarrantyReason } from '../types';

type Input = {
  warrantyId: string;
  replacementSerial: string;
  reason: WarrantyReason;
  reasonNote?: string | null;
  claimedOn?: string | null;
};

// Logs a warranty replacement via the atomic RPC (claim row + replacement
// serial + stock-out + activity log). Online-only for now — warranty
// replacements are a low-frequency counter action, not a field operation.
export function useLogReplacement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Input) => {
      const { data, error } = await supabase.rpc('log_warranty_replacement', {
        p_payload: {
          shop_id: ENV.SHOP_ID,
          warranty_id: input.warrantyId,
          replacement_serial: input.replacementSerial,
          reason: input.reason,
          reason_note: input.reasonNote ?? null,
          claimed_on: input.claimedOn ?? null,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['warranty-lookup'] });
      qc.invalidateQueries({ queryKey: ['warranty-by-phone'] });
      qc.invalidateQueries({ queryKey: ['warranty-expiring'] });
      // Stock changed (−1 of the replaced product).
      qc.invalidateQueries({ queryKey: ['inventory_view'] });
    },
  });
}
