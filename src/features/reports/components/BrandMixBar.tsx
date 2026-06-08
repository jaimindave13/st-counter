import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { brandColor } from '../../inventory/lib/brandColors';
import type { BrandSlice } from '../types';

type Props = { rows: BrandSlice[] };

// Revenue-by-brand stacked bar + legend. Same visual language as SegmentBar
// but coloured by brand identity (Amaron green, Exide red, …) via the shared
// brandColor map; "Other" and unknowns fall back to a neutral ink.
export function BrandMixBar({ rows }: Props) {
  const { t } = useTheme();
  const total = rows.reduce((sum, r) => sum + r.revenue, 0);

  const colorFor = (brand: string) =>
    brand === 'Other' ? t.ink3 : brandColor(brand, t);

  if (total === 0) {
    return (
      <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
        No sales in this period.
      </Text>
    );
  }

  return (
    <View>
      <View style={[styles.track, { backgroundColor: t.glassBrd2 }]}>
        {rows
          .filter((r) => r.revenue > 0)
          .map((r) => (
            <View
              key={r.brand}
              style={{ width: `${r.percent}%`, backgroundColor: colorFor(r.brand) }}
            />
          ))}
      </View>

      <View style={styles.legend}>
        {rows.map((r) => (
          <View key={r.brand} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: colorFor(r.brand) }]} />
            <Text style={[styles.label, { color: t.ink2, fontFamily: FONT.semi }]} numberOfLines={1}>
              {r.brand}
            </Text>
            <View style={{ flex: 1 }} />
            <Text style={[styles.amount, { color: t.ink, fontFamily: FONT.mono }]}>
              {formatINR(r.revenue)}
            </Text>
            <Text style={[styles.percent, { color: t.ink3, fontFamily: FONT.bold }]}>
              {Math.round(r.percent)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 12, borderRadius: 6, overflow: 'hidden', flexDirection: 'row' },
  legend: { marginTop: 14, gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  label: { fontSize: 12, maxWidth: 140 },
  amount: { fontSize: 12, letterSpacing: -0.2 },
  percent: { fontSize: 10, letterSpacing: 0.5, marginLeft: 8, minWidth: 36, textAlign: 'right' },
});
