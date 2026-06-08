import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { POStatusBadge } from './POStatusBadge';
import type { POListItem } from '../types';

function shortDate(d: string): string {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

type Props = { po: POListItem; onPress: () => void };

export function PORow({ po, onPress }: Props) {
  const { t } = useTheme();
  const cancelled = po.status === 'cancelled';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.poNo, { color: t.ink, fontFamily: FONT.mono }]}>{po.po_no}</Text>
        <POStatusBadge status={po.status} />
      </View>
      <Text style={[styles.supplier, { color: t.ink2, fontFamily: FONT.semi }]} numberOfLines={1}>
        {po.supplier_name}
      </Text>
      <View style={styles.footer}>
        <Text style={[styles.meta, { color: t.ink3, fontFamily: FONT.body }]}>
          {po.item_count} {po.item_count === 1 ? 'item' : 'items'} · {shortDate(po.order_date)}
        </Text>
        <Text
          style={[
            styles.total,
            { color: cancelled ? t.ink3 : t.ink, fontFamily: FONT.mono,
              textDecorationLine: cancelled ? 'line-through' : 'none' },
          ]}
        >
          {formatINR(po.total)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 14,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 10,
    gap: 6,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  poNo: { fontSize: 14, letterSpacing: -0.2 },
  supplier: { fontSize: 13 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  meta: { fontSize: 11 },
  total: { fontSize: 14, letterSpacing: -0.3 },
});
