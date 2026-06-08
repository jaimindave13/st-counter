import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import type { SaleLogEntry } from '../types';

type Props = { sale: SaleLogEntry; onPress: () => void };

// "12 May · 11:42"
function fmtDateTime(saleDate: string, createdAt: string): string {
  const d = new Date(saleDate);
  const dateLabel = Number.isNaN(d.getTime())
    ? saleDate
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const ts = new Date(createdAt);
  const timeLabel = Number.isNaN(ts.getTime())
    ? ''
    : ts.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  return timeLabel ? `${dateLabel} · ${timeLabel}` : dateLabel;
}

function itemSummary(items: SaleLogEntry['items']): string {
  if (items.length === 0) return '—';
  const first = `${items[0].brand} ${items[0].model}`.trim();
  if (items.length === 1) return first;
  return `${first} +${items.length - 1} more`;
}

export function SaleLogRow({ sale, onPress }: Props) {
  const { t } = useTheme();
  const credit = sale.status === 'credit';
  const dot = credit ? t.bad : t.good;
  const pillFg = credit ? t.bad : t.ink2;
  const pillBg = credit ? t.badBg : t.glassBrd2;
  const pillLabel = credit ? 'CREDIT' : sale.pay_mode.toUpperCase();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: dot }]} />

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.invoice, { color: t.ink, fontFamily: FONT.mono }]} numberOfLines={1}>
          {sale.invoice_no}
          <Text style={[styles.timestamp, { color: t.ink3, fontFamily: FONT.mono }]}>
            {'  '}· {fmtDateTime(sale.sale_date, sale.created_at)}
          </Text>
        </Text>
        <Text style={[styles.party, { color: t.ink2, fontFamily: FONT.semi }]} numberOfLines={1}>
          {sale.party.name}
        </Text>
        <Text style={[styles.items, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
          {itemSummary(sale.items)}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.total, { color: t.ink, fontFamily: FONT.mono }]}>
          {formatINR(sale.total)}
        </Text>
        <View style={[styles.pill, { backgroundColor: pillBg, borderColor: pillBg }]}>
          <Text style={[styles.pillTxt, { color: pillFg, fontFamily: FONT.bold }]}>
            {pillLabel}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  invoice: { fontSize: 13, letterSpacing: -0.2 },
  timestamp: { fontSize: 10, letterSpacing: 0 },
  party: { fontSize: 12, marginTop: 3 },
  items: { fontSize: 11, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  total: { fontSize: 14, letterSpacing: -0.3 },
  pill: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
    borderWidth: 1,
  },
  pillTxt: { fontSize: 9, letterSpacing: 0.5 },
});
