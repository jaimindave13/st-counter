import React, { useMemo } from 'react';
import { View, Text, Share, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../../../theme/ThemeContext';
import { FONT } from '../../../../theme/tokens';
import { Button } from '../../../../design-system';
import { useSaleDraft } from '../../store/useSaleDraft';
import { draftToInvoice } from '../../lib/toInvoice';
import { InvoicePartyCard } from '../../../invoice/InvoicePartyCard';
import { InvoiceItemRow } from '../../../invoice/InvoiceItemRow';
import { InvoiceTotals } from '../../../invoice/InvoiceTotals';
import { buildInvoiceText } from '../../../invoice/receiptText';

type Props = { onDone: () => void };

export function InvoiceStep({ onDone }: Props) {
  const { t } = useTheme();
  const result = useSaleDraft((s) => s.result);
  const offline = useSaleDraft((s) => s.offline);
  const lines = useSaleDraft((s) => s.lines);
  const customer = useSaleDraft((s) => s.customer);
  const payment = useSaleDraft((s) => s.payment);
  const saleDate = useSaleDraft((s) => s.saleDate);
  const reset = useSaleDraft((s) => s.reset);

  const invoice = useMemo(
    () => draftToInvoice({ lines, customer, payment, result, offline, saleDate }),
    [lines, customer, payment, result, offline, saleDate],
  );

  if (!result && !offline) {
    return (
      <View style={styles.root}>
        <Text style={{ color: t.ink2, textAlign: 'center', marginTop: 40, fontFamily: FONT.body }}>
          Something went wrong — no invoice to show.
        </Text>
      </View>
    );
  }

  async function onShare() {
    try {
      await Share.share({ message: buildInvoiceText(invoice) });
    } catch {
      // user dismissed; no-op
    }
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.iconCircle, { backgroundColor: result ? t.goodBg : t.warnBg }]}>
          <Text style={[styles.icon, { color: result ? t.good : t.warn, fontFamily: FONT.display }]}>
            {result ? '✓' : '↻'}
          </Text>
        </View>
        <Text style={[styles.headline, { color: t.ink, fontFamily: FONT.display }]}>
          {result ? 'Sale recorded' : 'Saved offline'}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]}>
          {result
            ? result.invoice_no
            : "Queued — syncs automatically when you're back online. The invoice number is assigned then."}
        </Text>

        <View style={{ height: 20 }} />
        <InvoicePartyCard party={invoice.party} />

        <View style={{ height: 16 }} />
        <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>ITEMS</Text>
        <View style={{ height: 8 }} />
        {invoice.lines.map((line) => (
          <InvoiceItemRow key={line.key} line={line} />
        ))}

        <View style={{ height: 10 }} />
        <InvoiceTotals invoice={invoice} />

        {!!invoice.notes && (
          <>
            <View style={{ height: 16 }} />
            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>NOTES</Text>
            <View style={[styles.notesBox, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
              <Text style={[styles.notes, { color: t.ink2, fontFamily: FONT.body }]}>
                {invoice.notes}
              </Text>
            </View>
          </>
        )}

        <View style={{ height: 20 }} />
        <Button label="Share receipt" onPress={onShare} />
        <View style={{ height: 10 }} />
        <Button label="New Sale" variant="ghost" onPress={() => reset()} />
        <View style={{ height: 10 }} />
        <Button label="Done" variant="ghost" onPress={onDone} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: 24, alignItems: 'stretch' },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  icon: { fontSize: 36, lineHeight: 40 },
  headline: { fontSize: 26, letterSpacing: -0.6, textAlign: 'center' },
  sub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  section: { fontSize: 10, letterSpacing: 1.4, marginTop: 4 },
  notesBox: { padding: 12, borderWidth: 1, borderRadius: 14, marginTop: 8 },
  notes: { fontSize: 12, lineHeight: 18 },
});
