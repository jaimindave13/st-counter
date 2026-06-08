import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, formatINR } from '../../theme/tokens';
import { GlassCard } from '../../design-system';
import type { InvoiceView } from './types';

// Shared money breakdown: MRP → Discount (with a "you saved" highlight) →
// Subtotal → Old battery value → Final → Paid via. Driven entirely by the
// normalized InvoiceView so both screens show identical math.
export function InvoiceTotals({ invoice }: { invoice: InvoiceView }) {
  const { t } = useTheme();
  const showMrp = invoice.mrpTotal != null && invoice.discount > 0;
  const savedPct =
    showMrp && invoice.mrpTotal! > 0
      ? Math.round((invoice.discount / invoice.mrpTotal!) * 100)
      : 0;

  return (
    <GlassCard padding={16}>
      {showMrp && (
        <>
          <Row label="MRP" value={formatINR(invoice.mrpTotal!)} t={t} />
          <Row label="DISCOUNT" value={`−${formatINR(invoice.discount)}`} accent={t.good} t={t} />
        </>
      )}
      <Row label="SUBTOTAL" value={formatINR(invoice.subtotal)} t={t} />
      {invoice.exchangeCredit > 0 && (
        <Row label="OLD BATTERY VALUE" value={`−${formatINR(invoice.exchangeCredit)}`} t={t} />
      )}
      <View style={{ height: 8 }} />
      <Row label="FINAL AMOUNT" value={formatINR(invoice.total)} big t={t} />
      <View style={{ height: 8 }} />
      <Row label="PAID VIA" value={invoice.payMode.toUpperCase()} t={t} />

      {showMrp && (
        <View style={[styles.savedBanner, { backgroundColor: t.goodBg, borderColor: t.good }]}>
          <Text style={[styles.savedTxt, { color: t.good, fontFamily: FONT.bold }]}>
            YOU SAVED {formatINR(invoice.discount)}
            {savedPct > 0 ? ` · ${savedPct}%` : ''}
          </Text>
        </View>
      )}
    </GlassCard>
  );
}

function Row({
  label, value, big, accent, t,
}: {
  label: string;
  value: string;
  big?: boolean;
  accent?: string;
  t: { ink: string; ink3: string };
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      <Text
        style={[
          styles.val,
          big ? styles.big : null,
          { color: accent ?? t.ink, fontFamily: big ? FONT.display : FONT.semi },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 5,
  },
  label: { fontSize: 10, letterSpacing: 1.2 },
  val: { fontSize: 14 },
  big: { fontSize: 22, letterSpacing: -0.4 },
  savedBanner: {
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
  },
  savedTxt: { fontSize: 11, letterSpacing: 0.6 },
});
