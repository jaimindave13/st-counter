import { useState } from 'react';
import { supabase } from '../../../lib/supabase';

export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function login(email: string, password: string) {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (error) {
      setError(prettyAuthError(error.message));
      return false;
    }
    return true;
  }

  return { login, loading, error };
}

function prettyAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Wrong email or password.';
  if (m.includes('email not confirmed')) return 'Email not confirmed yet.';
  if (m.includes('network')) return 'No internet connection.';
  return msg;
}
