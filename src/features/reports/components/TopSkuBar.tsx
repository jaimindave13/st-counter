import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import type { TopSku } from '../types';

type Props = {
  rank: number;     // 1-based
  total: number;    // 0..n where n is the list length, used to fade colour
  sku: TopSku;
  maxRevenue: number;
};

export function TopSkuBar({ rank, total, sku, maxRevenue }: Props) {
  const { t } = useTheme();
  const widthPct = maxRevenue > 0 ? (sku.revenue / maxRevenue) * 100 : 0;
  // Rank 1 = full ink. Each rank below = step lighter.
  const opacity = Math.max(0.25, 1 - (rank - 1) * (0.7 / Math.max(1, total - 1)));

  return (
    <View style={styles.row}>
      <View style={styles.topLine}>
        <Text style={[styles.rank, { color: t.ink3, fontFamily: FONT.mono }]}>
          {rank}.
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.name, { color: t.ink, fontFamily: FONT.semi }]}
        >
          {sku.brand} {sku.model}
        </Text>
        <Text style={[styles.revenue, { color: t.ink, fontFamily: FONT.mono }]}>
          {formatINR(sku.revenue)}
        </Text>
      </View>

      <View style={[styles.track, { backgroundColor: t.glassBrd2 }]}>
        <View
          style={[
            styles.fill,
            { width: `${Math.max(2, widthPct)}%`, backgroundColor: t.ink, opacity },
          ]}
        />
      </View>

      <Text style={[styles.qty, { color: t.ink3, fontFamily: FONT.body }]}>
        {sku.qty} {sku.qty === 1 ? 'unit' : 'units'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 14 },
  topLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 6,
  },
  rank: { fontSize: 12, width: 18 },
  name: { flex: 1, fontSize: 13, minWidth: 0 },
  revenue: { fontSize: 13, letterSpacing: -0.2 },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  qty: { fontSize: 10, marginTop: 4 },
});
