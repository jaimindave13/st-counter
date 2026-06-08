import React, { createContext, useContext, useMemo, useState } from 'react';
import { PTok, type Tokens } from './tokens';

type ThemeCtx = { t: Tokens; dark: boolean; toggle: () => void };

const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(true);
  const value = useMemo<ThemeCtx>(
    () => ({ t: PTok(dark), dark, toggle: () => setDark(d => !d) }),
    [dark]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme must be inside <ThemeProvider>');
  return v;
}
