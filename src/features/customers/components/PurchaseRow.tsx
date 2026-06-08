import React from 'react';
import { Text, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import type { CustomerPurchase } from '../types';

type Props = { purchase: CustomerPurchase; onPress?: () => void };

// "12 May 2026" — short Indian date.
function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function itemLabel(p: CustomerPurchase): string {
  if (p.items.length === 0) return '—';
  const first = `${p.items[0].brand} ${p.items[0].model}`.trim();
  const totalQty = p.items.reduce((sum, it) => sum + it.qty, 0);
  if (p.items.length === 1) {
    return totalQty > 1 ? `${first} × ${totalQty}` : first;
  }
  return `${first} +${p.items.length - 1} more`;
}

export function PurchaseRow({ purchase, onPress }: Props) {
  const { t } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: t.glass,
          borderColor: t.glassBrd,
          opacity: pressed && onPress ? 0.7 : 1,
        },
      ]}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.item, { color: t.ink, fontFamily: FONT.semi }]} numberOfLines={1}>
          {itemLabel(purchase)}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.mono }]} numberOfLines={1}>
          {purchase.invoice_no} · {fmtDate(purchase.sale_date)}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.total, { color: t.ink, fontFamily: FONT.mono }]}>
          {formatINR(purchase.total)}
        </Text>
        <Text style={[styles.mode, { color: t.ink3, fontFamily: FONT.bold }]}>
          {purchase.pay_mode.toUpperCase()}
        </Text>
      </View>
    </Pressable>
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
  item: { fontSize: 14, marginBottom: 3 },
  sub: { fontSize: 11 },
  right: { alignItems: 'flex-end' },
  total: { fontSize: 14, letterSpacing: -0.3 },
  mode: { fontSize: 8, letterSpacing: 1, marginTop: 3 },
});
