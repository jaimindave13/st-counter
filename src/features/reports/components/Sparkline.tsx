import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Line, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { ChartTooltip } from './ChartTooltip';
import type { MonthlyPoint } from '../types';

type Props = {
  points: MonthlyPoint[];
  height?: number;
  width: number;
};

const PAD_X = 6;
const PAD_TOP = 10;
const PAD_BOTTOM = 6;
const LABEL_H = 20;
const BOX_W = 150;
const GUTTER = 4;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Crisp straight-segment monthly line (hand-drawn on react-native-svg — no
// curve smoothing) with the same crosshair scrubber as the 7-day chart:
// long-press to summon a full-height tracker + a frosted box pinned at the top
// and a dot on the line, drag across the months, release to dismiss.
export function Sparkline({ points, height = 112, width }: Props) {
  const { t } = useTheme();
  const [active, setActive] = useState<number | null>(null);

  const n = points.length;
  const plotH = height - LABEL_H;
  const innerW = width - PAD_X * 2;
  const innerH = plotH - PAD_TOP - PAD_BOTTOM;
  const max = Math.max(1, ...points.map((p) => p.revenue));

  const xAt = (i: number) => PAD_X + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yAt = (i: number) => PAD_TOP + (1 - points[i].revenue / max) * innerH;

  const linePath = points
    .map((_, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(i).toFixed(1)}`)
    .join(' ');
  const areaPath =
    `${linePath} L ${xAt(n - 1).toFixed(1)} ${(plotH - PAD_BOTTOM).toFixed(1)}` +
    ` L ${xAt(0).toFixed(1)} ${(plotH - PAD_BOTTOM).toFixed(1)} Z`;

  const pan = useMemo(() => {
    const pickFromX = (x: number) => {
      const r = n <= 1 ? 0 : (x - PAD_X) / innerW;
      setActive(clamp(Math.round(r * (n - 1)), 0, n - 1));
    };
    return Gesture.Pan()
      .activateAfterLongPress(160)
      .onStart((e) => runOnJS(pickFromX)(e.x))
      .onUpdate((e) => runOnJS(pickFromX)(e.x))
      .onFinalize(() => runOnJS(setActive)(null));
  }, [width, n]); // eslint-disable-line react-hooks/exhaustive-deps

  const sel = active != null ? points[active] : null;
  const lineX = active != null ? xAt(active) : 0;
  const tipLeft = active != null ? clamp(lineX - BOX_W / 2, GUTTER, width - BOX_W - GUTTER) : 0;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={plotH}>
        <Defs>
          <LinearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.ink} stopOpacity={0.18} />
            <Stop offset="1" stopColor={t.ink} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#sparkFill)" />
        <Path d={linePath} stroke={t.ink} strokeWidth={1.5} fill="none" strokeLinejoin="round" />
        {points.map((_, i) => (
          <Circle key={i} cx={xAt(i)} cy={yAt(i)} r={2} fill={t.ink} />
        ))}
        {active != null && (
          <>
            <Line x1={lineX} y1={0} x2={lineX} y2={plotH} stroke={t.ink3} strokeWidth={1} opacity={0.55} />
            <Circle cx={lineX} cy={yAt(active)} r={4} fill={t.good} />
          </>
        )}
      </Svg>

      {/* Long-press / drag surface over the plot area. */}
      <GestureDetector gesture={pan}>
        <View style={[styles.touch, { width, height: plotH }]} />
      </GestureDetector>

      <View style={styles.labels}>
        {points.map((p, i) => (
          <Text
            key={p.month}
            style={[styles.label, { color: active === i ? t.ink : t.ink3, fontFamily: FONT.mono }]}
          >
            {p.label}
          </Text>
        ))}
      </View>

      {sel && (
        <View pointerEvents="none" style={[styles.tip, { left: tipLeft, width: BOX_W }]}>
          <ChartTooltip
            floating
            title={`${sel.label} ${sel.month.split('-')[0]}`.toUpperCase()}
            lines={[
              { label: 'REVENUE', value: formatINR(sel.revenue) },
              { label: 'ORDERS', value: String(sel.orders) },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { position: 'absolute', top: 0, left: 0, backgroundColor: 'transparent' },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginTop: 4,
  },
  label: { fontSize: 9, letterSpacing: 0.5 },
  tip: { position: 'absolute', top: 0 },
});
