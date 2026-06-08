import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { enqueue, removeRow } from '../../sync/queue';
import { isTransientError } from '../../sync/classify';

export type RecordPaymentInput = {
  mechanicId: string;
  amount: number;
  mode: 'cash' | 'upi';
  notes?: string;
};

// Either the server confirmed the payment (with a receipt no), or it's
// queued offline and will sync later.
export type RecordPaymentOutcome =
  | { synced: true; receiptNo: string | null; amount: number }
  | { synced: false; amount: number };

// Mirrors useCreateSale: enqueue first (crash-safe), then attempt.
export function useRecordPayment() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: RecordPaymentInput): Promise<RecordPaymentOutcome> => {
      const clientMutationId = Crypto.randomUUID();
      const payload = {
        client_mutation_id: clientMutationId,
        shop_id: ENV.SHOP_ID,
        party_type: 'mechanic',
        party_id: input.mechanicId,
        direction: 'in',
        amount: input.amount,
        mode: input.mode,
        notes: input.notes?.trim() || undefined,
      };

      await enqueue('record_payment', clientMutationId, payload);

      let res: Awaited<ReturnType<typeof supabase.rpc>>;
      try {
        res = await supabase.rpc('record_payment', {
          p_payload: payload as unknown as never,
        });
      } catch {
        return { synced: false, amount: input.amount };
      }

      if (!res.error) {
        await removeRow(clientMutationId);
        qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
        qc.invalidateQueries({ queryKey: ['mechanic_ledger'] });
        qc.invalidateQueries({ queryKey: ['dashboard_today'] });
        qc.invalidateQueries({ queryKey: ['activity_logs'] });
        const data = res.data as { receipt_no?: string | null } | null;
        return {
          synced: true,
          receiptNo: data?.receipt_no ?? null,
          amount: input.amount,
        };
      }

      if (isTransientError(res.error)) {
        return { synced: false, amount: input.amount };
      }

      // Terminal failure — let the caller surface it.
      await removeRow(clientMutationId);
      throw res.error;
    },
  });
}
