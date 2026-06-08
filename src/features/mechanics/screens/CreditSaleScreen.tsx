import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Button, KeyboardAvoider } from '../../../design-system';
import { useFooterPadding } from '../../../lib/safeArea';
import { SerialScanner } from '../../scanner';
import { InventoryPickerSheet } from '../../sales/components/cart/InventoryPickerSheet';
import { useProducts } from '../../inventory/api/useProducts';
import { useCreateCreditSale, type CreditSaleOutcome } from '../api/useCreateCreditSale';
import { haptic } from '../../../lib/haptics';
import { CreditLineRow } from '../components/CreditLineRow';
import type { CreditLine, CreditSalePrefillLine } from '../types';
import type { InventoryItem } from '../../inventory/types';

function clampSerials(existing: string[], qty: number): string[] {
  if (existing.length === qty) return existing;
  if (qty > existing.length) {
    return [...existing, ...Array(qty - existing.length).fill('')];
  }
  return existing.slice(0, qty);
}

export default function CreditSaleScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const footerPad = useFooterPadding();
  const mechanicId: string = route.params?.mechanicId;
  const mechanicName: string = route.params?.mechanicName ?? 'Mechanic';
  const prefillLines: CreditSalePrefillLine[] | undefined = route.params?.prefillLines;

  const [lines, setLines] = useState<CreditLine[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [scanFor, setScanFor] = useState<{ lineId: string; index: number } | null>(null);
  const [result, setResult] = useState<CreditSaleOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createCreditSale = useCreateCreditSale();

  // Edit flow: hydrate lines from a voided credit sale once inventory loads, so
  // available qty reflects the (now restored) stock.
  const products = useProducts({});
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (!prefillLines || hydratedRef.current) return;
    if (!products.isSuccess) return;
    hydratedRef.current = true;
    const inv = products.data;
    setLines(
      prefillLines.map((l) => {
        const p = inv.find((x) => x.product_id === l.productId);
        return {
          lineId: Crypto.randomUUID(),
          productId: l.productId,
          brand: l.brand,
          model: l.model,
          ah: l.ah,
          unitPrice: l.unitPrice,
          qty: l.qty,
          serials: l.serials.length === l.qty ? l.serials : Array(l.qty).fill(''),
          availableQty: p ? Number(p.current_qty ?? 0) : null,
        };
      }),
    );
  }, [prefillLines, products.isSuccess, products.data]);

  const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const isValid =
    lines.length > 0 &&
    lines.every(
      (l) =>
        l.qty >= 1 &&
        l.unitPrice >= 0 &&
        (l.availableQty == null || l.qty <= l.availableQty) &&
        l.serials.length === l.qty &&
        l.serials.every((sn) => sn.trim().length > 0),
    );

  function addLine(item: InventoryItem) {
    if (!item.product_id) return;
    const productId = item.product_id;
    // Mechanics get the wholesale rate by default; still editable per line.
    const price = Number(item.mechanic_price ?? item.sell_price ?? 0);
    setLines((prev) => [
      ...prev,
      {
        lineId: Crypto.randomUUID(),
        productId,
        brand: item.brand ?? '',
        model: item.model ?? '',
        ah: item.ah ?? 0,
        unitPrice: price,
        qty: 1,
        serials: [''],
        availableQty: item.current_qty,
      },
    ]);
  }

  function setQty(lineId: string, qty: number) {
    const q = qty < 1 ? 1 : qty;
    setLines((prev) =>
      prev.map((l) =>
        l.lineId === lineId ? { ...l, qty: q, serials: clampSerials(l.serials, q) } : l,
      ),
    );
  }

  function setPrice(lineId: string, price: number) {
    setLines((prev) =>
      prev.map((l) => (l.lineId === lineId ? { ...l, unitPrice: price } : l)),
    );
  }

  function removeLine(lineId: string) {
    setLines((prev) => prev.filter((l) => l.lineId !== lineId));
  }

  function setSerial(lineId: string, index: number, serial: string) {
    setLines((prev) =>
      prev.map((l) => {
        if (l.lineId !== lineId) return l;
        const serials = [...l.serials];
        serials[index] = serial.trim().toUpperCase();
        return { ...l, serials };
      }),
    );
  }

  const requestClose = useCallback(() => {
    if (result || lines.length === 0) {
      navigation.goBack();
      return;
    }
    Alert.alert('Discard credit sale?', 'The batteries you added will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
    ]);
  }, [result, lines.length, navigation]);

  async function onSubmit() {
    setError(null);
    try {
      const outcome = await createCreditSale.mutateAsync({ mechanicId, lines });
      setResult(outcome);
      haptic.success();
    } catch (e) {
      haptic.error();
      setError(humanizeError(e));
    }
  }

  if (result) {
    return <CreditResult outcome={result} onDone={() => navigation.goBack()} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top']}>
      <KeyboardAvoider>
      <View style={styles.header}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.eyebrow, { color: t.ink3, fontFamily: FONT.bold }]}>
            CREDIT SALE
          </Text>
          <Text
            style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}
            numberOfLines={1}
          >
            {mechanicName}
          </Text>
        </View>
        <Pressable
          onPress={requestClose}
          hitSlop={16}
          style={[styles.closeBtn, { borderColor: t.glassBrd }]}
        >
          <Text style={[styles.closeX, { color: t.ink2, fontFamily: FONT.bold }]}>✕</Text>
        </Pressable>
      </View>

      <FlatList
        data={lines}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(l) => l.lineId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <CreditLineRow
            line={item}
            onQty={setQty}
            onPrice={setPrice}
            onRemove={removeLine}
            onScanSlot={(lineId, index) => setScanFor({ lineId, index })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: t.ink2, fontFamily: FONT.semi }]}>
              No batteries added
            </Text>
            <Text style={[styles.emptySub, { color: t.ink3, fontFamily: FONT.body }]}>
              Tap "+ Add battery" to start the credit sale
            </Text>
          </View>
        }
        ListFooterComponent={
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={({ pressed }) => [
              styles.addBtn,
              { borderColor: t.ink3, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text style={[styles.addTxt, { color: t.ink, fontFamily: FONT.bold }]}>
              + Add battery
            </Text>
          </Pressable>
        }
      />

      {error && (
        <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
          <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
        </View>
      )}

      <View style={[styles.footer, { backgroundColor: t.bg, borderTopColor: t.glassBrd, paddingBottom: footerPad }]}>
        <View style={styles.subtotalRow}>
          <Text style={[styles.subLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
            TOTAL ON CREDIT
          </Text>
          <Text style={[styles.subVal, { color: t.ink, fontFamily: FONT.display }]}>
            {formatINR(subtotal)}
          </Text>
        </View>
        <Button
          label={`Record credit sale · ${formatINR(subtotal)}`}
          onPress={onSubmit}
          disabled={!isValid || createCreditSale.isPending}
          loading={createCreditSale.isPending}
        />
      </View>
      </KeyboardAvoider>

      <InventoryPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={addLine}
      />
      <SerialScanner
        visible={!!scanFor}
        onClose={() => setScanFor(null)}
        onResult={(serial) => {
          if (scanFor) setSerial(scanFor.lineId, scanFor.index, serial);
        }}
        title="Scan battery serial"
      />
    </SafeAreaView>
  );
}

function CreditResult({
  outcome,
  onDone,
}: {
  outcome: CreditSaleOutcome;
  onDone: () => void;
}) {
  const { t } = useTheme();
  const synced = outcome.synced;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top']}>
      <View style={styles.resultWrap}>
        <View
          style={[styles.iconCircle, { backgroundColor: synced ? t.goodBg : t.warnBg }]}
        >
          <Text
            style={[styles.icon, { color: synced ? t.good : t.warn, fontFamily: FONT.display }]}
          >
            {synced ? '✓' : '↻'}
          </Text>
        </View>
        <Text style={[styles.resultTitle, { color: t.ink, fontFamily: FONT.display }]}>
          {synced ? 'Credit sale recorded' : 'Saved offline'}
        </Text>
        <Text style={[styles.resultSub, { color: t.ink3, fontFamily: FONT.body }]}>
          {synced
            ? `${outcome.response.invoice_no} · ${formatINR(
                outcome.response.total,
              )} added to the mechanic's balance`
            : "Queued — syncs automatically when you're back online. The invoice number is assigned then."}
        </Text>
        <View style={{ height: 24 }} />
        <Button label="Done" onPress={onDone} />
      </View>
    </SafeAreaView>
  );
}

function humanizeError(e: unknown): string {
  const msg =
    e instanceof Error
      ? e.message
      : typeof e === 'object' && e !== null && 'message' in e
        ? String((e as { message: unknown }).message)
        : String(e);
  if (msg.includes('insufficient stock')) {
    return 'Not enough stock for one of the batteries. Reduce qty and try again.';
  }
  if (msg.includes('serial') && msg.includes('different product')) {
    return 'A scanned serial belongs to a different product. Check the serial numbers.';
  }
  if (msg.includes('serial count')) {
    return 'Serial count does not match quantity for one of the lines.';
  }
  return msg;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
  },
  eyebrow: { fontSize: 10, letterSpacing: 1.4 },
  title: { fontSize: 26, letterSpacing: -0.8, marginTop: 2 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeX: { fontSize: 14 },
  list: { padding: 20, paddingBottom: 24 },
  empty: { alignItems: 'center', paddingTop: 40, paddingBottom: 16 },
  emptyTitle: { fontSize: 14, marginBottom: 4 },
  emptySub: { fontSize: 12 },
  addBtn: {
    height: 54,
    borderRadius: RADIUS.btn,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  addTxt: { fontSize: 14 },
  errBox: {
    marginHorizontal: 20,
    marginBottom: 4,
    padding: 12,
    borderWidth: 1,
    borderRadius: RADIUS.card,
  },
  errTxt: { fontSize: 12, lineHeight: 18 },
  footer: { padding: 20, paddingTop: 14, borderTopWidth: 1 },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  subLabel: { fontSize: 10, letterSpacing: 1.2 },
  subVal: { fontSize: 22, letterSpacing: -0.6 },
  resultWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: { fontSize: 36, lineHeight: 40 },
  resultTitle: { fontSize: 26, letterSpacing: -0.6, textAlign: 'center' },
  resultSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
    paddingHorizontal: 12,
  },
});
