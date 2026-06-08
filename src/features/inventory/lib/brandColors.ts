import type { Tokens } from '../../../theme/tokens';

// Brand-identity colours for the BatteryGlyph. Drawn from each brand's
// real logo so a row of products reads as a brand scan at a glance.
// Brands without a usable single-colour identity (e.g. Gliston is primarily
// black, which is invisible on the dark theme) fall back to a theme-aware
// neutral — same as any brand we don't yet know about.
const FIXED: Record<string, string> = {
  amaron: '#7BB827',
  exide: '#E20613',
  powerzone: '#F48220',
};

export function brandColor(brand: string | null | undefined, t: Tokens): string {
  if (!brand) return t.ink2;
  const key = brand.trim().toLowerCase();
  return FIXED[key] ?? t.ink2;
}
