import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { StatusBadge } from '../../../design-system';
import { BatteryGlyph } from './BatteryGlyph';
import { brandColor } from '../lib/brandColors';
import type { InventoryItem } from '../types';

type Props = { item: InventoryItem; onPress?: () => void };

export function ProductRow({ item, onPress }: Props) {
  const { t } = useTheme();
  const status = (item.stock_status ?? 'in') as 'in' | 'low' | 'out';
  const qty = item.current_qty ?? 0;
  const icon = brandColor(item.brand, t);

  const subline = [
    item.ah ? `${item.ah}Ah` : null,
    item.warranty_months ? `${item.warranty_months}mo warranty` : null,
    item.vehicle_type,
  ].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.wrap,
        { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <BatteryGlyph color={icon} />
      <View style={styles.middle}>
        <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]}>
          {item.brand} <Text style={{ fontFamily: FONT.semi }}>{item.model}</Text>
        </Text>
        {!!subline && (
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
            {subline}
          </Text>
        )}
      </View>
      <View style={styles.right}>
        <Text style={[styles.price, { color: t.ink, fontFamily: FONT.mono }]}>
          {formatINR(Number(item.sell_price ?? 0))}
        </Text>
        <StatusBadge status={status} qty={qty} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, padding: 12,
    borderRadius: RADIUS.card, borderWidth: 1,
    marginBottom: 10,
  },
  middle: { flex: 1, minWidth: 0 },
  name: { fontSize: 15, marginBottom: 2 },
  sub: { fontSize: 11 },
  right: { alignItems: 'flex-end', gap: 6 },
  price: { fontSize: 14, letterSpacing: -0.5 },
});
