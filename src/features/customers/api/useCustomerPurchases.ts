import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { CustomerPurchase } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

// Supabase's nested-select inference widens the result to include error
// shapes, which TS then can't narrow. We declare the row shape we expect
// and cast — same pattern as useWarrantyLookup.
type RawSaleRow = {
  id: string;
  invoice_no: string;
  sale_date: string;
  total: string | number;
  pay_mode: string;
  sale_items: {
    qty: number;
    products: { brand: string; model: string } | null;
  }[] | null;
};

const SELECT = `
  id, invoice_no, sale_date, total, pay_mode,
  sale_items ( qty, products ( brand, model ) )
` as const;

// One customer's purchase timeline, newest first. Nested select keeps
// every battery line + its product name in a single round trip.
export function useCustomerPurchases(customerId: string) {
  return useQuery({
    queryKey: ['customer_purchases', ENV.SHOP_ID, customerId],
    enabled: !!customerId,
    queryFn: async (): Promise<CustomerPurchase[]> => {
      const { data, error } = await supabase
        .from('sales')
        .select(SELECT)
        .eq('shop_id', ENV.SHOP_ID)
        .eq('customer_id', customerId)
        .eq('status', 'completed')
        .order('sale_date', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;

      const rows = (data ?? []) as unknown as RawSaleRow[];
      return rows.map((s) => ({
        id: s.id,
        invoice_no: s.invoice_no,
        sale_date: s.sale_date,
        total: n(s.total),
        pay_mode: s.pay_mode,
        items: (s.sale_items ?? []).map((it) => ({
          brand: it.products?.brand ?? '—',
          model: it.products?.model ?? '',
          qty: n(it.qty),
        })),
      }));
    },
  });
}
