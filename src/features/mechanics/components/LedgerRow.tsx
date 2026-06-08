import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import type { LedgerEntry } from '../types';

function shortDate(d: string): string {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
}

function meta(entry: LedgerEntry): { label: string; dot: (t: any) => string; sign: string; amtColor: (t: any) => string } {
  switch (entry.kind) {
    case 'credit_sale':
      return { label: 'Credit sale', dot: (t) => t.warn, sign: '+', amtColor: (t) => t.bad };
    case 'payment':
      return { label: 'Payment received', dot: (t) => t.good, sign: '−', amtColor: (t) => t.good };
    default:
      // adjustment: + increases dues (charge/opening), − decreases (write-off/discount)
      return {
        label: entry.adjustmentLabel ?? 'Adjustment',
        dot: (t) => t.ink2,
        sign: entry.amount >= 0 ? '+' : '−',
        amtColor: (t) => (entry.amount >= 0 ? t.bad : t.good),
      };
  }
}

export function LedgerRow({ entry, onPress }: { entry: LedgerEntry; onPress?: () => void }) {
  const { t } = useTheme();
  const m = meta(entry);
  const tappable = !!onPress;

  const inner = (
    <>
      <View style={[styles.dot, { backgroundColor: m.dot(t) }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.label, { color: t.ink, fontFamily: FONT.semi }]}>
          {m.label}
          {tappable ? '  ›' : ''}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
          {entry.ref ? `${entry.ref} · ` : ''}
          {shortDate(entry.date)}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: m.amtColor(t), fontFamily: FONT.mono }]}>
          {m.sign}
          {formatINR(Math.abs(entry.amount))}
        </Text>
        <Text style={[styles.running, { color: t.ink3, fontFamily: FONT.bold }]}>
          BAL {formatINR(entry.runningBalance)}
        </Text>
      </View>
    </>
  );

  if (tappable) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {inner}
      </Pressable>
    );
  }

  return <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>{inner}</View>;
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
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 13 },
  sub: { fontSize: 11, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 14, letterSpacing: -0.3 },
  running: { fontSize: 8, letterSpacing: 0.8, marginTop: 3 },
});
