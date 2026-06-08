import React, { useState } from 'react';
import {
  View, Text, FlatList, Pressable, Linking, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Screen, GlassCard } from '../../../design-system';
import { useCustomer } from '../api/useCustomer';
import { useCustomerPurchases } from '../api/useCustomerPurchases';
import { CustomerEditSheet } from '../components/CustomerEditSheet';
import { PurchaseRow } from '../components/PurchaseRow';

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CustomerDetailScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const customerId: string = route.params?.customerId;

  const customerQ = useCustomer(customerId);
  const purchases = useCustomerPurchases(customerId);
  const [editOpen, setEditOpen] = useState(false);

  const customer = customerQ.data ?? null;

  if (!customer) {
    return (
      <Screen edges={['top']}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
        </Pressable>
        <View style={styles.center}>
          <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14 }}>
            {customerQ.isLoading ? 'Loading…' : 'Customer not found.'}
          </Text>
        </View>
      </Screen>
    );
  }

  const avgPerVisit =
    customer.visits > 0 ? Math.round(customer.total_spent / customer.visits) : 0;

  return (
    <Screen edges={['top']}>
      <FlatList
        data={purchases.data ?? []}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
        refreshControl={
          <RefreshControl
            refreshing={purchases.isRefetching}
            onRefresh={() => {
              purchases.refetch();
              customerQ.refetch();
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
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={[styles.name, { color: t.ink, fontFamily: FONT.display }]}
                    numberOfLines={1}
                  >
                    {customer.name}
                  </Text>
                  <Pressable
                    onPress={() => Linking.openURL(`tel:${customer.phone}`)}
                    hitSlop={6}
                  >
                    <Text style={[styles.phone, { color: t.ink2, fontFamily: FONT.mono }]}>
                      {customer.phone}
                    </Text>
                  </Pressable>
                </View>
                <Pressable onPress={() => setEditOpen(true)} hitSlop={8}>
                  <Text style={[styles.edit, { color: t.ink3, fontFamily: FONT.bold }]}>
                    EDIT
                  </Text>
                </Pressable>
              </View>

              {(!!customer.vehicle || !!customer.vehicle_number) && (
                <Text style={[styles.vehicle, { color: t.ink3, fontFamily: FONT.body }]}>
                  {[customer.vehicle, customer.vehicle_number]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              )}

              <View style={{ height: 18 }} />
              <View style={styles.stats}>
                <StatCell label="TOTAL SPENT" value={formatINR(customer.total_spent)} />
                <View style={[styles.divider, { backgroundColor: t.glassBrd2 }]} />
                <StatCell label="VISITS" value={String(customer.visits)} />
                <View style={[styles.divider, { backgroundColor: t.glassBrd2 }]} />
                <StatCell
                  label="AVG / VISIT"
                  value={customer.visits > 0 ? formatINR(avgPerVisit) : '—'}
                />
              </View>

              {!!customer.last_visit && (
                <Text style={[styles.lastVisit, { color: t.ink3, fontFamily: FONT.bold }]}>
                  LAST VISIT · {fmtDate(customer.last_visit).toUpperCase()}
                </Text>
              )}

              {!!customer.notes && (
                <View style={[styles.notesBox, { borderColor: t.glassBrd2 }]}>
                  <Text style={[styles.notes, { color: t.ink2, fontFamily: FONT.body }]}>
                    {customer.notes}
                  </Text>
                </View>
              )}
            </GlassCard>

            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>
              PURCHASE HISTORY
            </Text>
            <View style={{ height: 12 }} />
          </View>
        }
        renderItem={({ item }) => (
          <PurchaseRow
            purchase={item}
            onPress={() => navigation.navigate('SaleDetail', { saleId: item.id })}
          />
        )}
        ListEmptyComponent={
          !purchases.isLoading ? (
            <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
              No purchases yet.
            </Text>
          ) : null
        }
      />

      <CustomerEditSheet
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        customer={customer}
      />
    </Screen>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  const { t } = useTheme();
  return (
    <View style={styles.statCell}>
      <Text style={[styles.statValue, { color: t.ink, fontFamily: FONT.mono }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backRow: { paddingVertical: 4, marginBottom: 8 },
  backTxt: { fontSize: 15 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  name: { fontSize: 24, letterSpacing: -0.6 },
  phone: { fontSize: 13, marginTop: 4 },
  edit: { fontSize: 10, letterSpacing: 1 },
  vehicle: { fontSize: 12, marginTop: 8 },
  stats: { flexDirection: 'row', alignItems: 'center' },
  statCell: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 16, letterSpacing: -0.3 },
  statLabel: { fontSize: 8, letterSpacing: 1, marginTop: 4 },
  divider: { width: 1, height: 28 },
  lastVisit: { fontSize: 9, letterSpacing: 1.2, marginTop: 16, textAlign: 'center' },
  notesBox: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderRadius: RADIUS.item,
  },
  notes: { fontSize: 12, lineHeight: 18 },
  section: { fontSize: 10, letterSpacing: 1.4, marginTop: 4 },
});
