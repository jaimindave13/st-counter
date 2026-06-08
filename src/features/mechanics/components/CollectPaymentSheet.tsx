import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Keyboard, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { useRecordPayment, type RecordPaymentOutcome } from '../api/useRecordPayment';
import { haptic } from '../../../lib/haptics';
import type { MechanicBalance } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  mechanic: MechanicBalance | null;
};

const MODES: { key: 'cash' | 'upi'; label: string }[] = [
  { key: 'cash', label: 'Cash' },
  { key: 'upi', label: 'UPI' },
];

export function CollectPaymentSheet({ visible, onClose, mechanic }: Props) {
  const { t } = useTheme();
  const recordPayment = useRecordPayment();

  const [amountText, setAmountText] = useState('');
  const [mode, setMode] = useState<'cash' | 'upi'>('cash');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecordPaymentOutcome | null>(null);

  useEffect(() => {
    if (visible) {
      setAmountText('');
      setMode('cash');
      setNotes('');
      setError(null);
      setResult(null);
    }
  }, [visible]);

  const amount = parseFloat(amountText || '0');
  const amountValid = Number.isFinite(amount) && amount > 0;

  async function onSubmit() {
    if (!mechanic || !amountValid) return;
    // Dismiss the keyboard so the sheet slides back down flush before
    // the result view appears.
    Keyboard.dismiss();
    setError(null);
    try {
      const outcome = await recordPayment.mutateAsync({
        mechanicId: mechanic.mechanic_id,
        amount,
        mode,
        notes,
      });
      setResult(outcome);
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
        {result ? (
          <ResultView outcome={result} onClose={onClose} />
        ) : (
          <>
            <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
              Collect payment
            </Text>
            {mechanic && (
              <Text style={[styles.subline, { color: t.ink3, fontFamily: FONT.body }]}>
                {mechanic.name} · Due {formatINR(mechanic.balance)}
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

            {!!mechanic && mechanic.balance > 0 && (
              <Pressable
                onPress={() => setAmountText(String(mechanic.balance))}
                style={[styles.settleBtn, { borderColor: t.glassBrd }]}
              >
                <Text style={[styles.settleTxt, { color: t.ink2, fontFamily: FONT.bold }]}>
                  Settle full · {formatINR(mechanic.balance)}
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
                <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>
                  {error}
                </Text>
              </View>
            )}

            <View style={{ height: 18 }} />
            <Button
              label={amountValid ? `Record ${formatINR(amount)}` : 'Record payment'}
              onPress={onSubmit}
              disabled={!amountValid || recordPayment.isPending}
              loading={recordPayment.isPending}
            />
          </>
        )}
      </ScrollView>
    </Sheet>
  );
}

function ResultView({
  outcome,
  onClose,
}: {
  outcome: RecordPaymentOutcome;
  onClose: () => void;
}) {
  const { t } = useTheme();
  const synced = outcome.synced;

  return (
    <View style={styles.result}>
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
        {synced ? 'Payment recorded' : 'Saved offline'}
      </Text>
      <Text style={[styles.resultSub, { color: t.ink3, fontFamily: FONT.body }]}>
        {synced
          ? `${formatINR(outcome.amount)} received${
              outcome.receiptNo ? ` · ${outcome.receiptNo}` : ''
            }`
          : `${formatINR(outcome.amount)} — syncs automatically when you're back online.`}
      </Text>
      <View style={{ height: 20 }} />
      <Button label="Done" onPress={onClose} />
    </View>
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
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  icon: { fontSize: 32, lineHeight: 36 },
  resultTitle: { fontSize: 22, letterSpacing: -0.5, textAlign: 'center' },
  resultSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
    paddingHorizontal: 12,
  },
});
