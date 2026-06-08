import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { GlassCard } from '../../../design-system';

type Props = {
  label: string;
  revenue: number;
  orders: number;
  avgTicket: number;
  paid: number;
  credit: number;
};

export function SummaryCard({ label, revenue, orders, avgTicket, paid, credit }: Props) {
  const { t } = useTheme();
  return (
    <GlassCard radius={20} padding={18} style={{ marginBottom: 12 }}>
      <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>
        {label}
      </Text>
      <Text style={[styles.revenue, { color: t.ink, fontFamily: FONT.mono }]}>
        {formatINR(revenue)}
      </Text>

      <View style={styles.grid}>
        <View style={styles.cell}>
          <Text style={[styles.cellValue, { color: t.ink, fontFamily: FONT.mono }]}>
            {orders}
          </Text>
          <Text style={[styles.cellLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
            ORDERS
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: t.glassBrd2 }]} />
        <View style={styles.cell}>
          <Text style={[styles.cellValue, { color: t.ink, fontFamily: FONT.mono }]}>
            {orders > 0 ? formatINR(avgTicket) : '—'}
          </Text>
          <Text style={[styles.cellLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
            AVG TICKET
          </Text>
        </View>
      </View>

      {credit > 0 && (
        <View style={[styles.creditStrip, { backgroundColor: t.warnBg, borderColor: t.warn }]}>
          <Text style={[styles.stripText, { color: t.ink, fontFamily: FONT.semi }]}>
            {formatINR(paid)} collected
          </Text>
          <Text style={[styles.stripText, { color: t.warn, fontFamily: FONT.semi }]}>
            {formatINR(credit)} on credit
          </Text>
        </View>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 10, letterSpacing: 1.2 },
  revenue: { fontSize: 32, letterSpacing: -1.5, marginTop: 6, marginBottom: 16 },
  grid: { flexDirection: 'row', alignItems: 'center' },
  cell: { flex: 1, alignItems: 'center' },
  cellValue: { fontSize: 16, letterSpacing: -0.3 },
  cellLabel: { fontSize: 8, letterSpacing: 1, marginTop: 4 },
  divider: { width: 1, height: 28 },
  creditStrip: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: RADIUS.item,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stripText: { fontSize: 12 },
});
