import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

// Owner-only hard delete of a payment (RLS-guarded inside the RPC). Used to undo
// a payment collected against a now-voided sale. Invalidates every balance the
// payment could touch.
export function useVoidPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (paymentId: string): Promise<void> => {
      const { error } = await supabase.rpc('void_payment', { p_payment_id: paymentId });
      if (error) throw new Error(mapMessage(error));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
      qc.invalidateQueries({ queryKey: ['mechanic_ledger'] });
      qc.invalidateQueries({ queryKey: ['supplier_balances'] });
      qc.invalidateQueries({ queryKey: ['supplier_ledger'] });
      qc.invalidateQueries({ queryKey: ['dashboard_today'] });
    },
  });
}

function mapMessage(err: { code?: string; message: string }): string {
  if (/owner/i.test(err.message)) return 'Only the shop owner can void a payment.';
  return err.message;
}
