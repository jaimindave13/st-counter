import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

// Owner-only undo of the most recent replacement on a warranty: reverses the
// stock-out, restores the failed battery as current, removes the claim.
export function useVoidReplacement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (claimId: string) => {
      const { data, error } = await supabase.rpc('void_warranty_replacement', {
        p_claim_id: claimId,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['warranty-lookup'] });
      qc.invalidateQueries({ queryKey: ['warranty-by-phone'] });
      qc.invalidateQueries({ queryKey: ['warranty-expiring'] });
      qc.invalidateQueries({ queryKey: ['warranty-summary'] });
      qc.invalidateQueries({ queryKey: ['inventory_view'] });
    },
  });
}
