import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { LedgerEntry } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

const ADJ_LABEL: Record<string, string> = {
  opening_balance: 'Opening balance',
  charge: 'Charge',
  write_off: 'Write-off',
  discount: 'Discount',
  correction: 'Correction',
};

// The mechanic's transaction timeline: credit sales (+) and payments (−)
// merged and given a running balance. Built client-side from two queries
// — there is no dedicated ledger view.
export function useMechanicLedger(mechanicId: string) {
  return useQuery({
    queryKey: ['mechanic_ledger', ENV.SHOP_ID, mechanicId],
    enabled: !!mechanicId,
    queryFn: async (): Promise<LedgerEntry[]> => {
      const [salesRes, payRes, adjRes] = await Promise.all([
        supabase
          .from('sales')
          .select('id, invoice_no, total, sale_date, created_at')
          .eq('shop_id', ENV.SHOP_ID)
          .eq('mechanic_id', mechanicId)
          .eq('status', 'completed'),
        supabase
          .from('payments')
          .select('id, amount, receipt_no, payment_date, created_at')
          .eq('shop_id', ENV.SHOP_ID)
          .eq('party_type', 'mechanic')
          .eq('party_id', mechanicId)
          .eq('direction', 'in'),
        supabase
          .from('mechanic_adjustments')
          .select('id, amount, kind, note, adjust_date, created_at')
          .eq('shop_id', ENV.SHOP_ID)
          .eq('mechanic_id', mechanicId),
      ]);
      if (salesRes.error) throw salesRes.error;
      if (payRes.error) throw payRes.error;
      if (adjRes.error) throw adjRes.error;

      type Raw = Omit<LedgerEntry, 'runningBalance'> & { created_at: string };
      const raw: Raw[] = [
        ...(salesRes.data ?? []).map((s) => ({
          id: s.id,
          kind: 'credit_sale' as const,
          date: s.sale_date,
          created_at: s.created_at,
          amount: n(s.total),
          ref: s.invoice_no,
        })),
        ...(payRes.data ?? []).map((p) => ({
          id: p.id,
          kind: 'payment' as const,
          date: p.payment_date,
          created_at: p.created_at,
          amount: -n(p.amount),
          ref: p.receipt_no,
        })),
        ...(adjRes.data ?? []).map((a) => ({
          id: a.id as string,
          kind: 'adjustment' as const,
          date: a.adjust_date as string,
          created_at: a.created_at as string,
          amount: n(a.amount),          // already signed in the DB
          ref: (a.note as string | null) ?? null,
          adjustmentLabel: ADJ_LABEL[a.kind as string] ?? 'Adjustment',
        })),
      ];

      // Oldest-first to accumulate the running balance.
      raw.sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
      let running = 0;
      const ascending: LedgerEntry[] = raw.map((r) => {
        running += r.amount;
        return {
          id: r.id,
          kind: r.kind,
          date: r.date,
          amount: r.amount,
          ref: r.ref,
          runningBalance: running,
          adjustmentLabel: r.adjustmentLabel,
        };
      });

      // Newest-first for display.
      return ascending.reverse();
    },
  });
}
