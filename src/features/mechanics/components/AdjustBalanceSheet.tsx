import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Keyboard, StyleSheet, Platform } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { haptic } from '../../../lib/haptics';
import { useAddMechanicAdjustment, type AdjustmentKind } from '../api/useMechanicAdjustments';
import type { MechanicBalance } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  mechanic: MechanicBalance | null;
};

const REASONS: { key: AdjustmentKind; label: string; dir: 'up' | 'down' }[] = [
  { key: 'opening_balance', label: 'Opening balance', dir: 'up' },
  { key: 'charge', label: 'Charge', dir: 'up' },
  { key: 'write_off', label: 'Write-off', dir: 'down' },
  { key: 'discount', label: 'Discount', dir: 'down' },
];

function isoFromDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function todayISO() { return isoFromDate(new Date()); }
function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
function fmtDate(iso: string): string {
  const d = parseISO(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function AdjustBalanceSheet({ visible, onClose, mechanic }: Props) {
  const { t } = useTheme();
  const add = useAddMechanicAdjustment();

  const [amountText, setAmountText] = useState('');
  const [reason, setReason] = useState<AdjustmentKind>('opening_balance');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayISO());
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setAmountText('');
      setReason('opening_balance');
      setNote('');
      setDate(todayISO());
      setPicking(false);
      setError(null);
    }
  }, [visible]);

  const dir = REASONS.find((r) => r.key === reason)?.dir ?? 'up';
  const amount = parseFloat(amountText || '0');
  const amountValid = Number.isFinite(amount) && amount > 0;
  const signed = dir === 'up' ? amount : -amount;

  function onPickerChange(_e: DateTimePickerEvent, picked?: Date) {
    setPicking(false);
    if (picked) setDate(isoFromDate(picked));
  }

  async function onSave() {
    if (!mechanic || !amountValid) return;
    Keyboard.dismiss();
    setError(null);
    try {
      await add.mutateAsync({
        mechanicId: mechanic.mechanic_id,
        amount: signed,
        kind: reason,
        note,
        adjustDate: date,
      });
      haptic.success();
      onClose();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'Could not save the adjustment.');
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Adjust balance</Text>
        {mechanic && (
          <Text style={[styles.subline, { color: t.ink3, fontFamily: FONT.body }]}>
            {mechanic.name} · Currently {formatINR(mechanic.balance)}
          </Text>
        )}

        <View style={{ height: 14 }} />
        <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>REASON</Text>
        <View style={styles.reasonWrap}>
          {REASONS.map((r) => {
            const sel = reason === r.key;
            return (
              <Pressable
                key={r.key}
                onPress={() => setReason(r.key)}
                style={[styles.reasonChip, { backgroundColor: sel ? t.btnBg : t.glass, borderColor: sel ? t.btnBg : t.glassBrd }]}
              >
                <Text style={[styles.reasonTxt, { color: sel ? t.btnFg : t.ink, fontFamily: FONT.bold }]}>
                  {r.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ height: 14 }} />
        <Input
          label="AMOUNT ₹"
          value={amountText}
          onChangeText={setAmountText}
          keyboardType="decimal-pad"
          placeholder="0"
        />
        <Text style={[styles.effect, { color: dir === 'up' ? t.bad : t.good, fontFamily: FONT.semi }]}>
          {dir === 'up' ? '↑ Increases what they owe' : '↓ Reduces what they owe'}
        </Text>

        <View style={{ height: 12 }} />
        <Pressable
          onPress={() => setPicking(true)}
          android_ripple={null}
          style={({ pressed }) => [styles.dateBtn, { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 }]}
        >
          <Text style={[styles.dateLabel, { color: t.ink3, fontFamily: FONT.bold }]}>DATE</Text>
          <Text style={[styles.dateValue, { color: t.ink, fontFamily: FONT.mono }]}>{fmtDate(date)}</Text>
        </Pressable>

        <View style={{ height: 12 }} />
        <Input label="NOTE (OPTIONAL)" value={note} onChangeText={setNote} placeholder="Why this adjustment" />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label={amountValid ? `Save · ${dir === 'up' ? '+' : '−'}${formatINR(amount)}` : 'Save adjustment'}
          onPress={onSave}
          disabled={!amountValid || add.isPending}
          loading={add.isPending}
        />

        {picking && (
          <DateTimePicker
            value={parseISO(date)}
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
  scroll: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 4 },
  subline: { fontSize: 13 },
  section: { fontSize: 10, letterSpacing: 1.2, marginBottom: 8 },
  reasonWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reasonChip: { height: 36, borderRadius: 18, borderWidth: 1, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  reasonTxt: { fontSize: 12, letterSpacing: 0.2 },
  effect: { fontSize: 11, marginTop: 8 },
  dateBtn: {
    padding: 14, borderWidth: 1, borderRadius: RADIUS.input,
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between',
  },
  dateLabel: { fontSize: 10, letterSpacing: 1.2 },
  dateValue: { fontSize: 15, letterSpacing: -0.2 },
  errBox: { marginTop: 14, padding: 12, borderWidth: 1, borderRadius: RADIUS.card },
  errTxt: { fontSize: 12, lineHeight: 18 },
});
