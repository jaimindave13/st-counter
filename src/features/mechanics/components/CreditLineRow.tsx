import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { SerialChip } from '../../sales/components/cart/SerialChip';
import type { CreditLine } from '../types';

type Props = {
  line: CreditLine;
  onQty: (lineId: string, qty: number) => void;
  onPrice: (lineId: string, price: number) => void;
  onRemove: (lineId: string) => void;
  onScanSlot: (lineId: string, index: number) => void;
};

export function CreditLineRow({ line, onQty, onPrice, onRemove, onScanSlot }: Props) {
  const { t } = useTheme();
  const [priceText, setPriceText] = useState(String(line.unitPrice));

  function commitPrice() {
    const n = parseFloat(priceText);
    if (Number.isFinite(n) && n >= 0) {
      onPrice(line.lineId, n);
      setPriceText(String(n));
    } else {
      setPriceText(String(line.unitPrice));
    }
  }

  const lineTotal = line.qty * line.unitPrice;
  const overSell = line.availableQty != null && line.qty > line.availableQty;
  const missing = line.serials.filter((s) => !s.trim()).length;

  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: t.glass, borderColor: overSell ? t.bad : t.glassBrd },
      ]}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]} numberOfLines={1}>
            {line.brand} <Text style={{ fontFamily: FONT.semi }}>{line.model}</Text>
          </Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]}>
            {line.ah}Ah
            {line.availableQty != null && ` · ${line.availableQty} in stock`}
          </Text>
        </View>
        <Pressable onPress={() => onRemove(line.lineId)} hitSlop={10}>
          <Text style={[styles.remove, { color: t.ink3, fontFamily: FONT.bold }]}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.controlsRow}>
        <View style={[styles.qtyBox, { borderColor: t.glassBrd }]}>
          <Pressable
            onPress={() => onQty(line.lineId, Math.max(1, line.qty - 1))}
            style={styles.qtyBtn}
            hitSlop={8}
          >
            <Text style={[styles.qtyBtnText, { color: t.ink, fontFamily: FONT.bold }]}>−</Text>
          </Pressable>
          <Text style={[styles.qtyVal, { color: t.ink, fontFamily: FONT.mono }]}>{line.qty}</Text>
          <Pressable
            onPress={() => onQty(line.lineId, line.qty + 1)}
            style={styles.qtyBtn}
            hitSlop={8}
          >
            <Text style={[styles.qtyBtnText, { color: t.ink, fontFamily: FONT.bold }]}>+</Text>
          </Pressable>
        </View>

        <View style={[styles.priceBox, { borderColor: t.glassBrd }]}>
          <Text style={[styles.priceLabel, { color: t.ink3, fontFamily: FONT.bold }]}>₹</Text>
          <TextInput
            value={priceText}
            onChangeText={setPriceText}
            onBlur={commitPrice}
            keyboardType="decimal-pad"
            style={[styles.priceInput, { color: t.ink, fontFamily: FONT.mono }]}
            selectTextOnFocus
          />
        </View>

        <Text style={[styles.lineTotal, { color: t.ink, fontFamily: FONT.bold }]}>
          {formatINR(lineTotal)}
        </Text>
      </View>

      <View style={styles.serialsRow}>
        <Text style={[styles.serialsLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
          {missing === 0 ? `SERIALS (${line.qty})` : `SERIALS — ${missing} MISSING`}
        </Text>
        <View style={styles.chipsWrap}>
          {line.serials.map((s, i) => (
            <SerialChip key={i} serial={s} onPress={() => onScanSlot(line.lineId, i)} />
          ))}
        </View>
      </View>

      {overSell && (
        <Text style={[styles.warn, { color: t.bad, fontFamily: FONT.semi }]}>
          Only {line.availableQty} in stock — reduce qty
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: RADIUS.card, borderWidth: 1, padding: 14, marginBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  name: { fontSize: 15, marginBottom: 4 },
  sub: { fontSize: 11 },
  remove: { fontSize: 14, paddingHorizontal: 4 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    height: 36,
    paddingHorizontal: 4,
    gap: 4,
  },
  qtyBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  qtyBtnText: { fontSize: 18 },
  qtyVal: { fontSize: 14, minWidth: 22, textAlign: 'center' },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    height: 36,
    paddingHorizontal: 10,
    gap: 4,
    flex: 1,
  },
  priceLabel: { fontSize: 12 },
  priceInput: { fontSize: 14, flex: 1, padding: 0 },
  lineTotal: { fontSize: 14, minWidth: 70, textAlign: 'right' },
  serialsRow: { marginTop: 12 },
  serialsLabel: { fontSize: 9, letterSpacing: 1, marginBottom: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  warn: { fontSize: 11, marginTop: 8 },
});
