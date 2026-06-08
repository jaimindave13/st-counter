import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../theme/tokens';
import { ShieldIcon } from '../../icons/TabIcons';
import { warrantyLabel } from './warranty';
import type { InvoiceLine } from './types';

// One invoice line, shared by the after-sale screen and the register detail.
// Shows the battery, qty × price, struck-through MRP + per-line discount when
// known, serial chips, and a warranty line.
export function InvoiceItemRow({ line }: { line: InvoiceLine }) {
  const { t } = useTheme();
  const serials = line.serials ?? [];
  const hasDiscount = line.mrp != null && line.mrp > line.unitPrice;
  const lineDiscount = hasDiscount ? (line.mrp! - line.unitPrice) * line.qty : 0;

  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <View style={styles.top}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.name, { color: t.ink, fontFamily: FONT.semi }]} numberOfLines={1}>
            {line.brand} {line.model}
          </Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.mono }]}>
            {line.ah}Ah · {line.qty} × {formatINR(line.unitPrice)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.total, { color: t.ink, fontFamily: FONT.mono }]}>
            {formatINR(line.lineTotal)}
          </Text>
          {hasDiscount && (
            <Text style={[styles.mrp, { color: t.ink3, fontFamily: FONT.mono }]}>
              MRP {formatINR(line.mrp! * line.qty)}
            </Text>
          )}
        </View>
      </View>

      {hasDiscount && (
        <Text style={[styles.save, { color: t.good, fontFamily: FONT.bold }]}>
          SAVED {formatINR(lineDiscount)}
        </Text>
      )}

      {serials.length > 0 && (
        <View style={styles.serials}>
          {serials.filter(Boolean).map((s, i) => (
            <View key={`${s}-${i}`} style={[styles.chip, { backgroundColor: t.glassBrd2 }]}>
              <Text style={[styles.chipTxt, { color: t.ink2, fontFamily: FONT.mono }]}>{s}</Text>
            </View>
          ))}
        </View>
      )}

      {line.warranty && (
        <View style={styles.warrantyRow}>
          <ShieldIcon size={13} color={t.ink3} />
          <Text style={[styles.warranty, { color: t.ink3, fontFamily: FONT.bold }]}>
            {warrantyLabel(line.warranty).toUpperCase()}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 12,
    borderRadius: RADIUS.item,
    borderWidth: 1,
    marginBottom: 8,
  },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  name: { fontSize: 14 },
  sub: { fontSize: 11, marginTop: 3 },
  total: { fontSize: 14, letterSpacing: -0.3 },
  mrp: { fontSize: 10, marginTop: 3, textDecorationLine: 'line-through' },
  save: { fontSize: 9, letterSpacing: 0.8, marginTop: 6 },
  serials: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  chipTxt: { fontSize: 10, letterSpacing: 0.3 },
  warrantyRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  warranty: { fontSize: 9, letterSpacing: 0.8 },
});
