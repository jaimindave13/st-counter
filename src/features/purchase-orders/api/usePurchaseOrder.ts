import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { PODetail, POItem } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

// Single PO with its line items + supplier contact, for the detail screen.
export function usePurchaseOrder(poId: string) {
  return useQuery({
    queryKey: ['purchase_order', ENV.SHOP_ID, poId],
    enabled: !!poId,
    queryFn: async (): Promise<PODetail | null> => {
      const { data, error } = await supabase
        .from('purchase_orders')
        .select(
          'id, po_no, supplier_id, status, order_date, expected_date, received_at, total, notes, ' +
            'suppliers(name, phone), ' +
            'po_items(id, product_id, product_name, qty, unit_cost, line_total)',
        )
        .eq('id', poId)
        .single();
      if (error) throw error;
      if (!data) return null;

      const po = data as any;
      const items: POItem[] = ((po.po_items ?? []) as any[])
        .map((it) => ({
          id: it.id as string,
          product_id: it.product_id as string,
          product_name: it.product_name as string,
          qty: it.qty as number,
          unit_cost: n(it.unit_cost),
          line_total: n(it.line_total),
        }))
        .sort((a, b) => a.product_name.localeCompare(b.product_name));

      return {
        id: po.id,
        po_no: po.po_no,
        supplier_id: po.supplier_id,
        supplier_name: po.suppliers?.name ?? '—',
        supplier_phone: po.suppliers?.phone ?? null,
        status: po.status,
        order_date: po.order_date,
        expected_date: po.expected_date ?? null,
        received_at: po.received_at ?? null,
        total: n(po.total),
        notes: po.notes ?? null,
        items,
      };
    },
  });
}
