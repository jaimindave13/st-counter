import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { enqueue, removeRow } from '../../sync/queue';
import { isTransientError } from '../../sync/classify';
import { useSaleDraft } from '../store/useSaleDraft';
import { uiToPayMode, type CreateSaleResponse } from '../types';

type Payload = {
  client_mutation_id: string;
  shop_id: string;
  sale_date: string;          // YYYY-MM-DD; lets the shop backdate a sale
  pay_mode: string;
  exchange_credit: number;
  customer: object | null;
  items: Array<{
    product_id: string;
    qty: number;
    unit_price: number;
    mrp_snapshot: number;
    serials: string[];
  }>;
  notes?: string;
};

// Either the server confirmed the sale, or it's been queued offline and
// will sync automatically later (no invoice number assigned yet).
export type CreateSaleOutcome =
  | { synced: true; response: CreateSaleResponse }
  | { synced: false };

function buildPayload(): Payload {
  const s = useSaleDraft.getState();

  const customer = (() => {
    if (s.customer.mode === 'walkin') return null;
    if (s.customer.mode === 'existing') return { id: s.customer.existingId };
    return {
      name: s.customer.name?.trim(),
      phone: s.customer.phone?.trim(),
      vehicle: s.customer.vehicle?.trim() || undefined,
      vehicle_number: s.customer.vehicleNumber?.trim() || undefined,
    };
  })();

  return {
    client_mutation_id: s.clientMutationId,
    shop_id: ENV.SHOP_ID,
    sale_date: s.saleDate,
    pay_mode: uiToPayMode(s.payment.uiPayMode),
    exchange_credit: s.payment.exchangeCredit,
    customer,
    items: s.lines.map((l) => ({
      product_id: l.productId,
      qty: l.qty,
      unit_price: l.unitPrice,
      mrp_snapshot: l.mrp,
      serials: l.serials.map((sn) => sn.trim().toUpperCase()),
    })),
    notes: s.payment.notes?.trim() || undefined,
  };
}

export function useCreateSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<CreateSaleOutcome> => {
      const payload = buildPayload();

      // 1. Persist the intent before attempting it — survives an app
      //    kill mid-request. The same client_mutation_id makes the
      //    server-side replay idempotent.
      await enqueue('create_sale', payload.client_mutation_id, payload);

      // 2. Attempt it now.
      let res: Awaited<ReturnType<typeof supabase.rpc>>;
      try {
        res = await supabase.rpc('create_sale', {
          p_payload: payload as unknown as never,
        });
      } catch {
        // Thrown fetch failure → device is offline. Stays queued.
        return { synced: false };
      }

      if (!res.error) {
        // Confirmed — drop the queue row, refresh the affected lists.
        await removeRow(payload.client_mutation_id);
        qc.invalidateQueries({ queryKey: ['dashboard_today'] });
        qc.invalidateQueries({ queryKey: ['inventory_view'] });
        qc.invalidateQueries({ queryKey: ['activity_logs'] });
        qc.invalidateQueries({ queryKey: ['low_stock'] });
        return {
          synced: true,
          response: res.data as unknown as CreateSaleResponse,
        };
      }

      if (isTransientError(res.error)) {
        // Network dropped mid-request — keep it queued, show "saved offline".
        return { synced: false };
      }

      // Terminal failure (insufficient stock, serial conflict, …). The
      // user is right here — let them fix it; don't park a failed row.
      await removeRow(payload.client_mutation_id);
      throw res.error;
    },
  });
}
