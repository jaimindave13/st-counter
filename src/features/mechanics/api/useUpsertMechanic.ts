import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';
import { normalizePhone } from '../../../lib/phone';
import type { MechanicFormValues } from '../types';

// Mechanics are plain master data — no RPC, just an insert/update. Phone
// is normalized client-side since the table insert skips the DB function.
export function useUpsertMechanic() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: MechanicFormValues): Promise<string> => {
      const row = {
        shop_id: ENV.SHOP_ID,
        name: input.name.trim(),
        phone: normalizePhone(input.phone),
        shop_name: input.shop_name.trim() || null,
      };

      if (input.id) {
        const { data, error } = await supabase
          .from('mechanics')
          .update(row)
          .eq('id', input.id)
          .select('id')
          .single();
        if (error) throw mapError(error);
        return data.id;
      }

      const { data, error } = await supabase
        .from('mechanics')
        .insert(row)
        .select('id')
        .single();
      if (error) throw mapError(error);
      return data.id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mechanic_balances'] });
    },
  });
}

function mapError(err: { code?: string; message: string }): Error {
  if (err.code === '23505') {
    return new Error('A mechanic with this phone number already exists.');
  }
  return new Error(err.message);
}
