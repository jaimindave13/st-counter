import { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { queryClient } from '../../../lib/queryClient';

export function useLogout() {
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await supabase.auth.signOut();
    queryClient.clear();
    setLoading(false);
  }

  return { logout, loading };
}
