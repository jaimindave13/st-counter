import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { MonthlySale, ReportsSale } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function daysAgoISO(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoDate(d);
}

function sixMonthsAgoISO(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  d.setDate(1);
  return isoDate(d);
}

// Shape of the nested rows we expect. Supabase widens nested joins to
// include error shapes, so we cast through `unknown` to a known type.
type RawReportsRow = {
  id: string;
  sale_date: string;
  total: string | number;
  subtotal: string | number;
  pay_mode: string;
  mechanic_id: string | null;
  sale_items: {
    product_id: string;
    qty: number;
    line_total: string | number;
    purchase_price_snapshot: string | number;
    products: { brand: string; model: string } | null;
  }[] | null;
};

const RECENT_SELECT = `
  id, sale_date, total, subtotal, pay_mode, mechanic_id,
  sale_items (
    product_id, qty, line_total, purchase_price_snapshot,
    products ( brand, model )
  )
` as const;

// --- last 60 days of sales (full data for MTD + last month + 7d + top SKUs + payment modes) ---

export function useReportsRecent() {
  return useQuery({
    queryKey: ['reports_recent', ENV.SHOP_ID],
    queryFn: async (): Promise<ReportsSale[]> => {
      // 60 days covers MTD + the entire previous calendar month, no matter
      // when in the month the user opens the screen.
      const from = daysAgoISO(60);
      const { data, error } = await supabase
        .from('sales')
        .select(RECENT_SELECT)
        .eq('shop_id', ENV.SHOP_ID)
        .eq('status', 'completed')
        .gte('sale_date', from)
        .order('sale_date', { ascending: false });
      if (error) throw error;

      const rows = (data ?? []) as unknown as RawReportsRow[];
      return rows.map((r) => ({
        id: r.id,
        sale_date: r.sale_date,
        total: n(r.total),
        subtotal: n(r.subtotal),
        pay_mode: r.pay_mode,
        mechanic_id: r.mechanic_id,
        items: (r.sale_items ?? []).map((it) => ({
          product_id: it.product_id,
          brand: it.products?.brand ?? '—',
          model: it.products?.model ?? '',
          qty: n(it.qty),
          line_total: n(it.line_total),
          purchase_cost: n(it.qty) * n(it.purchase_price_snapshot),
        })),
      }));
    },
  });
}

// --- last 6 months of sale_date + total (for the monthly trend sparkline) ---

export function useMonthlyTrend() {
  return useQuery({
    queryKey: ['reports_monthly', ENV.SHOP_ID],
    queryFn: async (): Promise<MonthlySale[]> => {
      const from = sixMonthsAgoISO();
      const { data, error } = await supabase
        .from('sales')
        .select('sale_date, total')
        .eq('shop_id', ENV.SHOP_ID)
        .eq('status', 'completed')
        .gte('sale_date', from);
      if (error) throw error;
      return (data ?? []).map((r) => ({ sale_date: r.sale_date, total: n(r.total) }));
    },
  });
}
