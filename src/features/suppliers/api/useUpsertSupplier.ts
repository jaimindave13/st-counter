import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { normalizePhone } from '../../../lib/phone';
import type { SupplierFormValues } from '../types';

// Suppliers are plain master data — no RPC, just an insert/update. Phone is
// normalized client-side since the table insert skips the DB function.
export function useUpsertSupplier() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: SupplierFormValues): Promise<string> => {
      const row = {
        shop_id: ENV.SHOP_ID,
        name: input.name.trim(),
        phone: normalizePhone(input.phone),
        city: input.city.trim() || null,
        terms: input.terms.trim() || null,
      };

      if (input.id) {
        const { data, error } = await supabase
          .from('suppliers')
          .update(row)
          .eq('id', input.id)
          .select('id')
          .single();
        if (error) throw mapError(error);
        return data.id as string;
      }

      const { data, error } = await supabase
        .from('suppliers')
        .insert(row)
        .select('id')
        .single();
      if (error) throw mapError(error);
      return data.id as string;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['supplier_balances'] });
    },
  });
}

function mapError(err: { code?: string; message: string }): Error {
  if (err.code === '23505') {
    return new Error('A supplier with this phone number already exists.');
  }
  return new Error(err.message);
}
