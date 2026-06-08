import React, { useState } from 'react';
import {
  View, Text, FlatList, Pressable, TouchableOpacity, Linking, Share, Alert, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Screen, GlassCard, Button } from '../../../design-system';
import { initials } from '../../../lib/initials';
import { waNumber } from '../../../lib/phone';
import { useIsShopOwner } from '../../auth/api/useIsShopOwner';
import { useMechanics } from '../api/useMechanics';
import { useMechanicLedger } from '../api/useMechanicLedger';
import { useDeleteMechanicAdjustment } from '../api/useMechanicAdjustments';
import { useVoidPayment } from '../api/useVoidPayment';
import { MechanicSheet } from '../components/MechanicSheet';
import { CollectPaymentSheet } from '../components/CollectPaymentSheet';
import { AdjustBalanceSheet } from '../components/AdjustBalanceSheet';
import { LedgerRow } from '../components/LedgerRow';
import { buildMechanicStatement } from '../lib/statement';
import type { LedgerEntry } from '../types';

export default function MechanicDetailScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const mechanicId: string = route.params?.mechanicId;

  const mechanics = useMechanics();
  const ledger = useMechanicLedger(mechanicId);
  const isOwner = useIsShopOwner();
  const deleteAdj = useDeleteMechanicAdjustment();
  const voidPayment = useVoidPayment();
  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  function confirmDeleteAdjustment(entry: LedgerEntry) {
    Alert.alert(
      `Delete ${entry.adjustmentLabel ?? 'adjustment'}?`,
      'This balance adjustment will be removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAdj.mutateAsync(entry.id);
            } catch (e) {
              Alert.alert('Could not delete', e instanceof Error ? e.message : 'Please try again.');
            }
          },
        },
      ],
    );
  }

  function confirmVoidPayment(entry: LedgerEntry) {
    Alert.alert(
      'Void this payment?',
      `${formatINR(Math.abs(entry.amount))}${entry.ref ? ` · ${entry.ref}` : ''} will be removed and the mechanic's balance corrected. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Void payment',
          style: 'destructive',
          onPress: async () => {
            try {
              await voidPayment.mutateAsync(entry.id);
            } catch (e) {
              Alert.alert('Could not void', e instanceof Error ? e.message : 'Please try again.');
            }
          },
        },
      ],
    );
  }

  const mechanic =
    (mechanics.data ?? []).find((m) => m.mechanic_id === mechanicId) ?? null;

  if (!mechanic) {
    return (
      <Screen edges={['top']}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
        </Pressable>
        <View style={styles.center}>
          <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14 }}>
            {mechanics.isLoading ? 'Loading…' : 'Mechanic not found.'}
          </Text>
        </View>
      </Screen>
    );
  }

  const owes = mechanic.balance > 0;

  const reminderText = owes
    ? `Namaste ${mechanic.name}, a reminder from Shubham Tradelink — ${formatINR(mechanic.balance)} is pending on your account. Kindly clear it when convenient. Dhanyavaad.`
    : `Namaste ${mechanic.name}, your account at Shubham Tradelink is fully settled. Thank you!`;
  const onCall = () => Linking.openURL(`tel:${mechanic.phone}`);
  const onWhatsApp = () =>
    Linking.openURL(`https://wa.me/${waNumber(mechanic.phone)}?text=${encodeURIComponent(reminderText)}`);
  const onStatement = () =>
    Share.share({ message: buildMechanicStatement(mechanic, ledger.data ?? []) });

  return (
    <Screen edges={['top']}>
      <FlatList
        data={ledger.data ?? []}
        keyExtractor={(e) => `${e.kind}-${e.id}`}
        contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
        refreshControl={
          <RefreshControl
            refreshing={ledger.isRefetching}
            onRefresh={() => {
              ledger.refetch();
              mechanics.refetch();
            }}
            tintColor={t.ink2}
          />
        }
        ListHeaderComponent={
          <View>
            <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
              <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>
                ‹ Back
              </Text>
            </Pressable>

            <GlassCard radius={RADIUS.hero} padding={20} style={{ marginBottom: 16 }}>
              <View style={styles.nameRow}>
                <View style={[styles.avatar, { backgroundColor: t.glassHigh, borderColor: t.glassBrd }]}>
                  <Text style={[styles.avatarTxt, { color: t.ink, fontFamily: FONT.display }]}>
                    {initials(mechanic.name)}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={[styles.name, { color: t.ink, fontFamily: FONT.display }]}
                    numberOfLines={1}
                  >
                    {mechanic.name}
                  </Text>
                  {!!mechanic.shop_name && (
                    <Text
                      style={[styles.shop, { color: t.ink3, fontFamily: FONT.body }]}
                      numberOfLines={1}
                    >
                      {mechanic.shop_name}
                    </Text>
                  )}
                  <Text style={[styles.phone, { color: t.ink2, fontFamily: FONT.mono }]}>
                    {mechanic.phone}
                  </Text>
                </View>
                <Pressable onPress={() => setEditOpen(true)} hitSlop={8} style={styles.editBtn}>
                  <Text style={[styles.edit, { color: t.ink3, fontFamily: FONT.bold }]}>EDIT</Text>
                </Pressable>
              </View>

              <View style={styles.actionsRow}>
                <ActionBtn label="Call" onPress={onCall} t={t} />
                <ActionBtn label="WhatsApp" onPress={onWhatsApp} color={t.good} t={t} />
                <ActionBtn label="Statement" onPress={onStatement} t={t} />
              </View>

              <View style={{ height: 18 }} />
              <Text style={[styles.balLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
                {owes ? 'OUTSTANDING BALANCE' : 'BALANCE'}
              </Text>
              <Text
                style={[styles.balance, { color: owes ? t.bad : t.ink, fontFamily: FONT.mono }]}
              >
                {formatINR(mechanic.balance)}
              </Text>

              <View style={[styles.statsDivider, { backgroundColor: t.glassBrd2 }]} />
              <View style={styles.statsRow}>
                <Stat label="TOTAL CREDIT" value={formatINR(mechanic.total_credit)} t={t} />
                <View style={[styles.vline, { backgroundColor: t.glassBrd2 }]} />
                <Stat label="PAID" value={formatINR(mechanic.total_paid)} t={t} />
                <View style={[styles.vline, { backgroundColor: t.glassBrd2 }]} />
                <Stat label="ORDERS" value={String(mechanic.sale_count)} t={t} />
              </View>
            </GlassCard>

            <View style={styles.actions}>
              <View style={{ flex: 1 }}>
                <Button
                  label="Credit sale"
                  variant="ghost"
                  onPress={() =>
                    navigation.navigate('MechanicCreditSale', {
                      mechanicId: mechanic.mechanic_id,
                      mechanicName: mechanic.name,
                    })
                  }
                />
              </View>
              <View style={{ width: 10 }} />
              <View style={{ flex: 1 }}>
                <Button label="Collect Payment" onPress={() => setPayOpen(true)} />
              </View>
            </View>

            {isOwner.data && (
              <Pressable onPress={() => setAdjustOpen(true)} style={styles.adjustBtn}>
                <Text style={[styles.adjustTxt, { color: t.ink3, fontFamily: FONT.bold }]}>
                  Adjust balance
                </Text>
              </Pressable>
            )}

            <View style={{ height: 22 }} />
            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>
              TRANSACTIONS
            </Text>
            <View style={{ height: 12 }} />
          </View>
        }
        renderItem={({ item }) => (
          <LedgerRow
            entry={item}
            onPress={
              item.kind === 'credit_sale'
                ? () => navigation.navigate('SaleDetail', { saleId: item.id })
                : item.kind === 'adjustment' && isOwner.data
                  ? () => confirmDeleteAdjustment(item)
                  : item.kind === 'payment' && isOwner.data
                    ? () => confirmVoidPayment(item)
                    : undefined
            }
          />
        )}
        ListEmptyComponent={
          !ledger.isLoading ? (
            <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
              No transactions yet. Credit sales and payments will appear here.
            </Text>
          ) : null
        }
      />

      <MechanicSheet visible={editOpen} onClose={() => setEditOpen(false)} editing={mechanic} />
      <CollectPaymentSheet
        visible={payOpen}
        onClose={() => setPayOpen(false)}
        mechanic={mechanic}
      />
      <AdjustBalanceSheet
        visible={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        mechanic={mechanic}
      />
    </Screen>
  );
}

type Theme = ReturnType<typeof useTheme>['t'];

function ActionBtn({
  label, onPress, color, t,
}: { label: string; onPress: () => void; color?: string; t: Theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.actionBtn, { borderColor: color ?? t.glassBrd }]}
    >
      <Text style={[styles.actionTxt, { color: color ?? t.ink2, fontFamily: FONT.bold }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function Stat({ label, value, t }: { label: string; value: string; t: Theme }) {
  return (
    <View style={styles.statCell}>
      <Text style={[styles.statVal, { color: t.ink, fontFamily: FONT.mono }]}>{value}</Text>
      <Text style={[styles.statLab, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backRow: { paddingVertical: 4, marginBottom: 8 },
  backTxt: { fontSize: 15 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 58, height: 58, borderRadius: 29, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarTxt: { fontSize: 20, lineHeight: 20, includeFontPadding: false, textAlignVertical: 'center' },
  name: { fontSize: 22, letterSpacing: -0.6 },
  shop: { fontSize: 13, marginTop: 3 },
  edit: { fontSize: 10, letterSpacing: 1 },
  editBtn: { alignSelf: 'flex-start' },
  phone: { fontSize: 13, marginTop: 5 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  actionBtn: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTxt: { fontSize: 13, letterSpacing: 0.3 },
  balLabel: { fontSize: 9, letterSpacing: 1.2, marginBottom: 4 },
  balance: { fontSize: 32, letterSpacing: -1 },
  statsDivider: { height: 1, marginTop: 18, marginBottom: 14 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statCell: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 14, letterSpacing: -0.3 },
  statLab: { fontSize: 8, letterSpacing: 1, marginTop: 4 },
  vline: { width: 1, height: 26 },
  actions: { flexDirection: 'row' },
  adjustBtn: { alignSelf: 'center', paddingVertical: 12, marginTop: 10 },
  adjustTxt: { fontSize: 13, letterSpacing: 0.3 },
  section: { fontSize: 10, letterSpacing: 1.4 },
});
