import React, { useCallback, useState } from 'react';
import {
  Alert, View, Text, FlatList, Pressable, ScrollView, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Button, KeyboardAvoider } from '../../../design-system';
import { useFooterPadding } from '../../../lib/safeArea';
import { haptic } from '../../../lib/haptics';
import { InventoryPickerSheet } from '../../sales/components/cart/InventoryPickerSheet';
import { useSuppliers } from '../../suppliers/api/useSuppliers';
import { usePlacePO } from '../api/usePOActions';
import { PODraftLineRow } from '../components/PODraftLineRow';
import type { PODraftLine } from '../types';
import type { InventoryItem } from '../../inventory/types';

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function RaisePOScreen({ navigation }: any) {
  const { t } = useTheme();
  const footerPad = useFooterPadding();
  const suppliers = useSuppliers();
  const placePO = usePlacePO();

  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [lines, setLines] = useState<PODraftLine[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [result, setResult] = useState<{ po_no: string; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supplierList = suppliers.data ?? [];
  const total = lines.reduce((s, l) => s + l.qty * l.unitCost, 0);
  const isValid = !!supplierId && lines.length > 0 && lines.every((l) => l.qty >= 1 && l.unitCost >= 0);

  function addLine(item: InventoryItem) {
    if (!item.product_id) return;
    setLines((prev) => [
      ...prev,
      {
        lineId: Crypto.randomUUID(),
        productId: item.product_id!,
        productName: `${item.brand} ${item.model}`.trim(),
        brand: item.brand ?? '',
        qty: 1,
        unitCost: Number(item.buy_price ?? 0),
      },
    ]);
  }

  const setQty = (lineId: string, qty: number) =>
    setLines((prev) => prev.map((l) => (l.lineId === lineId ? { ...l, qty: qty < 1 ? 1 : qty } : l)));
  const setCost = (lineId: string, unitCost: number) =>
    setLines((prev) => prev.map((l) => (l.lineId === lineId ? { ...l, unitCost } : l)));
  const removeLine = (lineId: string) =>
    setLines((prev) => prev.filter((l) => l.lineId !== lineId));

  const requestClose = useCallback(() => {
    if (result || lines.length === 0) {
      navigation.goBack();
      return;
    }
    Alert.alert('Discard this PO?', 'The items you added will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
    ]);
  }, [result, lines.length, navigation]);

  async function onSubmit() {
    if (!supplierId) return;
    setError(null);
    try {
      const r = await placePO.mutateAsync({
        supplierId,
        orderDate: todayISO(),
        lines,
      });
      setResult({ po_no: r.po_no, total: r.total });
      haptic.success();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'Could not place the order.');
    }
  }

  if (result) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top']}>
        <View style={styles.resultWrap}>
          <View style={[styles.iconCircle, { backgroundColor: t.goodBg }]}>
            <Text style={[styles.icon, { color: t.good, fontFamily: FONT.display }]}>✓</Text>
          </View>
          <Text style={[styles.resultTitle, { color: t.ink, fontFamily: FONT.display }]}>Order placed</Text>
          <Text style={[styles.resultSub, { color: t.ink3, fontFamily: FONT.body }]}>
            {result.po_no} · {formatINR(result.total)} — pending. Mark it received when the stock arrives to add it to inventory.
          </Text>
          <View style={{ height: 24 }} />
          <Button label="Done" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top']}>
      <KeyboardAvoider>
        <View style={styles.header}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.eyebrow, { color: t.ink3, fontFamily: FONT.bold }]}>NEW PURCHASE ORDER</Text>
            <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Raise PO</Text>
          </View>
          <Pressable onPress={requestClose} hitSlop={16} style={[styles.closeBtn, { borderColor: t.glassBrd }]}>
            <Text style={[styles.closeX, { color: t.ink2, fontFamily: FONT.bold }]}>✕</Text>
          </Pressable>
        </View>

        <FlatList
          data={lines}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(l) => l.lineId}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={{ marginBottom: 4 }}>
              <Text style={[styles.fieldLabel, { color: t.ink3, fontFamily: FONT.bold }]}>SUPPLIER</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.supplierRow}
              >
                {supplierList.length === 0 ? (
                  <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                    No suppliers yet — add one first.
                  </Text>
                ) : (
                  supplierList.map((s) => {
                    const sel = supplierId === s.supplier_id;
                    return (
                      <Pressable
                        key={s.supplier_id}
                        onPress={() => setSupplierId(s.supplier_id)}
                        style={[
                          styles.supplierPill,
                          { backgroundColor: sel ? t.btnBg : t.glass, borderColor: sel ? t.btnBg : t.glassBrd },
                        ]}
                      >
                        <Text
                          style={[styles.supplierPillTxt, { color: sel ? t.btnFg : t.ink, fontFamily: FONT.bold }]}
                          numberOfLines={1}
                        >
                          {s.name}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </ScrollView>

              <Text style={[styles.fieldLabel, { color: t.ink3, fontFamily: FONT.bold, marginTop: 18 }]}>
                ITEMS
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <PODraftLineRow line={item} onQty={setQty} onCost={setCost} onRemove={removeLine} />
          )}
          ListFooterComponent={
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [styles.addBtn, { borderColor: t.ink3, opacity: pressed ? 0.6 : 1 }]}
            >
              <Text style={[styles.addTxt, { color: t.ink, fontFamily: FONT.bold }]}>+ Add product</Text>
            </Pressable>
          }
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={[styles.footer, { backgroundColor: t.bg, borderTopColor: t.glassBrd, paddingBottom: footerPad }]}>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: t.ink3, fontFamily: FONT.bold }]}>ORDER TOTAL</Text>
            <Text style={[styles.totalVal, { color: t.ink, fontFamily: FONT.display }]}>{formatINR(total)}</Text>
          </View>
          <Button
            label={`Place order · ${formatINR(total)}`}
            onPress={onSubmit}
            disabled={!isValid || placePO.isPending}
            loading={placePO.isPending}
          />
        </View>
      </KeyboardAvoider>

      <InventoryPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addLine}
        inStockOnly={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14,
  },
  eyebrow: { fontSize: 10, letterSpacing: 1.4 },
  title: { fontSize: 26, letterSpacing: -0.8, marginTop: 2 },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  closeX: { fontSize: 14 },
  list: { padding: 20, paddingBottom: 24 },
  fieldLabel: { fontSize: 10, letterSpacing: 1.2, marginBottom: 10 },
  supplierRow: { gap: 8, paddingRight: 8 },
  supplierPill: {
    height: 38, borderRadius: 19, borderWidth: 1, paddingHorizontal: 16,
    alignItems: 'center', justifyContent: 'center', maxWidth: 200,
  },
  supplierPillTxt: { fontSize: 13, letterSpacing: 0.2 },
  addBtn: {
    height: 54, borderRadius: RADIUS.btn, borderWidth: 1, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', marginTop: 4,
  },
  addTxt: { fontSize: 14 },
  errBox: { marginHorizontal: 20, marginBottom: 4, padding: 12, borderWidth: 1, borderRadius: RADIUS.card },
  errTxt: { fontSize: 12, lineHeight: 18 },
  footer: { padding: 20, paddingTop: 14, borderTopWidth: 1 },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14,
  },
  totalLabel: { fontSize: 10, letterSpacing: 1.2 },
  totalVal: { fontSize: 22, letterSpacing: -0.6 },
  resultWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  icon: { fontSize: 36, lineHeight: 40 },
  resultTitle: { fontSize: 26, letterSpacing: -0.6, textAlign: 'center' },
  resultSub: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19, paddingHorizontal: 12 },
});
