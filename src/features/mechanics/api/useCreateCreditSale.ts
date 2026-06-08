import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { enqueue, removeRow } from '../../sync/queue';
import { isTransientError } from '../../sync/classify';
import type { CreditLine } from '../types';

export type CreditSaleResponse = {
  sale_id: string;
  invoice_no: string;
  subtotal: number;
  total: number;
  mechanic_id: string;
};

// Either the server confirmed the credit sale, or it's queued offline.
export type CreditSaleOutcome =
  | { synced: true; response: CreditSaleResponse }
  | { synced: false };

export type CreateCreditSaleInput = {
  mechanicId: string;
  lines: CreditLine[];
};

// Mirrors useCreateSale: enqueue first (crash-safe), then attempt.
export function useCreateCreditSale() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateCreditSaleInput): Promise<CreditSaleOutcome> => {
      const clientMutationId = Crypto.randomUUID();
      const payload = {
        client_mutation_id: clientMutationId,
        shop_id: ENV.SHOP_ID,
        mechanic_id: input.mechanicId,
        items: input.lines.map((l) => ({
          product_id: l.productId,
          qty: l.qty,
          unit_price: l.unitPrice,
          serials: l.serials.map((s) => s.trim().toUpperCase()),
        })),
      };

      await enqueue('record_mechanic_credit_sale', clientMutationId, payload);

      let res: Awaited<ReturnType<typeof supabase.rpc>>;
      try {
        res = await supabase.rpc('record_mechanic_credit_sale', {
          p_payload: payload as unknown as never,
        });
      } catch {
        return { synced: false };
      }

      if (!res.error) {
        await removeRow(clientMutationId);
        qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
        qc.invalidateQueries({ queryKey: ['mechanic_ledger'] });
        qc.invalidateQueries({ queryKey: ['inventory_view'] });
        qc.invalidateQueries({ queryKey: ['low_stock'] });
        qc.invalidateQueries({ queryKey: ['dashboard_today'] });
        qc.invalidateQueries({ queryKey: ['activity_logs'] });
        return {
          synced: true,
          response: res.data as unknown as CreditSaleResponse,
        };
      }

      if (isTransientError(res.error)) {
        return { synced: false };
      }

      // Terminal failure (insufficient stock, serial conflict, …).
      await removeRow(clientMutationId);
      throw res.error;
    },
  });
}
