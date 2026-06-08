import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { SupplierBillInput } from '../types';

// Record or edit a supplier bill (what we owe for a purchase). Online-only:
// supplier bookkeeping is back-office, not counter-critical, so it skips the
// offline queue. RLS allows any member to insert; edit is owner-only.
export function useUpsertSupplierBill() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: SupplierBillInput): Promise<void> => {
      const row = {
        shop_id: ENV.SHOP_ID,
        supplier_id: input.supplierId,
        amount: input.amount,
        bill_no: input.billNo?.trim() || null,
        bill_date: input.billDate,
        notes: input.notes?.trim() || null,
      };

      if (input.id) {
        const { error } = await supabase.from('supplier_bills').update(row).eq('id', input.id);
        if (error) throw new Error(mapMessage(error));
        return;
      }

      const { error } = await supabase.from('supplier_bills').insert(row);
      if (error) throw new Error(mapMessage(error));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['supplier_balances'] });
      qc.invalidateQueries({ queryKey: ['supplier_ledger'] });
    },
  });
}

// Delete a supplier bill — owner-only (enforced by RLS).
export function useDeleteSupplierBill() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (billId: string): Promise<void> => {
      const { error } = await supabase.from('supplier_bills').delete().eq('id', billId);
      if (error) throw new Error(mapMessage(error));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['supplier_balances'] });
      qc.invalidateQueries({ queryKey: ['supplier_ledger'] });
    },
  });
}

function mapMessage(err: { code?: string; message: string }): string {
  // RLS rejection on edit/delete by a non-owner surfaces as an empty result or
  // a permission error — keep it friendly.
  if (err.code === '42501' || /row-level security/i.test(err.message)) {
    return 'Only the shop owner can change a bill.';
  }
  return err.message;
}
