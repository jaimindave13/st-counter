import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

export type AccentName = 'home' | 'inv' | 'war' | 'more' | 'mechanics' | 'sale';

// Semantic orb colour per area, per theme. Dark values stay dim — an
// ambient glow on the near-black bg. Light values are stronger and a
// touch deeper so the orb still reads as a soft tint on light grey.
const ACCENTS: Record<AccentName, { dark: string; light: string }> = {
  home: { dark: 'rgba(230,155,40,0.10)', light: 'rgba(235,150,35,0.20)' }, // amber — money
  inv: { dark: 'rgba(40,130,255,0.11)', light: 'rgba(45,120,235,0.18)' }, // blue  — stock
  war: { dark: 'rgba(60,200,120,0.11)', light: 'rgba(40,175,105,0.18)' }, // green — warranty
  more: { dark: 'rgba(160,80,220,0.10)', light: 'rgba(150,80,215,0.18)' }, // purple — settings
  mechanics: { dark: 'rgba(45,185,195,0.10)', light: 'rgba(30,170,180,0.18)' }, // teal — ledger
  sale: { dark: 'rgba(230,155,40,0.10)', light: 'rgba(235,150,35,0.20)' }, // amber — new sale
};

// Tab order must match RootNav: Home · Inventory · Warranty · More
export const TAB_ACCENT_NAMES: AccentName[] = ['home', 'inv', 'war', 'more'];

const SEMANTIC_SIZE = 400;
const MORPH_MS = 600;

// A soft orb: a radial gradient fading from the colour at centre to
// fully transparent at the edge (RN has no native radial-gradient).
function Orb({ id, size, color }: { id: string; size: number; color: string }) {
  return (
    <Svg width={size} height={size} pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity={1} />
          <Stop offset="100%" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

// --- rgba colour lerp ----------------------------------------------------

function parseRgba(s: string): [number, number, number, number] {
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (!m) return [0, 0, 0, 0];
  const p = m[1].split(',').map((v) => parseFloat(v.trim()));
  return [p[0] || 0, p[1] || 0, p[2] || 0, p[3] ?? 1];
}

function lerpRgba(a: string, b: string, x: number): string {
  const ca = parseRgba(a);
  const cb = parseRgba(b);
  const at = (i: number) => ca[i] + (cb[i] - ca[i]) * x;
  return `rgba(${Math.round(at(0))},${Math.round(at(1))},${Math.round(at(2))},${at(3).toFixed(3)})`;
}

/**
 * The centre orb. When `color` changes its colour morphs smoothly from
 * the current colour to the new one — a single constant-intensity orb
 * whose hue shifts, so there is no fade-out / fade-in dip. Also morphs
 * when the theme toggles (the resolved accent colour changes).
 */
function SemanticOrb({ color }: { color: string }) {
  const progress = useRef(new Animated.Value(1)).current;
  const fromRef = useRef(color);
  const toRef = useRef(color);
  const [shown, setShown] = useState(color);

  useEffect(() => {
    const id = progress.addListener(({ value }) => {
      setShown(lerpRgba(fromRef.current, toRef.current, value));
    });
    return () => progress.removeListener(id);
  }, [progress]);

  useEffect(() => {
    if (color === toRef.current) return;
    fromRef.current = toRef.current; // morph away from whatever is showing
    toRef.current = color;
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: MORPH_MS,
      useNativeDriver: false, // colour interpolation runs on the JS thread
    }).start();
  }, [color, progress]);

  return (
    <View style={styles.center} pointerEvents="none">
      <Orb id="orbSemantic" size={SEMANTIC_SIZE} color={shown} />
    </View>
  );
}

type Props = {
  /** Semantic area this screen belongs to (see ACCENTS). */
  accent: AccentName;
  children: React.ReactNode;
};

/**
 * Persistent screen background: a base fill, two static global orbs
 * (violet top-right, blue bottom-left) and one semantic orb in the
 * centre that morphs colour whenever `accent` — or the theme — changes.
 */
export function ScreenBackground({ accent, children }: Props) {
  const { t, dark } = useTheme();
  const accentColor = dark ? ACCENTS[accent].dark : ACCENTS[accent].light;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Global violet orb — top right */}
        <View style={styles.topRight}>
          <Orb id="orbGlobalTR" size={320} color={t.orb1} />
        </View>

        {/* Global blue orb — bottom left */}
        <View style={styles.bottomLeft}>
          <Orb id="orbGlobalBL" size={300} color={t.orb2} />
        </View>

        {/* Semantic orb — centre, morphs colour per area */}
        <SemanticOrb color={accentColor} />
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  topRight: { position: 'absolute', top: -80, right: -140 },
  bottomLeft: { position: 'absolute', bottom: 60, left: -80 },
  center: {
    position: 'absolute',
    top: height * 0.5 - SEMANTIC_SIZE / 2,
    left: width / 2 - SEMANTIC_SIZE / 2,
  },
});
