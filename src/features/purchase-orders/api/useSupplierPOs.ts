import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { POListItem } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

// Recent POs for one supplier — powers the "Recent POs" section on the supplier
// detail screen (the loop deferred when Suppliers shipped).
export function useSupplierPOs(supplierId: string) {
  return useQuery({
    queryKey: ['supplier_pos', ENV.SHOP_ID, supplierId],
    enabled: !!supplierId,
    queryFn: async (): Promise<POListItem[]> => {
      const { data, error } = await supabase
        .from('purchase_orders')
        .select('id, po_no, supplier_id, status, order_date, total, po_items(count)')
        .eq('shop_id', ENV.SHOP_ID)
        .eq('supplier_id', supplierId)
        .order('order_date', { ascending: false })
        .limit(20);
      if (error) throw error;

      return ((data ?? []) as any[]).map((po) => ({
        id: po.id as string,
        po_no: po.po_no as string,
        supplier_id: po.supplier_id as string,
        supplier_name: '',
        status: po.status as POListItem['status'],
        order_date: po.order_date as string,
        total: n(po.total),
        item_count: (po.po_items?.[0]?.count as number | undefined) ?? 0,
      }));
    },
  });
}
