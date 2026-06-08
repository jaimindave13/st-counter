import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';

export type SupplierPayMode = 'cash' | 'upi' | 'bank';

export type RecordSupplierPaymentInput = {
  supplierId: string;
  amount: number;
  mode: SupplierPayMode;
  notes?: string;
};

// Pay a supplier — reuses the polymorphic `record_payment` RPC with
// party_type='supplier', direction='out'. Online-only (no offline queue): a
// supplier payment is back-office, entered with connectivity. The RPC still
// needs a client_mutation_id for idempotency on retry.
export function useRecordSupplierPayment() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: RecordSupplierPaymentInput): Promise<{ amount: number }> => {
      const payload = {
        client_mutation_id: Crypto.randomUUID(),
        shop_id: ENV.SHOP_ID,
        party_type: 'supplier',
        party_id: input.supplierId,
        direction: 'out',
        amount: input.amount,
        mode: input.mode,
        notes: input.notes?.trim() || undefined,
      };

      const { error } = await supabase.rpc('record_payment', {
        p_payload: payload as unknown as never,
      });
      if (error) throw new Error(error.message);
      return { amount: input.amount };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['supplier_balances'] });
      qc.invalidateQueries({ queryKey: ['supplier_ledger'] });
    },
  });
}
