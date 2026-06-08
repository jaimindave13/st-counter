import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, Linking, Share, Alert, Platform,
  ActivityIndicator, StyleSheet,
} from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { Screen, Button } from '../../../design-system';
import { useSaleDetail } from '../api/useSaleDetail';
import { useUpdateSaleDate } from '../api/useUpdateSaleDate';
import { useIsShopOwner } from '../../auth/api/useIsShopOwner';
import { VoidSaleSheet } from '../components/VoidSaleSheet';
import { saleDetailToInvoice } from '../lib/toInvoice';
import { saleToNewSalePrefill, saleToCreditPrefill } from '../lib/editPrefill';
import { InvoicePartyCard } from '../../invoice/InvoicePartyCard';
import { InvoiceItemRow } from '../../invoice/InvoiceItemRow';
import { InvoiceTotals } from '../../invoice/InvoiceTotals';
import { buildInvoiceText } from '../../invoice/receiptText';
import { waNumber } from '../../../lib/phone';

function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// 'YYYY-MM-DD' → local-midnight Date (no UTC drift) for the date picker.
function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
function toISO(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export default function SaleDetailScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const saleId: string = route.params?.saleId;
  const detail = useSaleDetail(saleId);
  const isOwner = useIsShopOwner();
  const updateDate = useUpdateSaleDate();
  const [voidOpen, setVoidOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [datePicking, setDatePicking] = useState(false);

  if (detail.isLoading || !detail.data) {
    return (
      <Screen edges={['top']}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
        </Pressable>
        <View style={styles.center}>
          {detail.isLoading ? (
            <ActivityIndicator color={t.ink3} />
          ) : (
            <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14 }}>
              Sale not found.
            </Text>
          )}
        </View>
      </Screen>
    );
  }

  const sale = detail.data;
  const invoice = saleDetailToInvoice(sale);
  const voided = sale.voided;
  const credit = sale.status === 'credit';
  const statusColor = voided ? t.ink3 : credit ? t.bad : t.good;
  const statusBg = voided ? t.glassBrd2 : credit ? t.badBg : t.goodBg;
  const statusLabel = voided ? 'VOIDED' : credit ? 'CREDIT' : 'PAID';

  async function onShare() {
    try {
      await Share.share({ message: buildInvoiceText(invoice) });
    } catch {
      // user dismissed
    }
  }

  function onWhatsApp() {
    if (!sale.party.phone) return;
    const url = `https://wa.me/${waNumber(sale.party.phone)}?text=${encodeURIComponent(
      buildInvoiceText(invoice),
    )}`;
    Linking.openURL(url);
  }

  function onDatePicked(_e: DateTimePickerEvent, picked?: Date) {
    setDatePicking(false); // closes the Android dialog
    if (!picked) return;
    const iso = toISO(picked);
    if (iso === sale.sale_date) return;
    Alert.alert(
      'Change sale date?',
      `${sale.invoice_no} will move to ${fmtDate(iso)}. Warranty dates for this sale shift to match.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change date',
          onPress: async () => {
            try {
              await updateDate.mutateAsync({ saleId: sale.id, date: iso });
            } catch (e) {
              Alert.alert('Could not update', e instanceof Error ? e.message : 'Please try again.');
            }
          },
        },
      ],
    );
  }

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.invoice, { color: t.ink, fontFamily: FONT.mono }]}>
            {sale.invoice_no}
          </Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.mono }]}>
            {fmtDate(sale.sale_date).toUpperCase()} · {fmtTime(sale.created_at)}
          </Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: statusBg, borderColor: statusColor }]}>
          <Text style={[styles.statusTxt, { color: statusColor, fontFamily: FONT.bold }]}>
            {statusLabel}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <InvoicePartyCard party={invoice.party} style={{ marginTop: 4 }} />

        <View style={{ height: 16 }} />
        <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>ITEMS</Text>
        <View style={{ height: 8 }} />
        {invoice.lines.map((line) => (
          <InvoiceItemRow key={line.key} line={line} />
        ))}

        <View style={{ height: 10 }} />
        <InvoiceTotals invoice={invoice} />

        {!!sale.notes && (
          <>
            <View style={{ height: 16 }} />
            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>NOTES</Text>
            <View style={[styles.notesBox, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
              <Text style={[styles.notes, { color: t.ink2, fontFamily: FONT.body }]}>
                {sale.notes}
              </Text>
            </View>
          </>
        )}

        <View style={{ height: 20 }} />
        <Button label="Share receipt" onPress={onShare} />
        {!!sale.party.phone && (
          <>
            <View style={{ height: 10 }} />
            <Button label="Send on WhatsApp" variant="ghost" onPress={onWhatsApp} />
          </>
        )}
        <View style={{ height: 10 }} />
        <Button label="Back to Sales" variant="ghost" onPress={() => navigation.goBack()} />

        {isOwner.data && !voided && (
          <>
            <View style={{ height: 22 }} />
            <Button label="Edit sale" variant="ghost" onPress={() => setEditOpen(true)} />
            <View style={{ height: 10 }} />
            <Button
              label="Edit sale date"
              variant="ghost"
              onPress={() => setDatePicking(true)}
              loading={updateDate.isPending}
              disabled={updateDate.isPending}
            />
            <View style={{ height: 10 }} />
            <Button label="Void sale" variant="danger" onPress={() => setVoidOpen(true)} />
          </>
        )}
      </ScrollView>

      {datePicking && (
        <DateTimePicker
          value={parseISO(sale.sale_date)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={new Date()}
          onChange={onDatePicked}
        />
      )}

      <VoidSaleSheet
        visible={voidOpen}
        onClose={() => setVoidOpen(false)}
        saleId={sale.id}
        invoiceNo={sale.invoice_no}
        onVoided={() => navigation.goBack()}
      />

      <VoidSaleSheet
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        saleId={sale.id}
        invoiceNo={sale.invoice_no}
        mode="edit"
        onVoided={() => {
          // Voided — now open an editable copy in the matching flow, prefilled.
          if (sale.party.kind === 'mechanic') {
            navigation.replace('MechanicCreditSale', saleToCreditPrefill(sale));
          } else {
            navigation.replace('NewSale', { prefill: saleToNewSalePrefill(sale) });
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
  },
  back: { width: 28 },
  backTxt: { fontSize: 30, marginTop: -4 },
  backRow: { paddingHorizontal: 20, paddingVertical: 12 },
  invoice: { fontSize: 16, letterSpacing: -0.2 },
  sub: { fontSize: 10, letterSpacing: 1, marginTop: 3 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    borderWidth: 1,
  },
  statusTxt: { fontSize: 10, letterSpacing: 0.8 },
  body: { padding: 20, paddingTop: 4, paddingBottom: 60 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  section: { fontSize: 10, letterSpacing: 1.4, marginTop: 4 },
  notesBox: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 14,
    marginTop: 8,
  },
  notes: { fontSize: 12, lineHeight: 18 },
});
