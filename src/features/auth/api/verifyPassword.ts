import { supabase } from '../../../lib/supabase';

// Verifies the signed-in user's password. Supabase has no dedicated
// "check password" endpoint, so we re-run signInWithPassword for the same
// email: a wrong password just returns an error (it does NOT touch the
// existing session), a correct one returns a fresh session for the same
// user (the auth listener simply updates tokens — user stays signed in).
// Used to gate destructive owner actions like voiding a sale.
export async function verifyPassword(password: string): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  const email = data.session?.user.email;
  if (!email) return false;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return !error;
}
