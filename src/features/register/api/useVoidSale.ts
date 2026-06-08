import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

// Owner-only reversal via the void_sale() RPC: restocks items, resets serials,
// voids warranties, marks the sale voided, logs the action. Online-only (no
// offline queue) — voiding is a rare deliberate owner action, not a counter
// hot-path. On success we invalidate everything the reversal touches.
export function useVoidSale() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: { saleId: string; reason?: string | null }): Promise<void> => {
      const { error } = await supabase.rpc('void_sale', {
        p_sale_id: input.saleId,
        p_reason: input.reason ?? undefined,
      });
      if (error) throw new Error(friendly(error.message));

      // void_sale reverses stock/serials/warranties but NOT payments. A customer
      // cash/UPI sale has a payment create_sale auto-linked via ref_sale_id;
      // left behind it would strand cash with no UI to clear it. Remove those
      // here (best-effort — the sale is already voided). Mechanic credit-sale
      // payments are collected separately (ref_sale_id null) and are left for
      // the owner to void on the ledger.
      try {
        const { data: linked } = await supabase
          .from('payments')
          .select('id')
          .eq('ref_sale_id', input.saleId);
        for (const p of linked ?? []) {
          await supabase.rpc('void_payment', { p_payment_id: p.id });
        }
      } catch {
        // Non-fatal: the sale void succeeded; a stray linked payment can still
        // be cleared manually later.
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sales_log'] });
      qc.invalidateQueries({ queryKey: ['sale_detail'] });
      // Reversal restocks + may clear a mechanic's credit, so refresh those too.
      qc.invalidateQueries({ queryKey: ['inventory_view'] });
      qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
      qc.invalidateQueries({ queryKey: ['customer_stats'] });
    },
  });
}

function friendly(msg: string): string {
  if (/only the shop owner/i.test(msg)) return 'Only the shop owner can void a sale.';
  if (/already voided/i.test(msg)) return 'This sale has already been voided.';
  return msg;
}
