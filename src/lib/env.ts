function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing env var ${name}. Check battery_shop_app/.env (see .env.example).`
    );
  }
  return value;
}

export const ENV = {
  SUPABASE_URL: required(
    'EXPO_PUBLIC_SUPABASE_URL',
    process.env.EXPO_PUBLIC_SUPABASE_URL
  ),
  SUPABASE_ANON_KEY: required(
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
  ),
  SHOP_ID: required(
    'EXPO_PUBLIC_SHOP_ID',
    process.env.EXPO_PUBLIC_SHOP_ID
  ),
};
