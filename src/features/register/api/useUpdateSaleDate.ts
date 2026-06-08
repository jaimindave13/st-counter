import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

// Owner-only correction of a sale's date via the update_sale_date() RPC, which
// also re-anchors the sale's warranties (sold_on/expires_on). Online-only.
export function useUpdateSaleDate() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: { saleId: string; date: string }): Promise<void> => {
      const { error } = await supabase.rpc('update_sale_date', {
        p_sale_id: input.saleId,
        p_sale_date: input.date,
      });
      if (error) throw new Error(friendly(error.message));
    },
    onSuccess: () => {
      // The date move ripples into the register, dashboard, reports, the
      // customer's visit dates, and warranty expiries.
      for (const key of [
        ['sales_log'],
        ['sale_detail'],
        ['dashboard_today'],
        ['customer_stats'],
        ['customer_purchases'],
        ['reports_recent'],
        ['reports_monthly'],
        ['warranty-lookup'],
        ['warranty-by-phone'],
        ['warranty-expiring'],
        ['warranty-summary'],
      ]) {
        qc.invalidateQueries({ queryKey: key });
      }
    },
  });
}

function friendly(msg: string): string {
  if (/only the shop owner/i.test(msg)) return 'Only the shop owner can edit a sale date.';
  if (/future/i.test(msg)) return "A sale date can't be in the future.";
  if (/voided/i.test(msg)) return "A voided sale's date can't be edited.";
  return msg;
}
