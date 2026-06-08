import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Keyboard, StyleSheet, Platform } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { haptic } from '../../../lib/haptics';
import { useUpsertSupplierBill, useDeleteSupplierBill } from '../api/useSupplierBill';
import type { SupplierBill } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  supplierId: string;
  supplierName: string;
  editing: SupplierBill | null;   // present = edit an existing bill
};

// ── local date helpers (YYYY-MM-DD ↔ Date, IST-local, no UTC drift) ──
function isoFromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function todayISO(): string {
  return isoFromDate(new Date());
}
function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
function fmtDate(iso: string): string {
  const d = parseISO(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function RecordBillSheet({ visible, onClose, supplierId, supplierName, editing }: Props) {
  const { t } = useTheme();
  const upsert = useUpsertSupplierBill();
  const del = useDeleteSupplierBill();

  const [amountText, setAmountText] = useState('');
  const [billNo, setBillNo] = useState('');
  const [billDate, setBillDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setAmountText(editing ? String(editing.amount) : '');
      setBillNo(editing?.bill_no ?? '');
      setBillDate(editing?.bill_date ?? todayISO());
      setNotes(editing?.notes ?? '');
      setPicking(false);
      setError(null);
    }
  }, [visible, editing]);

  const amount = parseFloat(amountText || '0');
  const amountValid = Number.isFinite(amount) && amount > 0;
  const busy = upsert.isPending || del.isPending;

  function onPickerChange(_e: DateTimePickerEvent, picked?: Date) {
    setPicking(false);
    if (picked) setBillDate(isoFromDate(picked));
  }

  async function onSave() {
    if (!amountValid) return;
    Keyboard.dismiss();
    setError(null);
    try {
      await upsert.mutateAsync({
        id: editing?.id,
        supplierId,
        amount,
        billNo,
        billDate,
        notes,
      });
      haptic.success();
      onClose();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'Could not save the bill.');
    }
  }

  async function onDelete() {
    if (!editing) return;
    setError(null);
    try {
      await del.mutateAsync(editing.id);
      haptic.success();
      onClose();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'Could not delete the bill.');
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          {editing ? 'Edit bill' : 'Record bill'}
        </Text>
        <Text style={[styles.subline, { color: t.ink3, fontFamily: FONT.body }]}>
          {supplierName} — amount we owe for this purchase
        </Text>

        <View style={{ height: 14 }} />
        <Input
          label="AMOUNT ₹"
          value={amountText}
          onChangeText={setAmountText}
          keyboardType="decimal-pad"
          placeholder="0"
        />

        <View style={{ height: 12 }} />
        <Pressable
          onPress={() => setPicking(true)}
          android_ripple={null}
          style={({ pressed }) => [
            styles.dateBtn,
            { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.dateLabel, { color: t.ink3, fontFamily: FONT.bold }]}>BILL DATE</Text>
          <Text style={[styles.dateValue, { color: t.ink, fontFamily: FONT.mono }]}>
            {fmtDate(billDate)}
          </Text>
        </Pressable>

        <View style={{ height: 12 }} />
        <Input
          label="BILL / INVOICE NO (OPTIONAL)"
          value={billNo}
          onChangeText={setBillNo}
          autoCapitalize="characters"
          placeholder="Supplier's invoice number"
        />

        <View style={{ height: 12 }} />
        <Input
          label="NOTES (OPTIONAL)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Anything to remember"
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label={
            amountValid
              ? `${editing ? 'Save' : 'Record'} ${formatINR(amount)}`
              : editing ? 'Save bill' : 'Record bill'
          }
          onPress={onSave}
          disabled={!amountValid || busy}
          loading={upsert.isPending}
        />

        {editing && (
          <Pressable onPress={onDelete} disabled={busy} style={styles.deleteBtn}>
            <Text style={[styles.deleteTxt, { color: t.bad, fontFamily: FONT.bold }]}>
              {del.isPending ? 'Deleting…' : 'Delete this bill'}
            </Text>
          </Pressable>
        )}

        {picking && (
          <DateTimePicker
            value={parseISO(billDate)}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={new Date()}
            onChange={onPickerChange}
          />
        )}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  // flex:1 lets the ScrollView claim the sheet's bounded height so the form
  // scrolls internally when the keyboard shrinks it (matches ProductSheet).
  scroll: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 4 },
  subline: { fontSize: 13 },
  dateBtn: {
    padding: 14,
    borderWidth: 1,
    borderRadius: RADIUS.input,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  dateLabel: { fontSize: 10, letterSpacing: 1.2 },
  dateValue: { fontSize: 15, letterSpacing: -0.2 },
  errBox: { marginTop: 14, padding: 12, borderWidth: 1, borderRadius: RADIUS.card },
  errTxt: { fontSize: 12, lineHeight: 18 },
  deleteBtn: { alignSelf: 'center', paddingVertical: 14, marginTop: 4 },
  deleteTxt: { fontSize: 13, letterSpacing: 0.3 },
});
