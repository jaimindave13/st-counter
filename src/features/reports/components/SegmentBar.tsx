import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import type { PayBreakdown, PayKind } from '../types';

type Props = { rows: PayBreakdown[] };

// Themed colour per payment kind. Cash uses ink (the strongest read),
// UPI gets the brand-ish violet, "other" is neutral, credit is amber/warn.
function colorForKind(
  kind: PayKind,
  t: ReturnType<typeof useTheme>['t'],
): string {
  if (kind === 'cash')   return t.ink;
  if (kind === 'upi')    return '#7C6BF0';
  if (kind === 'other')  return t.ink2;
  return t.warn; // credit
}

export function SegmentBar({ rows }: Props) {
  const { t } = useTheme();
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const visible = rows.filter((r) => r.amount > 0);

  return (
    <View>
      <View style={[styles.track, { backgroundColor: t.glassBrd2 }]}>
        {total > 0 ? (
          visible.map((r) => (
            <View
              key={r.kind}
              style={{
                width: `${r.percent}%`,
                backgroundColor: colorForKind(r.kind, t),
              }}
            />
          ))
        ) : null}
      </View>

      <View style={styles.legend}>
        {rows.map((r) => (
          <View key={r.kind} style={styles.legendRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: colorForKind(r.kind, t) },
              ]}
            />
            <Text style={[styles.label, { color: t.ink2, fontFamily: FONT.semi }]}>
              {r.label}
            </Text>
            <View style={{ flex: 1 }} />
            <Text style={[styles.amount, { color: t.ink, fontFamily: FONT.mono }]}>
              {formatINR(r.amount)}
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
  track: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  legend: { marginTop: 14, gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  label: { fontSize: 12 },
  amount: { fontSize: 12, letterSpacing: -0.2 },
  percent: {
    fontSize: 10,
    letterSpacing: 0.5,
    marginLeft: 8,
    minWidth: 36,
    textAlign: 'right',
  },
});
