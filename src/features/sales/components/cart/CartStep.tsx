import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useTheme } from '../../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../../theme/tokens';
import { Button } from '../../../../design-system';
import { useFooterPadding } from '../../../../lib/safeArea';
import { SerialScanner } from '../../../scanner';
import { useSaleDraft } from '../../store/useSaleDraft';
import { CartLineRow } from './CartLineRow';
import { InventoryPickerSheet } from './InventoryPickerSheet';

// 'YYYY-MM-DD' helpers (local, no UTC drift) for the sale-date control.
function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
function toISO(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}
function fmtDate(iso: string): string {
  const d = parseISO(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function CartStep() {
  const { t } = useTheme();
  const footerPad = useFooterPadding();
  const lines = useSaleDraft((s) => s.lines);
  const subtotal = useSaleDraft((s) => s.subtotal());
  const isCartValid = useSaleDraft((s) => s.isCartValid());
  const addLine = useSaleDraft((s) => s.addLine);
  const setLineSerial = useSaleDraft((s) => s.setLineSerial);
  const setStep = useSaleDraft((s) => s.setStep);
  const saleDate = useSaleDraft((s) => s.saleDate);
  const setSaleDate = useSaleDraft((s) => s.setSaleDate);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [scanFor, setScanFor] = useState<{ lineId: string; index: number } | null>(null);
  const [datePicking, setDatePicking] = useState(false);

  const backdated = saleDate !== toISO(new Date());

  function onDateChange(_e: DateTimePickerEvent, picked?: Date) {
    setDatePicking(false); // closes the Android dialog
    if (picked) setSaleDate(toISO(picked));
  }

  return (
    <View style={styles.root}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.lineId}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Pressable
            onPress={() => setDatePicking(true)}
            style={({ pressed }) => [
              styles.dateRow,
              {
                backgroundColor: t.glass,
                borderColor: backdated ? t.warn : t.glassBrd,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.dateLabel, { color: backdated ? t.warn : t.ink3, fontFamily: FONT.bold }]}>
              {backdated ? 'BACKDATED SALE' : 'SALE DATE'}
            </Text>
            <Text style={[styles.dateValue, { color: t.ink, fontFamily: FONT.mono }]}>
              {fmtDate(saleDate)} ›
            </Text>
          </Pressable>
        }
        renderItem={({ item }) => (
          <CartLineRow
            line={item}
            onScanSlot={(lineId, index) => setScanFor({ lineId, index })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: t.ink2, fontFamily: FONT.semi }]}>
              Cart is empty
            </Text>
            <Text style={[styles.emptySub, { color: t.ink3, fontFamily: FONT.body }]}>
              Tap "+ Add product" to start the sale
            </Text>
          </View>
        }
        ListFooterComponent={
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={({ pressed }) => [
              styles.addBtn,
              {
                borderColor: t.ink3,
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <Text style={[styles.addTxt, { color: t.ink, fontFamily: FONT.bold }]}>
              + Add product
            </Text>
          </Pressable>
        }
      />

      <View style={[styles.footer, { backgroundColor: t.bg, borderTopColor: t.glassBrd, paddingBottom: footerPad }]}>
        <View style={styles.subtotalRow}>
          <Text style={[styles.subLabel, { color: t.ink3, fontFamily: FONT.bold }]}>SUBTOTAL</Text>
          <Text style={[styles.subVal, { color: t.ink, fontFamily: FONT.display }]}>
            {formatINR(subtotal)}
          </Text>
        </View>
        <Button
          label="Next — Customer"
          onPress={() => setStep(2)}
          disabled={!isCartValid}
        />
      </View>

      <InventoryPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(item) => {
          if (!item.product_id) return;
          const sell = Number(item.sell_price ?? 0);
          const mrp = item.mrp != null ? Number(item.mrp) : sell;
          addLine({
            productId: item.product_id,
            brand: item.brand ?? '',
            model: item.model ?? '',
            ah: item.ah ?? 0,
            mrp,
            unitPrice: sell,
            qty: 1,
            availableQty: item.current_qty,
            warrantyMonths: item.warranty_months ?? 0,
            defaultExchange: item.default_exchange_value ?? 0,
          });
        }}
      />

      <SerialScanner
        visible={!!scanFor}
        onClose={() => setScanFor(null)}
        onResult={(serial) => {
          if (scanFor) setLineSerial(scanFor.lineId, scanFor.index, serial);
        }}
        title="Scan battery serial"
      />

      {datePicking && (
        <DateTimePicker
          value={parseISO(saleDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={new Date()}
          onChange={onDateChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { padding: 20, paddingBottom: 24 },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: RADIUS.card,
    marginBottom: 14,
  },
  dateLabel: { fontSize: 10, letterSpacing: 1.2 },
  dateValue: { fontSize: 14, letterSpacing: -0.2 },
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
  footer: {
    padding: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  subLabel: { fontSize: 10, letterSpacing: 1.2 },
  subVal: { fontSize: 22, letterSpacing: -0.6 },
});
