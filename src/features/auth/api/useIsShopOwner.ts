import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import { ENV } from '../../../lib/env';

// Is the signed-in user the owner of this shop? Backs owner-only UI (e.g. the
// Void action). Calls the is_shop_owner(p_shop_id) SQL helper, which checks
// the caller's shop_members role. Cached for the session — role rarely flips.
export function useIsShopOwner() {
  return useQuery({
    queryKey: ['is_shop_owner', ENV.SHOP_ID],
    staleTime: Infinity,
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase.rpc('is_shop_owner', {
        p_shop_id: ENV.SHOP_ID,
      });
      if (error) throw error;
      return data === true;
    },
  });
}
