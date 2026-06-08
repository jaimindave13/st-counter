import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Keyboard, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { haptic } from '../../../lib/haptics';
import {
  useRecordSupplierPayment,
  type SupplierPayMode,
} from '../api/useRecordSupplierPayment';
import type { SupplierBalance } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  supplier: SupplierBalance | null;
};

const MODES: { key: SupplierPayMode; label: string }[] = [
  { key: 'cash', label: 'Cash' },
  { key: 'upi', label: 'UPI' },
  { key: 'bank', label: 'Bank' },
];

export function PaySupplierSheet({ visible, onClose, supplier }: Props) {
  const { t } = useTheme();
  const pay = useRecordSupplierPayment();

  const [amountText, setAmountText] = useState('');
  const [mode, setMode] = useState<SupplierPayMode>('cash');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ amount: number } | null>(null);

  useEffect(() => {
    if (visible) {
      setAmountText('');
      setMode('cash');
      setNotes('');
      setError(null);
      setDone(null);
    }
  }, [visible]);

  const amount = parseFloat(amountText || '0');
  const amountValid = Number.isFinite(amount) && amount > 0;
  const owe = !!supplier && supplier.balance > 0;

  async function onSubmit() {
    if (!supplier || !amountValid) return;
    Keyboard.dismiss();
    setError(null);
    try {
      const out = await pay.mutateAsync({
        supplierId: supplier.supplier_id,
        amount,
        mode,
        notes,
      });
      setDone(out);
      haptic.success();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'Could not record the payment.');
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        {done ? (
          <View style={styles.result}>
            <View style={[styles.iconCircle, { backgroundColor: t.goodBg }]}>
              <Text style={[styles.icon, { color: t.good, fontFamily: FONT.display }]}>✓</Text>
            </View>
            <Text style={[styles.resultTitle, { color: t.ink, fontFamily: FONT.display }]}>
              Payment recorded
            </Text>
            <Text style={[styles.resultSub, { color: t.ink3, fontFamily: FONT.body }]}>
              {formatINR(done.amount)} paid{supplier ? ` to ${supplier.name}` : ''}
            </Text>
            <View style={{ height: 20 }} />
            <Button label="Done" onPress={onClose} />
          </View>
        ) : (
          <>
            <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
              Pay supplier
            </Text>
            {supplier && (
              <Text style={[styles.subline, { color: t.ink3, fontFamily: FONT.body }]}>
                {supplier.name} ·{' '}
                {owe
                  ? `We owe ${formatINR(supplier.balance)}`
                  : supplier.balance < 0
                    ? `Credit ${formatINR(Math.abs(supplier.balance))}`
                    : 'Settled'}
              </Text>
            )}

            <View style={{ height: 14 }} />
            <Input
              label="AMOUNT ₹"
              value={amountText}
              onChangeText={setAmountText}
              keyboardType="decimal-pad"
              placeholder="0"
            />

            {owe && (
              <Pressable
                onPress={() => setAmountText(String(supplier!.balance))}
                style={[styles.settleBtn, { borderColor: t.glassBrd }]}
              >
                <Text style={[styles.settleTxt, { color: t.ink2, fontFamily: FONT.bold }]}>
                  Settle full · {formatINR(supplier!.balance)}
                </Text>
              </Pressable>
            )}

            <View style={{ height: 14 }} />
            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>MODE</Text>
            <View style={styles.modesRow}>
              {MODES.map((m) => {
                const selected = mode === m.key;
                return (
                  <Pressable
                    key={m.key}
                    onPress={() => setMode(m.key)}
                    style={[
                      styles.modeChip,
                      {
                        backgroundColor: selected ? t.btnBg : t.glass,
                        borderColor: selected ? t.btnBg : t.glassBrd,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.modeTxt,
                        { color: selected ? t.btnFg : t.ink, fontFamily: FONT.bold },
                      ]}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ height: 14 }} />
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
              label={amountValid ? `Pay ${formatINR(amount)}` : 'Record payment'}
              onPress={onSubmit}
              disabled={!amountValid || pay.isPending}
              loading={pay.isPending}
            />
          </>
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
  settleBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
  },
  settleTxt: { fontSize: 11, letterSpacing: 0.3 },
  section: { fontSize: 10, letterSpacing: 1.2, marginBottom: 8 },
  modesRow: { flexDirection: 'row', gap: 8 },
  modeChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  modeTxt: { fontSize: 13, letterSpacing: 0.3 },
  errBox: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderRadius: RADIUS.card,
  },
  errTxt: { fontSize: 12, lineHeight: 18 },
  result: { alignItems: 'center', paddingVertical: 16 },
  iconCircle: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  icon: { fontSize: 32, lineHeight: 36 },
  resultTitle: { fontSize: 22, letterSpacing: -0.5, textAlign: 'center' },
  resultSub: {
    fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19, paddingHorizontal: 12,
  },
});
