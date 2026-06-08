import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';

export type AdjustmentKind = 'opening_balance' | 'charge' | 'write_off' | 'discount' | 'correction';

export type AddAdjustmentInput = {
  mechanicId: string;
  amount: number;          // signed: + increases dues, − decreases
  kind: AdjustmentKind;
  note?: string;
  adjustDate: string;      // YYYY-MM-DD
};

// Owner-only (enforced by RLS). Online-only — a back-office correction.
export function useAddMechanicAdjustment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddAdjustmentInput): Promise<void> => {
      const { error } = await supabase.from('mechanic_adjustments').insert({
        shop_id: ENV.SHOP_ID,
        mechanic_id: input.mechanicId,
        amount: input.amount,
        kind: input.kind,
        note: input.note?.trim() || null,
        adjust_date: input.adjustDate,
      });
      if (error) throw new Error(mapMessage(error));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
      qc.invalidateQueries({ queryKey: ['mechanic_ledger'] });
    },
  });
}

export function useDeleteMechanicAdjustment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (adjustmentId: string): Promise<void> => {
      const { error } = await supabase.from('mechanic_adjustments').delete().eq('id', adjustmentId);
      if (error) throw new Error(mapMessage(error));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
      qc.invalidateQueries({ queryKey: ['mechanic_ledger'] });
    },
  });
}

function mapMessage(err: { code?: string; message: string }): string {
  if (err.code === '42501' || /row-level security/i.test(err.message)) {
    return 'Only the shop owner can adjust a balance.';
  }
  return err.message;
}
