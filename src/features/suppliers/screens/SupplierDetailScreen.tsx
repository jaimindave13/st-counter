import React, { useState } from 'react';
import {
  View, Text, FlatList, Pressable, TouchableOpacity, Linking, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Screen, GlassCard, Button } from '../../../design-system';
import { TruckIcon } from '../../../icons/MenuIcons';
import { waNumber } from '../../../lib/phone';
import { useIsShopOwner } from '../../auth/api/useIsShopOwner';
import { useSuppliers } from '../api/useSuppliers';
import { useSupplierLedger } from '../api/useSupplierLedger';
import { useSupplierPOs } from '../../purchase-orders/api/useSupplierPOs';
import { PORow } from '../../purchase-orders/components/PORow';
import { SupplierSheet } from '../components/SupplierSheet';
import { PaySupplierSheet } from '../components/PaySupplierSheet';
import { RecordBillSheet } from '../components/RecordBillSheet';
import { SupplierLedgerRow } from '../components/SupplierLedgerRow';
import type { SupplierBill } from '../types';

export default function SupplierDetailScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const supplierId: string = route.params?.supplierId;

  const suppliers = useSuppliers();
  const ledger = useSupplierLedger(supplierId);
  const pos = useSupplierPOs(supplierId);
  const isOwner = useIsShopOwner();

  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<SupplierBill | null>(null);

  const supplier = (suppliers.data ?? []).find((s) => s.supplier_id === supplierId) ?? null;

  if (!supplier) {
    return (
      <Screen edges={['top']}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
        </Pressable>
        <View style={styles.center}>
          <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14 }}>
            {suppliers.isLoading ? 'Loading…' : 'Supplier not found.'}
          </Text>
        </View>
      </Screen>
    );
  }

  const owe = supplier.balance > 0;
  const credit = supplier.balance < 0;
  const balLabel = owe ? 'WE OWE' : credit ? 'CREDIT BALANCE' : 'BALANCE';
  const balColor = owe ? t.bad : credit ? t.good : t.ink;

  const onCall = () => Linking.openURL(`tel:${supplier.phone}`);
  const onWhatsApp = () =>
    Linking.openURL(`https://wa.me/${waNumber(supplier.phone)}`);

  const openNewBill = () => {
    setEditingBill(null);
    setBillOpen(true);
  };
  const openEditBill = (bill: SupplierBill) => {
    setEditingBill(bill);
    setBillOpen(true);
  };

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
              suppliers.refetch();
            }}
            tintColor={t.ink2}
          />
        }
        ListHeaderComponent={
          <View>
            <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
              <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
            </Pressable>

            <GlassCard radius={RADIUS.hero} padding={20} style={{ marginBottom: 16 }}>
              <View style={styles.nameRow}>
                <View style={[styles.avatar, { backgroundColor: t.glassHigh, borderColor: t.glassBrd }]}>
                  <TruckIcon size={26} color={t.ink} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.name, { color: t.ink, fontFamily: FONT.display }]} numberOfLines={1}>
                    {supplier.name}
                  </Text>
                  {!!supplier.city && (
                    <Text style={[styles.city, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
                      {supplier.city}
                      {supplier.terms ? ` · ${supplier.terms}` : ''}
                    </Text>
                  )}
                  <Text style={[styles.phone, { color: t.ink2, fontFamily: FONT.mono }]}>
                    {supplier.phone}
                  </Text>
                </View>
                <Pressable onPress={() => setEditOpen(true)} hitSlop={8} style={styles.editBtn}>
                  <Text style={[styles.edit, { color: t.ink3, fontFamily: FONT.bold }]}>EDIT</Text>
                </Pressable>
              </View>

              <View style={styles.actionsRow}>
                <ActionBtn label="Call" onPress={onCall} t={t} />
                <ActionBtn label="WhatsApp" onPress={onWhatsApp} color={t.good} t={t} />
              </View>

              <View style={{ height: 18 }} />
              <Text style={[styles.balLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{balLabel}</Text>
              <Text style={[styles.balance, { color: balColor, fontFamily: FONT.mono }]}>
                {formatINR(Math.abs(supplier.balance))}
              </Text>

              <View style={[styles.statsDivider, { backgroundColor: t.glassBrd2 }]} />
              <View style={styles.statsRow}>
                <Stat label="TOTAL BILLED" value={formatINR(supplier.total_billed)} t={t} />
                <View style={[styles.vline, { backgroundColor: t.glassBrd2 }]} />
                <Stat label="PAID" value={formatINR(supplier.total_paid)} t={t} />
                <View style={[styles.vline, { backgroundColor: t.glassBrd2 }]} />
                <Stat label="BILLS" value={String(supplier.bill_count)} t={t} />
              </View>
            </GlassCard>

            <View style={styles.actions}>
              <View style={{ flex: 1 }}>
                <Button label="Record bill" variant="ghost" onPress={openNewBill} />
              </View>
              <View style={{ width: 10 }} />
              <View style={{ flex: 1 }}>
                <Button label="Pay supplier" onPress={() => setPayOpen(true)} />
              </View>
            </View>

            {(pos.data ?? []).length > 0 && (
              <>
                <View style={{ height: 22 }} />
                <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>RECENT POS</Text>
                <View style={{ height: 12 }} />
                {(pos.data ?? []).slice(0, 5).map((po) => (
                  <PORow
                    key={po.id}
                    po={{ ...po, supplier_name: supplier.name }}
                    onPress={() => navigation.navigate('PODetail', { poId: po.id })}
                  />
                ))}
              </>
            )}

            <View style={{ height: 22 }} />
            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>TRANSACTIONS</Text>
            <View style={{ height: 12 }} />
          </View>
        }
        renderItem={({ item }) => (
          <SupplierLedgerRow
            entry={item}
            onEditBill={isOwner.data ? openEditBill : undefined}
          />
        )}
        ListEmptyComponent={
          !ledger.isLoading ? (
            <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
              No transactions yet. Bills and payments will appear here.
            </Text>
          ) : null
        }
      />

      <SupplierSheet visible={editOpen} onClose={() => setEditOpen(false)} editing={supplier} />
      <PaySupplierSheet visible={payOpen} onClose={() => setPayOpen(false)} supplier={supplier} />
      <RecordBillSheet
        visible={billOpen}
        onClose={() => setBillOpen(false)}
        supplierId={supplier.supplier_id}
        supplierName={supplier.name}
        editing={editingBill}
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
      <Text style={[styles.actionTxt, { color: color ?? t.ink2, fontFamily: FONT.bold }]}>{label}</Text>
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
    width: 58, height: 58, borderRadius: 18, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: 22, letterSpacing: -0.6 },
  city: { fontSize: 13, marginTop: 3 },
  edit: { fontSize: 10, letterSpacing: 1 },
  editBtn: { alignSelf: 'flex-start' },
  phone: { fontSize: 13, marginTop: 5 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  actionBtn: {
    flex: 1, height: 38, borderRadius: 19, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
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
  section: { fontSize: 10, letterSpacing: 1.4 },
});
