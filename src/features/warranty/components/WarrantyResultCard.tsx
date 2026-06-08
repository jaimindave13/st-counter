import React from 'react';
import { View, Text, Pressable, Linking, Share, Alert, StyleSheet } from 'react-native';
import { GlassCard } from '../../../design-system/components/GlassCard';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import { REASON_LABEL, buildWarrantyText, fmtDate, waNumber } from '../lib/warrantyHelpers';
import { useVoidReplacement } from '../api/useVoidReplacement';
import type { WarrantyView } from '../types';
import type { ReplacementTarget } from './LogReplacementSheet';

type Props = {
  view: WarrantyView;
  onLogReplacement?: (target: ReplacementTarget) => void;
};

function StatusPill({ label, fg, bg }: { label: string; fg: string; bg: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.pillText, { color: fg, fontFamily: FONT.bold }]}>{label}</Text>
    </View>
  );
}

function Row({ label, value, onPressValue }: { label: string; value: string; onPressValue?: () => void }) {
  const { t } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      {onPressValue ? (
        <Pressable onPress={onPressValue} hitSlop={6}>
          <Text style={[styles.rowValue, styles.link, { color: t.ink, fontFamily: FONT.semi }]}>
            {value}
          </Text>
        </Pressable>
      ) : (
        <Text style={[styles.rowValue, { color: t.ink, fontFamily: FONT.semi }]}>{value}</Text>
      )}
    </View>
  );
}

function Divider() {
  const { t } = useTheme();
  return <View style={[styles.divider, { backgroundColor: t.glassBrd }]} />;
}

function ActionBtn({ label, onPress, color }: { label: string; onPress: () => void; color: string }) {
  const { t } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        { borderColor: t.glassBrd, backgroundColor: t.glass, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Text style={[styles.actionTxt, { color, fontFamily: FONT.bold }]}>{label}</Text>
    </Pressable>
  );
}

