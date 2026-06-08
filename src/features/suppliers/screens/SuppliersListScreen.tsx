import React, { useMemo, useState } from 'react';
import {
  View, Text, SectionList, Pressable, TouchableOpacity, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { Screen, SearchBar, Pill, GlassCard, ChipBar, SortPill, FadeEdges } from '../../../design-system';
import { useSuppliers } from '../api/useSuppliers';
import { SupplierRow } from '../components/SupplierRow';
import { SupplierRowSkeleton } from '../components/SupplierRowSkeleton';
import { SupplierSheet } from '../components/SupplierSheet';
import type { SupplierBalance } from '../types';

type Filter = 'all' | 'owing' | 'settled';
type SortKey = 'owed' | 'name' | 'recent';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'owing', label: 'We owe' },
  { key: 'settled', label: 'Settled' },
];
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'owed', label: 'Most owed' },
  { key: 'name', label: 'Name' },
  { key: 'recent', label: 'Recent' },
];

function sorter(key: SortKey) {
  return (a: SupplierBalance, b: SupplierBalance) => {
    if (key === 'name') return a.name.localeCompare(b.name);
    if (key === 'recent') return (b.last_activity_at ?? '').localeCompare(a.last_activity_at ?? '');
    return b.balance - a.balance;
  };
}

export default function SuppliersListScreen({ navigation }: any) {
  const { t } = useTheme();
  const suppliers = useSuppliers();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<SortKey>('owed');
  const [sheetOpen, setSheetOpen] = useState(false);

  const all = useMemo(() => suppliers.data ?? [], [suppliers.data]);
  const weOwe = useMemo(() => all.reduce((s, x) => s + Math.max(0, x.balance), 0), [all]);
  const theyOwe = useMemo(() => all.reduce((s, x) => s + Math.max(0, -x.balance), 0), [all]);

  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? 'Most owed';
  const cycleSort = () => {
    const i = SORTS.findIndex((s) => s.key === sort);
    setSort(SORTS[(i + 1) % SORTS.length].key);
  };

  const sections = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matched = q
      ? all.filter((s) => `${s.name} ${s.city ?? ''} ${s.phone}`.toLowerCase().includes(q))
      : all;
    const cmp = sorter(sort);
    const owing = matched.filter((s) => s.balance > 0).sort(cmp);
    const settled = matched.filter((s) => s.balance <= 0).sort(cmp);

    const out: { title: string; data: SupplierBalance[] }[] = [];
    if (filter !== 'settled' && owing.length) out.push({ title: `WE OWE · ${owing.length}`, data: owing });
    if (filter !== 'owing' && settled.length) out.push({ title: `SETTLED · ${settled.length}`, data: settled });
    return out;
  }, [all, search, filter, sort]);

  const multiSection = sections.length > 1;

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Suppliers</Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            {all.length} {all.length === 1 ? 'SUPPLIER' : 'SUPPLIERS'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setSheetOpen(true)}
          activeOpacity={0.7}
          style={[styles.addBtn, { backgroundColor: t.btnBg }]}
        >
          <Text style={[styles.addBtnTxt, { color: t.btnFg, fontFamily: FONT.bold }]}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <GlassCard radius={RADIUS.hero} padding={16} style={{ marginBottom: 4 }}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryLabel, { color: t.ink3, fontFamily: FONT.bold }]}>WE OWE</Text>
              <Text style={[styles.summaryVal, { color: weOwe > 0 ? t.bad : t.ink, fontFamily: FONT.mono }]}>
                {formatINR(weOwe)}
              </Text>
            </View>
            <View style={[styles.vline, { backgroundColor: t.glassBrd2 }]} />
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryLabel, { color: t.ink3, fontFamily: FONT.bold }]}>THEY OWE US</Text>
              <Text style={[styles.summaryVal, { color: theyOwe > 0 ? t.good : t.ink, fontFamily: FONT.mono }]}>
                {formatINR(theyOwe)}
              </Text>
            </View>
          </View>
        </GlassCard>
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search name, city or phone" />
      </View>

      <ChipBar trailing={<SortPill label={sortLabel} onPress={cycleSort} />}>
        {FILTERS.map((f) => (
          <Pill key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ChipBar>

      <FadeEdges>
        <SectionList
          sections={sections}
          keyExtractor={(s) => s.supplier_id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          renderItem={({ item }) => (
            <SupplierRow
              supplier={item}
              onPress={() => navigation.navigate('SupplierDetail', { supplierId: item.supplier_id })}
            />
          )}
          renderSectionHeader={({ section }) =>
            multiSection ? (
              <Text style={[styles.sectionHdr, { color: t.ink3, fontFamily: FONT.bold }]}>
                {section.title}
              </Text>
            ) : null
          }
          refreshControl={
            <RefreshControl
              refreshing={suppliers.isRefetching}
              onRefresh={() => suppliers.refetch()}
              tintColor={t.ink2}
            />
          }
          ListEmptyComponent={
            suppliers.isLoading ? (
              <View>
                {Array.from({ length: 6 }).map((_, i) => (
                  <SupplierRowSkeleton key={i} />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14, marginBottom: 4 }}>
                  {search ? 'No suppliers match' : filter === 'owing' ? 'Nothing owed right now' : 'No suppliers yet'}
                </Text>
                <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                  {search ? 'Try a different search' : 'Tap + Add to register a supplier'}
                </Text>
              </View>
            )
          }
        />
      </FadeEdges>

      <SupplierSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} editing={null} />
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
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.1, marginTop: 2 },
  addBtn: {
    paddingHorizontal: 16, height: ADD_H, borderRadius: ADD_H / 2,
    alignItems: 'center', justifyContent: 'center', elevation: 0, shadowOpacity: 0,
  },
  addBtnTxt: {
    fontSize: 13, lineHeight: 15, includeFontPadding: false, textAlignVertical: 'center',
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryCell: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 9, letterSpacing: 1.2, marginBottom: 6 },
  summaryVal: { fontSize: 20, letterSpacing: -0.6 },
  vline: { width: 1, height: 34 },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 140 },
  sectionHdr: { fontSize: 10, letterSpacing: 1.2, marginBottom: 8, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 60 },
});
