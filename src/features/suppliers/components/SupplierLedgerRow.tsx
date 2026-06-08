import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import type { SupplierBill, SupplierLedgerEntry } from '../types';

function shortDate(d: string): string {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
}

type Props = {
  entry: SupplierLedgerEntry;
  // Owner-only: tap a bill to edit/delete it. Absent → row is static.
  onEditBill?: (bill: SupplierBill) => void;
};

export function SupplierLedgerRow({ entry, onEditBill }: Props) {
  const { t } = useTheme();
  const isBill = entry.kind === 'bill';
  const fromPO = isBill && !!entry.bill?.po_id;
  // PO-generated bills are owned by the PO — not hand-editable (undo via the PO).
  const editable = isBill && !!entry.bill && !!onEditBill && !fromPO;

  const inner = (
    <>
      <View style={[styles.dot, { backgroundColor: isBill ? t.warn : t.good }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.label, { color: t.ink, fontFamily: FONT.semi }]}>
          {isBill ? (fromPO ? 'Bill · from PO' : 'Bill') : 'Payment made'}
          {editable ? '  ›' : ''}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
          {entry.ref ? `${entry.ref} · ` : ''}
          {shortDate(entry.date)}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: isBill ? t.warn : t.good, fontFamily: FONT.mono }]}>
          {isBill ? '+' : '−'}
          {formatINR(Math.abs(entry.amount))}
        </Text>
        <Text style={[styles.running, { color: t.ink3, fontFamily: FONT.bold }]}>
          OWE {formatINR(entry.runningBalance)}
        </Text>
      </View>
    </>
  );

  if (editable) {
    return (
      <Pressable
        onPress={() => onEditBill!(entry.bill!)}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {inner}
      </Pressable>
    );
  }

  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>{inner}</View>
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
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 13 },
  sub: { fontSize: 11, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 14, letterSpacing: -0.3 },
  running: { fontSize: 8, letterSpacing: 0.8, marginTop: 3 },
});
