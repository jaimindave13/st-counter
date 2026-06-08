import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { SaleDetail, SaleDetailItem } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

const nOrNull = (v: unknown): number | null => {
  if (v == null) return null;
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : null;
};

type RawDetailRow = {
  id: string;
  invoice_no: string;
  sale_date: string;
  created_at: string;
  sale_status: string;        // DB lifecycle: 'completed' | 'voided'
  subtotal: string | number;
  exchange_credit: string | number;
  total: string | number;
  pay_mode: string;
  notes: string | null;
  customer_id: string | null;
  mechanic_id: string | null;
  customers: { id: string; name: string; phone: string } | null;
  mechanics: { id: string; name: string; phone: string } | null;
  sale_items: {
    id: string;
    product_id: string;
    qty: number;
    unit_price: string | number;
    line_total: string | number;
    mrp_snapshot: string | number | null;
    serial_ids: string[] | null;
    products: { brand: string; model: string; ah: number } | null;
  }[] | null;
};

const SELECT = `
  id, invoice_no, sale_date, created_at, sale_status:status,
  subtotal, exchange_credit, total, pay_mode, notes,
  customer_id, mechanic_id,
  customers ( id, name, phone ),
  mechanics ( id, name, phone ),
  sale_items ( id, product_id, qty, unit_price, line_total, mrp_snapshot, serial_ids, products ( brand, model, ah ) )
` as const;

export function useSaleDetail(saleId: string) {
  return useQuery({
    queryKey: ['sale_detail', ENV.SHOP_ID, saleId],
    enabled: !!saleId,
    queryFn: async (): Promise<SaleDetail> => {
      const { data, error } = await supabase
        .from('sales')
        .select(SELECT)
        .eq('shop_id', ENV.SHOP_ID)
        .eq('id', saleId)
        .single();
      if (error) throw error;

      const r = data as unknown as RawDetailRow;
      const rawItems = r.sale_items ?? [];

      // Resolve real serial strings + per-serial warranty in two small extra
      // round trips. Done by serial_id (not current_sale_id) so voided sales —
      // where serials are returned to stock — still show what was sold.
      const allSerialIds = rawItems.flatMap((it) => it.serial_ids ?? []);
      const [serialById, warrantyBySerial] = await Promise.all([
        fetchSerials(allSerialIds),
        fetchWarranties(saleId),
      ]);

      const isCredit = !!r.mechanic_id;
      const party = (() => {
        if (r.mechanic_id && r.mechanics) {
          return {
            kind: 'mechanic' as const,
            id: r.mechanic_id,
            name: r.mechanics.name,
            phone: r.mechanics.phone,
          };
        }
        if (r.customer_id && r.customers) {
          return {
            kind: 'customer' as const,
            id: r.customer_id,
            name: r.customers.name,
            phone: r.customers.phone,
          };
        }
        return { kind: 'walkin' as const, id: null, name: 'Walk-in', phone: null };
      })();

      const items: SaleDetailItem[] = rawItems.map((it) => {
        const ids = it.serial_ids ?? [];
        const serials = ids.map((id) => serialById[id]).filter(Boolean) as string[];
        // Batteries on one line are the same product, sold the same day →
        // one warranty term. Take the first serial's warranty as the line's.
        const w = ids.map((id) => warrantyBySerial[id]).find(Boolean) ?? null;
        return {
          id: it.id,
          product_id: it.product_id,
          brand: it.products?.brand ?? '—',
          model: it.products?.model ?? '',
          ah: n(it.products?.ah),
          qty: n(it.qty),
          unit_price: n(it.unit_price),
          line_total: n(it.line_total),
          mrp: nOrNull(it.mrp_snapshot),
          serials,
          warranty: w,
        };
      });

      return {
        id: r.id,
        invoice_no: r.invoice_no,
        sale_date: r.sale_date,
        created_at: r.created_at,
        subtotal: n(r.subtotal),
        exchange_credit: n(r.exchange_credit),
        total: n(r.total),
        pay_mode: r.pay_mode,
        status: isCredit ? 'credit' : 'paid',
        voided: r.sale_status === 'voided',
        party,
        notes: r.notes,
        items,
      };
    },
  });
}

async function fetchSerials(ids: string[]): Promise<Record<string, string>> {
  if (ids.length === 0) return {};
  const { data, error } = await supabase
    .from('serial_numbers')
    .select('id, serial')
    .in('id', ids);
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const row of data ?? []) map[row.id as string] = row.serial as string;
  return map;
}

type WarrantyInfo = { months: number; expiresOn: string | null };

async function fetchWarranties(saleId: string): Promise<Record<string, WarrantyInfo>> {
  const { data, error } = await supabase
    .from('warranties')
    .select('serial_id, warranty_months, expires_on')
    .eq('sale_id', saleId);
  if (error) throw error;
  const map: Record<string, WarrantyInfo> = {};
  for (const row of data ?? []) {
    map[row.serial_id as string] = {
      months: n(row.warranty_months),
      expiresOn: (row.expires_on as string | null) ?? null,
    };
  }
  return map;
}
