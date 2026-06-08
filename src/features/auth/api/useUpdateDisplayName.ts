import { useMutation } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';

// Updates the signed-in user's display name in two places:
//   1. auth.users metadata (display_name) — this is what the session carries,
//      so the greeting + More card refresh live via onAuthStateChange, no
//      sign-out needed.
//   2. public.profiles.display_name — kept in sync (profiles is only seeded
//      at signup; there's no metadata→profiles trigger). RLS allows a user to
//      update their own row (profiles_self_update).
export function useUpdateDisplayName() {
  return useMutation({
    mutationFn: async (name: string): Promise<string> => {
      const display_name = name.trim();
      if (!display_name) throw new Error('Name cannot be empty.');

      const { data, error } = await supabase.auth.updateUser({
        data: { display_name },
      });
      if (error) throw new Error(error.message);

      const userId = data.user?.id;
      if (userId) {
        const { error: pErr } = await supabase
          .from('profiles')
          .update({ display_name })
          .eq('id', userId);
        // Don't fail the whole save on a profiles hiccup — the auth metadata
        // (what the app reads) is already updated. Surface it quietly.
        if (pErr) console.warn('profiles display_name sync failed:', pErr.message);
      }

      return display_name;
    },
  });
}
