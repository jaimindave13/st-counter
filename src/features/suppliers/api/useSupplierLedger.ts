import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import type { SupplierLedgerEntry } from '../types';

const n = (v: unknown): number => {
  const x = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(x) ? x : 0;
};

// The supplier's transaction timeline: bills (+ we owe more) and payments-out
// (− we owe less) merged with a running balance. Built client-side from two
// queries — there is no dedicated ledger view (mirrors useMechanicLedger).
export function useSupplierLedger(supplierId: string) {
  return useQuery({
    queryKey: ['supplier_ledger', ENV.SHOP_ID, supplierId],
    enabled: !!supplierId,
    queryFn: async (): Promise<SupplierLedgerEntry[]> => {
      const [billsRes, payRes] = await Promise.all([
        supabase
          .from('supplier_bills')
          .select('id, supplier_id, bill_no, amount, bill_date, notes, po_id, created_at')
          .eq('shop_id', ENV.SHOP_ID)
          .eq('supplier_id', supplierId),
        supabase
          .from('payments')
          .select('id, amount, receipt_no, payment_date, created_at')
          .eq('shop_id', ENV.SHOP_ID)
          .eq('party_type', 'supplier')
          .eq('party_id', supplierId)
          .eq('direction', 'out'),
      ]);
      if (billsRes.error) throw billsRes.error;
      if (payRes.error) throw payRes.error;

      type Raw = Omit<SupplierLedgerEntry, 'runningBalance'> & { created_at: string };
      const raw: Raw[] = [
        ...(billsRes.data ?? []).map((b) => ({
          id: b.id as string,
          kind: 'bill' as const,
          date: b.bill_date as string,
          created_at: b.created_at as string,
          amount: n(b.amount),
          ref: (b.bill_no as string | null) ?? null,
          bill: {
            id: b.id as string,
            supplier_id: b.supplier_id as string,
            bill_no: (b.bill_no as string | null) ?? null,
            amount: n(b.amount),
            bill_date: b.bill_date as string,
            notes: (b.notes as string | null) ?? null,
            po_id: (b.po_id as string | null) ?? null,
          },
        })),
        ...(payRes.data ?? []).map((p) => ({
          id: p.id as string,
          kind: 'payment' as const,
          date: p.payment_date as string,
          created_at: p.created_at as string,
          amount: -n(p.amount),
          ref: (p.receipt_no as string | null) ?? null,
        })),
      ];

      // Oldest-first to accumulate the running balance.
      raw.sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
      let running = 0;
      const ascending: SupplierLedgerEntry[] = raw.map((r) => {
        running += r.amount;
        return {
          id: r.id,
          kind: r.kind,
          date: r.date,
          amount: r.amount,
          ref: r.ref,
          runningBalance: running,
          bill: r.bill,
        };
      });

      // Newest-first for display.
      return ascending.reverse();
    },
  });
}
