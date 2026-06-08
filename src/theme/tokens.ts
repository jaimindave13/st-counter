export type Tokens = {
  bg: string; bg2: string; bg3: string;
  glass: string; glassHigh: string; glassBrd: string; glassBrd2: string;
  ink: string; ink2: string; ink3: string;
  orb1: string; orb2: string;
  good: string; goodBg: string;
  bad: string; badBg: string;
  warn: string; warnBg: string;
  btnBg: string; btnFg: string; btnShadow: string;
  heroGlass: string; heroBrd: string; heroOrb: string;
  sparkStroke: string; sparkFill: string;
  pillBg: string;
  inputFocus: string; inputFocusBrd: string;
};

export const PTok = (dark: boolean): Tokens => dark ? {
  bg: '#080810', bg2: '#0f0f1a', bg3: '#161622',
  glass: 'rgba(0,0,0,0.20)', glassHigh: 'rgba(0,0,0,0.15)',
  glassBrd: 'rgba(255,255,255,0.12)', glassBrd2: 'rgba(255,255,255,0.06)',
  ink: '#FFFFFF', ink2: '#A0A0A0', ink3: '#8A8B97',
  orb1: 'rgba(110,70,255,0.11)', orb2: 'rgba(30,110,210,0.08)',
  good: '#5DDB8B', goodBg: 'rgba(93,219,139,0.12)',
  bad: '#F06060', badBg: 'rgba(240,96,96,0.12)',
  warn: '#E0A840', warnBg: 'rgba(224,168,64,0.12)',
  btnBg: '#FFFFFF', btnFg: '#080810', btnShadow: 'rgba(255,255,255,0.10)',
  heroGlass: 'rgba(0,0,0,0.22)', heroBrd: 'rgba(255,255,255,0.10)', heroOrb: 'rgba(255,255,255,0.05)',
  sparkStroke: 'rgba(255,255,255,0.55)', sparkFill: 'rgba(255,255,255,0.05)',
  pillBg: 'rgba(8,8,20,0.90)',
  inputFocus: 'rgba(255,255,255,0.08)', inputFocusBrd: 'rgba(255,255,255,0.4)',
} : {
  bg: '#E8E8E8', bg2: '#F0F0F0', bg3: '#F8F8F8',
  glass: 'rgba(255,255,255,0.60)', glassHigh: 'rgba(255,255,255,0.80)',
  glassBrd: 'rgba(0,0,0,0.08)', glassBrd2: 'rgba(0,0,0,0.05)',
  ink: '#0A0A0A', ink2: '#555555', ink3: '#6C6D79',
  orb1: 'rgba(120,90,230,0.13)', orb2: 'rgba(40,130,220,0.11)',
  good: '#1F8A4E', goodBg: 'rgba(31,138,78,0.10)',
  bad: '#CC3333', badBg: 'rgba(204,51,51,0.10)',
  warn: '#A36500', warnBg: 'rgba(163,101,0,0.10)',
  btnBg: '#0A0A0A', btnFg: '#FFFFFF', btnShadow: 'rgba(0,0,0,0.16)',
  heroGlass: 'rgba(255,255,255,0.55)', heroBrd: 'rgba(0,0,0,0.06)', heroOrb: 'rgba(0,0,0,0.04)',
  sparkStroke: 'rgba(0,0,0,0.45)', sparkFill: 'rgba(0,0,0,0.04)',
  pillBg: 'rgba(240,240,240,0.90)',
  inputFocus: 'rgba(0,0,0,0.04)', inputFocusBrd: 'rgba(0,0,0,0.5)',
};

export const FONT = {
  display: 'PlusJakartaSans_800ExtraBold',
  bold: 'PlusJakartaSans_700Bold',
  semi: 'PlusJakartaSans_600SemiBold',
  body: 'PlusJakartaSans_400Regular',
  mono: 'JetBrainsMono_700Bold',
  monoSemi: 'JetBrainsMono_600SemiBold',
};

export const RADIUS = { hero: 22, card: 16, item: 14, input: 14, btn: 16, pill: 100 };

export const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN');
