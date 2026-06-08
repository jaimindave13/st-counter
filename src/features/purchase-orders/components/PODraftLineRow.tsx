import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { BatteryGlyph } from '../../inventory/components/BatteryGlyph';
import { brandColor } from '../../inventory/lib/brandColors';
import type { PODraftLine } from '../types';

type Props = {
  line: PODraftLine;
  onQty: (lineId: string, qty: number) => void;
  onCost: (lineId: string, cost: number) => void;
  onRemove: (lineId: string) => void;
};

export function PODraftLineRow({ line, onQty, onCost, onRemove }: Props) {
  const { t } = useTheme();
  const [costText, setCostText] = useState(String(line.unitCost));

  function commitCost() {
    const n = parseFloat(costText);
    if (Number.isFinite(n) && n >= 0) {
      onCost(line.lineId, n);
      setCostText(String(n));
    } else {
      setCostText(String(line.unitCost));
    }
  }

  const lineTotal = line.qty * line.unitCost;

  return (
    <View style={[styles.wrap, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <View style={styles.topRow}>
        <BatteryGlyph size={26} color={brandColor(line.brand, t)} />
        <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]} numberOfLines={1}>
          {line.productName}
        </Text>
        <Pressable onPress={() => onRemove(line.lineId)} hitSlop={10}>
          <Text style={[styles.remove, { color: t.ink3, fontFamily: FONT.bold }]}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.controlsRow}>
        <View style={[styles.qtyBox, { borderColor: t.glassBrd }]}>
          <Pressable onPress={() => onQty(line.lineId, Math.max(1, line.qty - 1))} style={styles.qtyBtn} hitSlop={8}>
            <Text style={[styles.qtyBtnText, { color: t.ink, fontFamily: FONT.bold }]}>−</Text>
          </Pressable>
          <Text style={[styles.qtyVal, { color: t.ink, fontFamily: FONT.mono }]}>{line.qty}</Text>
          <Pressable onPress={() => onQty(line.lineId, line.qty + 1)} style={styles.qtyBtn} hitSlop={8}>
            <Text style={[styles.qtyBtnText, { color: t.ink, fontFamily: FONT.bold }]}>+</Text>
          </Pressable>
        </View>

        <View style={[styles.costBox, { borderColor: t.glassBrd }]}>
          <Text style={[styles.costLabel, { color: t.ink3, fontFamily: FONT.bold }]}>COST ₹</Text>
          <TextInput
            value={costText}
            onChangeText={setCostText}
            onBlur={commitCost}
            keyboardType="decimal-pad"
            style={[styles.costInput, { color: t.ink, fontFamily: FONT.mono }]}
            selectTextOnFocus
          />
        </View>

        <Text style={[styles.lineTotal, { color: t.ink, fontFamily: FONT.bold }]}>
          {formatINR(lineTotal)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: RADIUS.card, borderWidth: 1, padding: 14, marginBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: 14, flex: 1, minWidth: 0 },
  remove: { fontSize: 14, paddingHorizontal: 4 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  qtyBox: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10,
    height: 36, paddingHorizontal: 4, gap: 4,
  },
  qtyBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  qtyBtnText: { fontSize: 18 },
  qtyVal: { fontSize: 14, minWidth: 22, textAlign: 'center' },
  costBox: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10,
    height: 36, paddingHorizontal: 10, gap: 6, flex: 1,
  },
  costLabel: { fontSize: 10, letterSpacing: 0.5 },
  costInput: { fontSize: 14, flex: 1, padding: 0 },
  lineTotal: { fontSize: 14, minWidth: 70, textAlign: 'right' },
});
