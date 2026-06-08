import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../../theme/tokens';
import { Button, Input, GlassCard, KeyboardAvoider } from '../../../../design-system';
import { useFooterPadding } from '../../../../lib/safeArea';
import { useSaleDraft } from '../../store/useSaleDraft';
import { useCreateSale } from '../../api/useCreateSale';
import { useSyncStatus } from '../../../sync';
import { haptic } from '../../../../lib/haptics';
import type { UIPayMode } from '../../types';

const PAY_MODES: { key: UIPayMode; label: string }[] = [
  { key: 'cash', label: 'Cash' },
  { key: 'upi', label: 'UPI' },
  { key: 'other', label: 'Other' },
];

export function PaymentStep() {
  const { t } = useTheme();
  const footerPad = useFooterPadding();
  const mrpSubtotal = useSaleDraft((s) => s.mrpSubtotal());
  const subtotal = useSaleDraft((s) => s.subtotal());
  const discount = useSaleDraft((s) => s.discount());
  const payment = useSaleDraft((s) => s.payment);
  const setPayment = useSaleDraft((s) => s.setPayment);
  const setStep = useSaleDraft((s) => s.setStep);
  const setResult = useSaleDraft((s) => s.setResult);
  const setOffline = useSaleDraft((s) => s.setOffline);
  const isPaymentValid = useSaleDraft((s) => s.isPaymentValid());
  const autoExchange = useSaleDraft((s) => s.defaultExchangeTotal());
  const { refreshCounts } = useSyncStatus();

  const total = Math.max(0, subtotal - payment.exchangeCredit);
  const createSale = useCreateSale();

  const [exchangeText, setExchangeText] = useState(String(payment.exchangeCredit || ''));
  const [receivedText, setReceivedText] = useState(
    payment.amountReceived != null ? String(payment.amountReceived) : '',
  );
  const [error, setError] = useState<string | null>(null);

  // Keep receivedText defaulting to total when total changes (until user types).
  useEffect(() => {
    if (payment.amountReceived == null) setReceivedText(String(total));
  }, [total, payment.amountReceived]);

  // Pre-fill the old-battery value from the cart's buyback defaults — once,
  // until the owner edits it themselves.
  useEffect(() => {
    if (!payment.exchangeTouched && payment.exchangeCredit === 0 && autoExchange > 0) {
      setPayment({ exchangeCredit: autoExchange });
      setExchangeText(String(autoExchange));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exchangeAuto = !payment.exchangeTouched && autoExchange > 0;

  function commitExchange() {
    const n = parseFloat(exchangeText || '0');
    const v = Number.isFinite(n) && n >= 0 ? n : 0;
    setPayment({ exchangeCredit: v, exchangeTouched: true });
    setExchangeText(v > 0 ? String(v) : '');
  }

  function commitReceived() {
    const n = parseFloat(receivedText || '0');
    const v = Number.isFinite(n) && n >= 0 ? n : 0;
    setPayment({ amountReceived: v });
    setReceivedText(String(v));
  }

  const amountReceived = payment.amountReceived ?? total;
  const change = amountReceived - total;

  async function onSubmit() {
    setError(null);
    try {
      const outcome = await createSale.mutateAsync();
      if (outcome.synced) {
        setResult(outcome.response);
      } else {
        // Couldn't reach the server — the sale is queued and will sync.
        setOffline();
      }
      refreshCounts();
      haptic.success();
    } catch (e: unknown) {
      haptic.error();
      setError(humanizeError(extractErrorMessage(e)));
    }
  }

  function extractErrorMessage(e: unknown): string {
    if (e instanceof Error) return e.message;
    if (typeof e === 'object' && e !== null) {
      const obj = e as Record<string, unknown>;
      if (typeof obj.message === 'string' && obj.message.length > 0) return obj.message;
      if (typeof obj.details === 'string' && obj.details.length > 0) return obj.details;
      if (typeof obj.hint === 'string' && obj.hint.length > 0) return obj.hint;
      try {
        return JSON.stringify(obj);
      } catch {
        return 'Unknown error';
      }
    }
    return String(e);
  }

  return (
    <KeyboardAvoider>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Input
          label="OLD BATTERY VALUE ₹"
          value={exchangeText}
          onChangeText={setExchangeText}
          onBlur={commitExchange}
          keyboardType="decimal-pad"
          placeholder="Trade-in value"
          error={!isPaymentValid && payment.exchangeCredit > subtotal ? 'Cannot exceed subtotal' : null}
        />
        {exchangeAuto && (
          <Text style={[styles.exchangeHint, { color: t.ink3, fontFamily: FONT.body }]}>
            Suggested from buyback values — edit if the old battery differs.
          </Text>
        )}

        <View style={{ height: 14 }} />
        <GlassCard padding={16}>
          <Row label="MRP" value={formatINR(mrpSubtotal)} t={t} />
          {discount > 0 && (
            <Row label="Discount" value={`−${formatINR(discount)}`} t={t} accent={t.good} />
          )}
          <Row label="Subtotal" value={formatINR(subtotal)} t={t} />
          {payment.exchangeCredit > 0 && (
            <Row label="Old battery value" value={`−${formatINR(payment.exchangeCredit)}`} t={t} />
          )}
          <View style={[styles.billDivider, { backgroundColor: t.glassBrd2 }]} />
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: t.ink3, fontFamily: FONT.bold }]}>TOTAL</Text>
            <Text style={[styles.totalVal, { color: t.ink, fontFamily: FONT.display }]}>
              {formatINR(total)}
            </Text>
          </View>
          {discount > 0 && (
            <View style={[styles.savedBanner, { backgroundColor: t.goodBg, borderColor: t.good }]}>
              <Text style={[styles.savedTxt, { color: t.good, fontFamily: FONT.bold }]}>
                YOU SAVED {formatINR(discount)}
              </Text>
            </View>
          )}
        </GlassCard>

        <View style={{ height: 14 }} />
        <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>PAYMENT MODE</Text>
        <View style={styles.modesRow}>
          {PAY_MODES.map((m) => {
            const selected = payment.uiPayMode === m.key;
            return (
              <TouchableOpacity
                key={m.key}
                onPress={() => setPayment({ uiPayMode: m.key })}
                activeOpacity={0.7}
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
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 14 }} />
        <Input
          label="AMOUNT RECEIVED ₹"
          value={receivedText}
          onChangeText={setReceivedText}
          onBlur={commitReceived}
          keyboardType="decimal-pad"
        />
        {change > 0 && (
          <Text style={[styles.changeRow, { color: t.good, fontFamily: FONT.bold }]}>
            Change due: {formatINR(change)}
          </Text>
        )}
        {change < 0 && (
          <Text style={[styles.changeRow, { color: t.bad, fontFamily: FONT.bold }]}>
            Short by {formatINR(Math.abs(change))}
          </Text>
        )}

        <View style={{ height: 14 }} />
        <Input
          label="NOTES (OPTIONAL)"
          value={payment.notes ?? ''}
          onChangeText={(v) => setPayment({ notes: v })}
          multiline
          placeholder="Anything to remember about this sale"
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
            {(error.includes('stock') || error.includes('serial')) && (
              <View style={{ marginTop: 8 }}>
                <Button label="Back to Cart" variant="ghost" size="sm" onPress={() => setStep(1)} />
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: t.bg, borderTopColor: t.glassBrd, paddingBottom: footerPad }]}>
        <View style={styles.footRow}>
          <View style={{ flex: 1 }}>
            <Button label="Back" variant="ghost" onPress={() => setStep(2)} />
          </View>
          <View style={{ width: 10 }} />
          <View style={{ flex: 2 }}>
            <Button
              label={`Complete · ${formatINR(total)}`}
              onPress={onSubmit}
              disabled={!isPaymentValid || createSale.isPending}
              loading={createSale.isPending}
            />
          </View>
        </View>
      </View>
    </KeyboardAvoider>
  );
}

function Row({
  label,
  value,
  t,
  accent,
}: {
  label: string;
  value: string;
  t: { ink: string; ink3: string };
  accent?: string;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      <Text style={[styles.rowVal, { color: accent ?? t.ink, fontFamily: FONT.mono }]}>{value}</Text>
    </View>
  );
}

function humanizeError(msg: string): string {
  if (msg.includes('insufficient stock')) {
    return 'Not enough stock for one of the products. Reduce qty in cart and try again.';
  }
  if (msg.includes('serial') && msg.includes('different product')) {
    return 'One of the scanned serials belongs to a different product. Check the serial numbers.';
  }
  if (msg.includes('serial count')) {
    return 'Serial count does not match quantity for one of the lines.';
  }
  if (msg.includes('exchange_credit')) {
    return 'Exchange credit exceeds the subtotal.';
  }
  if (msg.includes('customer name required')) {
    return 'Customer name is required for new customers.';
  }
  return msg;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: 20, paddingBottom: 24 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 11, letterSpacing: 1 },
  rowVal: { fontSize: 16 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: { fontSize: 10, letterSpacing: 1.2 },
  totalVal: { fontSize: 28, letterSpacing: -0.6 },
  section: { fontSize: 10, letterSpacing: 1.2, marginBottom: 8 },
  exchangeHint: { fontSize: 11, lineHeight: 16, marginTop: 6 },
  billDivider: { height: 1, marginVertical: 10 },
  savedBanner: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
  },
  savedTxt: { fontSize: 11, letterSpacing: 0.6 },
  modesRow: { flexDirection: 'row', gap: 8 },
  modeChip: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
    shadowOpacity: 0,
  },
  modeTxt: { fontSize: 13, letterSpacing: 0.3, includeFontPadding: false, textAlignVertical: 'center' },
  changeRow: { fontSize: 13, marginTop: 8 },
  errBox: {
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderRadius: RADIUS.card,
  },
  errTxt: { fontSize: 12, lineHeight: 18 },
  footer: { padding: 20, paddingTop: 14, borderTopWidth: 1 },
  footRow: { flexDirection: 'row' },
});