export function WarrantyResultCard({ view, onLogReplacement }: Props) {
  const { t } = useTheme();
  const voidMut = useVoidReplacement();

  function confirmVoid(claimId: string) {
    Alert.alert(
      'Undo replacement?',
      'This reverses the stock (+1), restores the previous battery as current, and removes this replacement. Owner only.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Undo',
          style: 'destructive',
          onPress: () => {
            voidMut.mutate(claimId, {
              onError: (e) =>
                Alert.alert('Could not undo', e instanceof Error ? e.message : String(e)),
            });
          },
        },
      ],
    );
  }

  if (view.kind === 'not_found') {
    return (
      <GlassCard padding={18}>
        <StatusPill label="NOT FOUND" fg={t.ink2} bg={t.glass} />
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.bold }]}>
          Serial {view.serial}
        </Text>
        <Text style={[styles.sub, { color: t.ink2, fontFamily: FONT.body }]}>
          Not sold by Shubham Tradelink. Double-check the serial number.
        </Text>
      </GlassCard>
    );
  }

  if (view.kind === 'in_stock') {
    return (
      <GlassCard padding={18}>
        <StatusPill label="IN STOCK" fg={t.good} bg={t.goodBg} />
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.bold }]}>
          {view.product.brand} {view.product.model}
        </Text>
        <Text style={[styles.sub, { color: t.ink2, fontFamily: FONT.body }]}>
          {view.product.ah} Ah{view.product.vehicle_type ? ` · ${view.product.vehicle_type}` : ''}
        </Text>
        <Divider />
        <Text style={[styles.note, { color: t.ink2, fontFamily: FONT.body }]}>
          This battery is in stock and hasn't been sold yet.
        </Text>
        <Row label="SERIAL" value={view.serial} />
      </GlassCard>
    );
  }

  const { product, warranty, daysRemaining, claims, currentSerial } = view;
  const customer = warranty.customers;
  const sale = warranty.sales;
  const replaced = claims.length > 0;

  const { label, fg, bg, headNote } = (() => {
    switch (view.kind) {
      case 'active':
        return {
          label: 'ACTIVE', fg: t.good, bg: t.goodBg,
          headNote: `${daysRemaining} day${daysRemaining === 1 ? '' : 's'} remaining`,
        };
      case 'expired':
        return {
          label: 'EXPIRED', fg: t.bad, bg: t.badBg,
          headNote: daysRemaining < 0
            ? `Expired ${Math.abs(daysRemaining)} day${Math.abs(daysRemaining) === 1 ? '' : 's'} ago`
            : 'Expired',
        };
      case 'claimed':
        return { label: 'CLOSED', fg: t.warn, bg: t.warnBg, headNote: 'Warranty closed' };
      case 'voided':
        return { label: 'VOIDED', fg: t.ink2, bg: t.glass, headNote: 'Sale was voided' };
    }
  })();

  function shareText() {
    Share.share({ message: buildWarrantyText(view as any) }).catch(() => {});
  }
  function whatsapp() {
    if (!customer?.phone) return;
    const url = `https://wa.me/${waNumber(customer.phone)}?text=${encodeURIComponent(buildWarrantyText(view as any))}`;
    Linking.openURL(url).catch(() => {});
  }

  return (
    <GlassCard padding={18}>
      <View style={styles.headRow}>
        <StatusPill label={label} fg={fg} bg={bg} />
        <Text style={[styles.headNote, { color: fg, fontFamily: FONT.bold }]}>{headNote}</Text>
      </View>

      <Text style={[styles.title, { color: t.ink, fontFamily: FONT.bold }]}>
        {product.brand} {product.model}
      </Text>
      <Text style={[styles.sub, { color: t.ink2, fontFamily: FONT.body }]}>
        {product.ah} Ah{product.vehicle_type ? ` · ${product.vehicle_type}` : ''}
      </Text>

      <Row label={replaced ? 'CURRENT SERIAL' : 'SERIAL'} value={currentSerial} />
      {replaced && (
        <Text style={[styles.replacedTag, { color: t.warn, fontFamily: FONT.semi }]}>
          Replaced {claims.length}× under warranty
        </Text>
      )}

      {customer && (
        <>
          <Divider />
          <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>CUSTOMER</Text>
          <Text style={[styles.bigName, { color: t.ink, fontFamily: FONT.bold }]}>{customer.name}</Text>
          <Row label="PHONE" value={customer.phone} onPressValue={() => Linking.openURL(`tel:${customer.phone}`)} />
          {(customer.vehicle || customer.vehicle_number) && (
            <Row label="VEHICLE" value={[customer.vehicle, customer.vehicle_number].filter(Boolean).join(' · ')} />
          )}
        </>
      )}

      <Divider />
      <Row label="SOLD" value={fmtDate(warranty.sold_on)} />
      <Row label="EXPIRES" value={fmtDate(warranty.expires_on)} />
      <Row label="TERM" value={`${warranty.warranty_months} months`} />
      {sale && <Row label="INVOICE" value={sale.invoice_no} />}

      {/* Replacement history */}
      {replaced && (
        <>
          <Divider />
          <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>
            REPLACEMENT HISTORY
          </Text>
          {claims.map((c, i) => {
            const isLatest = i === claims.length - 1;
            return (
              <View key={c.id} style={styles.claimRow}>
                <View style={[styles.claimDot, { backgroundColor: t.warn }]} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.ink, fontFamily: FONT.semi, fontSize: 13 }}>
                    {fmtDate(c.claimedOn)} · {REASON_LABEL[c.reason]}
                  </Text>
                  <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 11, marginTop: 1 }}>
                    {c.failedSerial ?? '—'} → {c.replacementSerial ?? '—'}
                  </Text>
                  {c.reasonNote ? (
                    <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 11, marginTop: 1 }}>
                      “{c.reasonNote}”
                    </Text>
                  ) : null}
                  {isLatest && (
                    <Pressable onPress={() => confirmVoid(c.id)} hitSlop={6} disabled={voidMut.isPending}>
                      <Text style={{ color: t.bad, fontFamily: FONT.bold, fontSize: 11, marginTop: 4 }}>
                        {voidMut.isPending ? 'Undoing…' : 'Undo this replacement'}
                      </Text>
                    </Pressable>
                  )}
                </View>
                <Text style={{ color: t.ink3, fontFamily: FONT.bold, fontSize: 10 }}>#{i + 1}</Text>
              </View>
            );
          })}
        </>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        {customer?.phone && (
          <>
            <ActionBtn label="Call" color={t.ink} onPress={() => Linking.openURL(`tel:${customer.phone}`)} />
            <ActionBtn label="WhatsApp" color={t.good} onPress={whatsapp} />
          </>
        )}
        <ActionBtn label="Share" color={t.ink} onPress={shareText} />
      </View>

      {view.kind === 'active' && onLogReplacement && (
        <Pressable
          onPress={() =>
            onLogReplacement({
              warrantyId: warranty.id,
              productLabel: `${product.brand} ${product.model}`,
              currentSerial,
            })
          }
          style={({ pressed }) => [styles.logBtn, { backgroundColor: t.btnBg, opacity: pressed ? 0.7 : 1 }]}
        >
          <Text style={{ color: t.btnFg, fontFamily: FONT.bold, fontSize: 14 }}>
            Log replacement
          </Text>
        </Pressable>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  headNote: { fontSize: 12, letterSpacing: 0.3 },
  pill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100, alignSelf: 'flex-start', marginBottom: 12 },
  pillText: { fontSize: 10, letterSpacing: 0.8 },
  title: { fontSize: 18, letterSpacing: -0.3, marginBottom: 2 },
  sub: { fontSize: 13, marginBottom: 6 },
  bigName: { fontSize: 16, marginBottom: 6, marginTop: 2 },
  divider: { height: 1, marginVertical: 12, opacity: 0.7 },
  section: { fontSize: 10, letterSpacing: 1, marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  rowLabel: { fontSize: 10, letterSpacing: 1 },
  rowValue: { fontSize: 14 },
  link: { textDecorationLine: 'underline' },
  note: { fontSize: 13, marginBottom: 8 },
  replacedTag: { fontSize: 11, marginTop: 2 },
  claimRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 },
  claimDot: { width: 7, height: 7, borderRadius: 100, marginTop: 5 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  actionBtn: {
    flex: 1, height: 40, borderRadius: 12, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  actionTxt: { fontSize: 13 },
  logBtn: { height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
});
