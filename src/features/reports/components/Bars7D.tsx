import React, { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { BarChart } from 'react-native-gifted-charts';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { ChartTooltip } from './ChartTooltip';
import type { DayBar } from '../types';

type Props = {
  bars: DayBar[];
  height?: number;
  width: number;
};

const DAY_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmtDay(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${DAY_FULL[new Date(iso).getDay()]} ${d} ${MON[(m ?? 1) - 1]}`;
}

const BOX_W = 150;
const GUTTER = 4;
const LABEL_H = 24; // reserved space below the bars for the day labels
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// 7-day bars (gifted-charts) with a TradingView-style crosshair scrubber:
// long-press to summon a full-height tracker line + a frosted box pinned at the
// top, drag across the bars to read each day, release to dismiss. The reserved
// LABEL_H keeps the day labels from colliding with the card's footer.
export function Bars7D({ bars, height = 132, width }: Props) {
  const { t } = useTheme();
  const [active, setActive] = useState<number | null>(null);

  const n = bars.length;
  const barArea = height - LABEL_H;
  const slot = width / n;
  const barWidth = slot * 0.5;
  const spacing = slot * 0.5;
  const initialSpacing = slot * 0.5;
  const centerX = (i: number) => initialSpacing + i * (barWidth + spacing) + barWidth / 2;

  const data = bars.map((b) => ({ value: b.revenue, label: b.label, frontColor: t.ink }));

  // Long-press then pan. activateAfterLongPress lets vertical drags fall
  // through to the page ScrollView until the press is held.
  const pan = useMemo(() => {
    const step = barWidth + spacing;
    const pickFromX = (x: number) => {
      setActive(clamp(Math.round((x - initialSpacing - barWidth / 2) / step), 0, n - 1));
    };
    return Gesture.Pan()
      .activateAfterLongPress(160)
      .onStart((e) => runOnJS(pickFromX)(e.x))
      .onUpdate((e) => runOnJS(pickFromX)(e.x))
      .onFinalize(() => runOnJS(setActive)(null));
  }, [width, n]); // eslint-disable-line react-hooks/exhaustive-deps

  const sel = active != null ? bars[active] : null;
  const lineX = active != null ? centerX(active) : 0;
  const tipLeft = active != null ? clamp(lineX - BOX_W / 2, GUTTER, width - BOX_W - GUTTER) : 0;

  return (
    <View style={{ width, height }}>
      <BarChart
        data={data}
        width={width}
        height={barArea}
        barWidth={barWidth}
        spacing={spacing}
        initialSpacing={initialSpacing}
        endSpacing={0}
        yAxisLabelWidth={0}
        roundedTop
        isAnimated
        animationDuration={600}
        disableScroll
        hideRules
        hideYAxisText
        yAxisThickness={0}
        xAxisThickness={0}
        xAxisLabelTextStyle={{ color: t.ink3, fontFamily: FONT.mono, fontSize: 9 }}
      />

      {/* Long-press / drag surface over the bars area only. */}
      <GestureDetector gesture={pan}>
        <View style={[styles.touch, { width, height: barArea }]} />
      </GestureDetector>

      {sel && (
        <>
          {/* Full-height tracker line through the active day. */}
          <View
            pointerEvents="none"
            style={[styles.crosshair, { left: lineX - 0.5, height: barArea, backgroundColor: t.ink3 }]}
          />
          <View
            pointerEvents="none"
            style={[styles.dot, { left: lineX - 3, backgroundColor: t.good }]}
          />
          {/* Box pinned at the top, edge-clamped. */}
          <View pointerEvents="none" style={[styles.tip, { left: tipLeft, width: BOX_W }]}>
            <ChartTooltip
              floating
              title={fmtDay(sel.date).toUpperCase()}
              lines={[
                { label: 'REVENUE', value: formatINR(sel.revenue) },
                { label: 'ORDERS', value: String(sel.orders) },
                { label: 'PROFIT', value: formatINR(sel.profit), accent: true },
              ]}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { position: 'absolute', top: 0, left: 0, backgroundColor: 'transparent' },
  crosshair: { position: 'absolute', top: 0, width: 1, opacity: 0.55 },
  dot: { position: 'absolute', top: -3, width: 6, height: 6, borderRadius: 3 },
  tip: { position: 'absolute', top: 0 },
});
