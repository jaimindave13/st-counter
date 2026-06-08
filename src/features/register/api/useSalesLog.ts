import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { SaleLogEntry } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

// Shape we expect back from the nested select. Supabase widens nested
// joins to include error shapes; we cast through `unknown` to a known
// type — same pattern as useCustomerPurchases.
type RawRow = {
  id: string;
  invoice_no: string;
  sale_date: string;
  created_at: string;
  total: string | number;
  pay_mode: string;
  customer_id: string | null;
  mechanic_id: string | null;
  customers: { id: string; name: string } | null;
  mechanics: { id: string; name: string } | null;
  sale_items: {
    qty: number;
    products: { brand: string; model: string } | null;
  }[] | null;
};

const SELECT = `
  id, invoice_no, sale_date, created_at, total, pay_mode,
  customer_id, mechanic_id,
  customers ( id, name ),
  mechanics ( id, name ),
  sale_items ( qty, products ( brand, model ) )
` as const;

// All completed sales, newest first. Capped at 500 rows to keep payload
// bounded; period filtering then happens client-side. Once volume crosses
// roughly six months, this needs to switch to a server-side date filter.
export function useSalesLog() {
  return useQuery({
    queryKey: ['sales_log', ENV.SHOP_ID],
    queryFn: async (): Promise<SaleLogEntry[]> => {
      const { data, error } = await supabase
        .from('sales')
        .select(SELECT)
        .eq('shop_id', ENV.SHOP_ID)
        .eq('status', 'completed')
        .order('sale_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;

      const rows = (data ?? []) as unknown as RawRow[];
      return rows.map((r): SaleLogEntry => {
        const isCredit = !!r.mechanic_id;
        const party = (() => {
          if (r.mechanic_id && r.mechanics) {
            return { kind: 'mechanic' as const, id: r.mechanic_id, name: r.mechanics.name };
          }
          if (r.customer_id && r.customers) {
            return { kind: 'customer' as const, id: r.customer_id, name: r.customers.name };
          }
          return { kind: 'walkin' as const, id: null, name: 'Walk-in' };
        })();
        return {
          id: r.id,
          invoice_no: r.invoice_no,
          sale_date: r.sale_date,
          created_at: r.created_at,
          total: n(r.total),
          pay_mode: r.pay_mode,
          status: isCredit ? 'credit' : 'paid',
          party,
          items: (r.sale_items ?? []).map((it) => ({
            brand: it.products?.brand ?? '—',
            model: it.products?.model ?? '',
            qty: n(it.qty),
          })),
        };
      });
    },
  });
}
