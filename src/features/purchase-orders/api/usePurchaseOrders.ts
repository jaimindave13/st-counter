import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { POListItem } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

// Recent purchase orders (cap 500, newest first); status chips filter
// client-side. POs grow slowly — revisit server-side paging past ~6 months.
export function usePurchaseOrders() {
  return useQuery({
    queryKey: ['purchase_orders', ENV.SHOP_ID],
    queryFn: async (): Promise<POListItem[]> => {
      const { data, error } = await supabase
        .from('purchase_orders')
        .select('id, po_no, supplier_id, status, order_date, total, suppliers(name), po_items(count)')
        .eq('shop_id', ENV.SHOP_ID)
        .order('order_date', { ascending: false })
        .limit(500);
      if (error) throw error;

      return ((data ?? []) as any[]).map((po) => ({
        id: po.id as string,
        po_no: po.po_no as string,
        supplier_id: po.supplier_id as string,
        supplier_name: (po.suppliers?.name as string | undefined) ?? '—',
        status: po.status as POListItem['status'],
        order_date: po.order_date as string,
        total: n(po.total),
        item_count: (po.po_items?.[0]?.count as number | undefined) ?? 0,
      }));
    },
  });
}
