import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { PODraftLine, POStatus } from '../types';

export type PlacePOInput = {
  supplierId: string;
  orderDate: string;            // YYYY-MM-DD
  expectedDate?: string | null;
  notes?: string;
  lines: PODraftLine[];
};

// Place a new PO (status pending). Online-only; client_mutation_id guards
// against double-submit (the RPC caches the response per key).
export function usePlacePO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PlacePOInput): Promise<{ po_id: string; po_no: string; total: number }> => {
      const payload = {
        client_mutation_id: Crypto.randomUUID(),
        shop_id: ENV.SHOP_ID,
        supplier_id: input.supplierId,
        order_date: input.orderDate,
        expected_date: input.expectedDate || undefined,
        notes: input.notes?.trim() || undefined,
        items: input.lines.map((l) => ({
          product_id: l.productId,
          product_name: l.productName,
          qty: l.qty,
          unit_cost: l.unitCost,
        })),
      };
      const { data, error } = await supabase.rpc('place_po', { p_payload: payload as unknown as never });
      if (error) throw new Error(error.message);
      const r = data as { po_id: string; po_no: string; total: number };
      return r;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['purchase_orders'] });
    },
  });
}

// Move pending ⇄ in_transit.
export function useSetPOStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ poId, status }: { poId: string; status: POStatus }): Promise<void> => {
      const { error } = await supabase.rpc('set_po_status', {
        p_po_id: poId as unknown as never,
        p_status: status as unknown as never,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: (_d, { poId }) => {
      qc.invalidateQueries({ queryKey: ['purchase_orders'] });
      qc.invalidateQueries({ queryKey: ['purchase_order', ENV.SHOP_ID, poId] });
    },
  });
}

// Receive a PO — adds stock + auto-creates the supplier bill. Invalidates
// everything the receive touches: PO views, inventory, supplier balance/ledger,
// dashboard.
export function useReceivePO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (poId: string): Promise<{ bill_amount: number; lines_received: number }> => {
      const { data, error } = await supabase.rpc('receive_po', { p_po_id: poId as unknown as never });
      if (error) throw new Error(error.message);
      return data as { bill_amount: number; lines_received: number };
    },
    onSuccess: (_d, poId) => {
      qc.invalidateQueries({ queryKey: ['purchase_orders'] });
      qc.invalidateQueries({ queryKey: ['purchase_order', ENV.SHOP_ID, poId] });
      qc.invalidateQueries({ queryKey: ['inventory_view'] });
      qc.invalidateQueries({ queryKey: ['low_stock'] });
      qc.invalidateQueries({ queryKey: ['supplier_balances'] });
      qc.invalidateQueries({ queryKey: ['supplier_ledger'] });
      qc.invalidateQueries({ queryKey: ['supplier_pos'] });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
    },
  });
}

// Cancel a not-yet-received PO.
export function useCancelPO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (poId: string): Promise<void> => {
      const { error } = await supabase.rpc('cancel_po', { p_po_id: poId as unknown as never });
      if (error) throw new Error(error.message);
    },
    onSuccess: (_d, poId) => {
      qc.invalidateQueries({ queryKey: ['purchase_orders'] });
      qc.invalidateQueries({ queryKey: ['purchase_order', ENV.SHOP_ID, poId] });
      qc.invalidateQueries({ queryKey: ['supplier_pos'] });
    },
  });
}
