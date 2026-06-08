import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { BatteryGlyph } from '../../inventory/components/BatteryGlyph';
import { brandColor } from '../../inventory/lib/brandColors';
import type { POItem } from '../types';

export function POItemRow({ item }: { item: POItem }) {
  const { t } = useTheme();
  const brand = item.product_name.split(' ')[0] ?? '';

  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <BatteryGlyph size={28} color={brandColor(brand, t)} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.name, { color: t.ink, fontFamily: FONT.semi }]} numberOfLines={1}>
          {item.product_name}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.mono }]}>
          {formatINR(item.unit_cost)} × {item.qty}
        </Text>
      </View>
      <Text style={[styles.total, { color: t.ink, fontFamily: FONT.mono }]}>
        {formatINR(item.line_total)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.item,
    borderWidth: 1,
    marginBottom: 8,
  },
  name: { fontSize: 13, marginBottom: 2 },
  sub: { fontSize: 11 },
  total: { fontSize: 14, letterSpacing: -0.3 },
});
