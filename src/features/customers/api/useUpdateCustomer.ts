import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { normalizePhone } from '../../../lib/phone';
import type { CustomerFormValues } from '../types';

// Customers can only be edited from this screen; new customers are
// always created inline during a sale (CustomerStep). Phone is
// normalized client-side since this UPDATE bypasses _resolve_customer().
export function useUpdateCustomer() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: CustomerFormValues): Promise<string> => {
      const row = {
        name: input.name.trim(),
        phone: normalizePhone(input.phone),
        vehicle: input.vehicle.trim() || null,
        vehicle_number: input.vehicle_number.trim() || null,
        notes: input.notes.trim() || null,
      };

      const { data, error } = await supabase
        .from('customers')
        .update(row)
        .eq('id', input.id)
        .select('id')
        .single();
      if (error) throw mapError(error);
      return data.id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customer_stats'] });
    },
  });
}

function mapError(err: { code?: string; message: string }): Error {
  if (err.code === '23505') {
    return new Error('Another customer with this phone number already exists.');
  }
  return new Error(err.message);
}
