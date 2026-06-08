import React from 'react';
import {
  View, Text, FlatList, Pressable, Alert, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Screen, GlassCard, Button } from '../../../design-system';
import { haptic } from '../../../lib/haptics';
import { usePurchaseOrder } from '../api/usePurchaseOrder';
import { useReceivePO, useSetPOStatus, useCancelPO } from '../api/usePOActions';
import { POStatusBadge } from '../components/POStatusBadge';
import { POStatusTimeline } from '../components/POStatusTimeline';
import { POItemRow } from '../components/POItemRow';
import type { POItem } from '../types';

function fmtDate(d: string | null): string {
  if (!d) return '—';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function PODetailScreen({ route, navigation }: any) {
  const { t } = useTheme();
  const poId: string = route.params?.poId;

  const po = usePurchaseOrder(poId);
  const receive = useReceivePO();
  const setStatus = useSetPOStatus();
  const cancel = useCancelPO();

  const data = po.data ?? null;
  const busy = receive.isPending || setStatus.isPending || cancel.isPending;

  function confirmReceive() {
    if (!data) return;
    Alert.alert(
      `Receive ${data.po_no}?`,
      `Adds ${data.items.length} ${data.items.length === 1 ? 'line' : 'lines'} to stock and creates a ${formatINR(data.total)} bill for ${data.supplier_name}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Receive',
          onPress: async () => {
            try {
              await receive.mutateAsync(data.id);
              haptic.success();
            } catch (e) {
              haptic.error();
              Alert.alert('Could not receive', e instanceof Error ? e.message : 'Please try again.');
            }
          },
        },
      ],
    );
  }

  function confirmCancel() {
    if (!data) return;
    Alert.alert(`Cancel ${data.po_no}?`, 'The order will be marked cancelled. This cannot be undone.', [
      { text: 'Keep order', style: 'cancel' },
      {
        text: 'Cancel PO',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancel.mutateAsync(data.id);
            haptic.success();
          } catch (e) {
            haptic.error();
            Alert.alert('Could not cancel', e instanceof Error ? e.message : 'Please try again.');
          }
        },
      },
    ]);
  }

  async function markInTransit() {
    if (!data) return;
    try {
      await setStatus.mutateAsync({ poId: data.id, status: 'in_transit' });
      haptic.tap();
    } catch (e) {
      Alert.alert('Could not update', e instanceof Error ? e.message : 'Please try again.');
    }
  }

  if (!data) {
    return (
      <Screen edges={['top']}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
        </Pressable>
        <View style={styles.center}>
          <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14 }}>
            {po.isLoading ? 'Loading…' : 'Purchase order not found.'}
          </Text>
        </View>
      </Screen>
    );
  }

  const cancelled = data.status === 'cancelled';
  const received = data.status === 'received';

  return (
    <Screen edges={['top']}>
      <FlatList
        data={data.items}
        keyExtractor={(it: POItem) => it.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
        refreshControl={
          <RefreshControl refreshing={po.isRefetching} onRefresh={() => po.refetch()} tintColor={t.ink2} />
        }
        ListHeaderComponent={
          <View>
            <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backRow}>
              <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹ Back</Text>
            </Pressable>

            <GlassCard radius={RADIUS.hero} padding={20} style={{ marginBottom: 16 }}>
              <View style={styles.titleRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.poNo, { color: t.ink, fontFamily: FONT.mono }]}>{data.po_no}</Text>
                  <Text style={[styles.supplier, { color: t.ink2, fontFamily: FONT.semi }]} numberOfLines={1}>
                    {data.supplier_name}
                  </Text>
                </View>
                <POStatusBadge status={data.status} />
              </View>

              {!cancelled ? (
                <View style={{ marginTop: 20 }}>
                  <POStatusTimeline status={data.status} />
                </View>
              ) : (
                <View style={[styles.cancelBanner, { backgroundColor: t.badBg }]}>
                  <Text style={[styles.cancelTxt, { color: t.bad, fontFamily: FONT.semi }]}>
                    This purchase order was cancelled.
                  </Text>
                </View>
              )}
            </GlassCard>

            <GlassCard radius={RADIUS.hero} padding={18} style={{ marginBottom: 16 }}>
              <View style={styles.infoGrid}>
                <Info label="PLACED ON" value={fmtDate(data.order_date)} t={t} />
                <Info
                  label={received ? 'RECEIVED ON' : 'EXPECTED'}
                  value={fmtDate(received ? data.received_at : data.expected_date)}
                  t={t}
                />
              </View>
              <View style={[styles.infoDivider, { backgroundColor: t.glassBrd2 }]} />
              <View style={styles.infoGrid}>
                <Info label="TOTAL ITEMS" value={String(data.items.length)} t={t} />
                <Info label="TOTAL COST" value={formatINR(data.total)} t={t} mono />
              </View>
            </GlassCard>

            {!!data.notes && (
              <Text style={[styles.notes, { color: t.ink3, fontFamily: FONT.body }]}>{data.notes}</Text>
            )}

            <Text style={[styles.section, { color: t.ink3, fontFamily: FONT.bold }]}>LINE ITEMS</Text>
            <View style={{ height: 12 }} />
          </View>
        }
        renderItem={({ item }) => <POItemRow item={item} />}
        ListFooterComponent={
          <View>
            {received && (
              <Text style={[styles.receivedNote, { color: t.good, fontFamily: FONT.semi }]}>
                ✓ Stock added · {formatINR(data.total)} billed to {data.supplier_name}
              </Text>
            )}

            {!received && !cancelled && (
              <View style={{ marginTop: 18, gap: 10 }}>
                {data.status === 'pending' && (
                  <Button label="Mark as in transit" variant="ghost" onPress={markInTransit} disabled={busy} />
                )}
                <Button
                  label={`Receive · ${formatINR(data.total)}`}
                  onPress={confirmReceive}
                  disabled={busy}
                  loading={receive.isPending}
                />
                <Pressable onPress={confirmCancel} disabled={busy} style={styles.cancelBtn}>
                  <Text style={[styles.cancelLink, { color: t.bad, fontFamily: FONT.bold }]}>
                    Cancel this PO
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        }
      />
    </Screen>
  );
}

type Theme = ReturnType<typeof useTheme>['t'];

function Info({ label, value, t, mono }: { label: string; value: string; t: Theme; mono?: boolean }) {
  return (
    <View style={styles.infoCell}>
      <Text style={[styles.infoLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      <Text style={[styles.infoVal, { color: t.ink, fontFamily: mono ? FONT.mono : FONT.semi }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backRow: { paddingVertical: 4, marginBottom: 8 },
  backTxt: { fontSize: 15 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  poNo: { fontSize: 20, letterSpacing: -0.4 },
  supplier: { fontSize: 14, marginTop: 4 },
  cancelBanner: { marginTop: 16, padding: 12, borderRadius: RADIUS.item },
  cancelTxt: { fontSize: 12 },
  infoGrid: { flexDirection: 'row' },
  infoCell: { flex: 1 },
  infoLabel: { fontSize: 9, letterSpacing: 1, marginBottom: 5 },
  infoVal: { fontSize: 14, letterSpacing: -0.2 },
  infoDivider: { height: 1, marginVertical: 14 },
  notes: { fontSize: 13, lineHeight: 19, marginBottom: 16 },
  section: { fontSize: 10, letterSpacing: 1.4 },
  receivedNote: { fontSize: 12, textAlign: 'center', marginTop: 16 },
  cancelBtn: { alignSelf: 'center', paddingVertical: 12, marginTop: 2 },
  cancelLink: { fontSize: 13, letterSpacing: 0.3 },
});
