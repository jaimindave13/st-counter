import React, { useMemo, useState } from 'react';
import {
  View, Text, FlatList, Pressable, TouchableOpacity, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { Screen, Pill, ChipBar, FadeEdges } from '../../../design-system';
import { usePurchaseOrders } from '../api/usePurchaseOrders';
import { PORow } from '../components/PORow';
import { PORowSkeleton } from '../components/PORowSkeleton';
import type { POListItem, POStatus } from '../types';

type Filter = 'all' | POStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_transit', label: 'In transit' },
  { key: 'received', label: 'Received' },
];

export default function POListScreen({ navigation }: any) {
  const { t } = useTheme();
  const pos = usePurchaseOrders();
  const [filter, setFilter] = useState<Filter>('all');

  const all = useMemo(() => pos.data ?? [], [pos.data]);
  const openCount = useMemo(
    () => all.filter((p) => p.status === 'pending' || p.status === 'in_transit').length,
    [all],
  );

  const list = useMemo<POListItem[]>(
    () => (filter === 'all' ? all : all.filter((p) => p.status === filter)),
    [all, filter],
  );

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Purchase Orders</Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            {all.length} {all.length === 1 ? 'PO' : 'POS'}
            {openCount > 0 ? ` · ${openCount} OPEN` : ''}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('RaisePO')}
          activeOpacity={0.7}
          style={[styles.addBtn, { backgroundColor: t.btnBg }]}
        >
          <Text style={[styles.addBtnTxt, { color: t.btnFg, fontFamily: FONT.bold }]}>+ New PO</Text>
        </TouchableOpacity>
      </View>

      <ChipBar>
        {FILTERS.map((f) => (
          <Pill key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ChipBar>

      <FadeEdges>
        <FlatList
          data={list}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PORow po={item} onPress={() => navigation.navigate('PODetail', { poId: item.id })} />
          )}
          refreshControl={
            <RefreshControl refreshing={pos.isRefetching} onRefresh={() => pos.refetch()} tintColor={t.ink2} />
          }
          ListEmptyComponent={
            pos.isLoading ? (
              <View>
                {Array.from({ length: 6 }).map((_, i) => (
                  <PORowSkeleton key={i} />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14, marginBottom: 4 }}>
                  {filter === 'all' ? 'No purchase orders yet' : `No ${filter.replace('_', ' ')} POs`}
                </Text>
                <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                  Tap + New PO to raise one
                </Text>
              </View>
            )
          }
        />
      </FadeEdges>
    </Screen>
  );
}

const ADD_H = 36;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14,
  },
  back: { width: 28 },
  backTxt: { fontSize: 30, marginTop: -4 },
  title: { fontSize: 26, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.1, marginTop: 2 },
  addBtn: {
    paddingHorizontal: 16, height: ADD_H, borderRadius: ADD_H / 2,
    alignItems: 'center', justifyContent: 'center', elevation: 0, shadowOpacity: 0,
  },
  addBtnTxt: { fontSize: 13, lineHeight: 15, includeFontPadding: false, textAlignVertical: 'center' },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 140 },
  empty: { alignItems: 'center', paddingTop: 60 },
});
