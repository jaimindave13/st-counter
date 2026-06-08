import React, { useMemo, useState } from 'react';
import {
  View, Text, SectionList, Pressable, TouchableOpacity, RefreshControl, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { Screen, SearchBar, Pill, ChipBar, SortPill, FadeEdges } from '../../../design-system';
import { useMechanics } from '../api/useMechanics';
import { MechanicRow } from '../components/MechanicRow';
import { MechanicRowSkeleton } from '../components/MechanicRowSkeleton';
import { MechanicSheet } from '../components/MechanicSheet';
import type { MechanicBalance } from '../types';

type Filter = 'all' | 'owing' | 'settled';
type SortKey = 'due' | 'name' | 'recent';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'owing', label: 'Owing' },
  { key: 'settled', label: 'Settled' },
];
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'due', label: 'Most due' },
  { key: 'name', label: 'Name' },
  { key: 'recent', label: 'Recent' },
];

function sorter(key: SortKey) {
  return (a: MechanicBalance, b: MechanicBalance) => {
    if (key === 'name') return a.name.localeCompare(b.name);
    if (key === 'recent') return (b.last_activity_at ?? '').localeCompare(a.last_activity_at ?? '');
    return b.balance - a.balance;
  };
}

export default function MechanicsListScreen({ navigation }: any) {
  const { t } = useTheme();
  const mechanics = useMechanics();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<SortKey>('due');
  const [sheetOpen, setSheetOpen] = useState(false);

  const all = useMemo(() => mechanics.data ?? [], [mechanics.data]);
  const totalOutstanding = useMemo(
    () => all.reduce((sum, m) => sum + Math.max(0, m.balance), 0),
    [all],
  );

  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? 'Most due';
  const cycleSort = () => {
    const i = SORTS.findIndex((s) => s.key === sort);
    setSort(SORTS[(i + 1) % SORTS.length].key);
  };

  // Search → split owing / settled → sort each → sections by the active filter.
  const sections = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matched = q
      ? all.filter((m) => `${m.name} ${m.shop_name ?? ''} ${m.phone}`.toLowerCase().includes(q))
      : all;
    const cmp = sorter(sort);
    const owing = matched.filter((m) => m.balance > 0).sort(cmp);
    const settled = matched.filter((m) => m.balance <= 0).sort(cmp);

    const out: { title: string; data: MechanicBalance[] }[] = [];
    if (filter !== 'settled' && owing.length) out.push({ title: `OWING · ${owing.length}`, data: owing });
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
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Mechanics</Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            {formatINR(totalOutstanding)} DUE · {all.length}{' '}
            {all.length === 1 ? 'MECHANIC' : 'MECHANICS'}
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
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search name, shop or phone" />
      </View>

      <ChipBar trailing={<SortPill label={sortLabel} onPress={cycleSort} />}>
        {FILTERS.map((f) => (
          <Pill
            key={f.key}
            label={f.label}
            selected={filter === f.key}
            onPress={() => setFilter(f.key)}
          />
        ))}
      </ChipBar>

      <FadeEdges>
        <SectionList
          sections={sections}
          keyExtractor={(m) => m.mechanic_id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          renderItem={({ item }) => (
            <MechanicRow
              mechanic={item}
              onPress={() => navigation.navigate('MechanicDetail', { mechanicId: item.mechanic_id })}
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
              refreshing={mechanics.isRefetching}
              onRefresh={() => mechanics.refetch()}
              tintColor={t.ink2}
            />
          }
          ListEmptyComponent={
            mechanics.isLoading ? (
              <View>
                {Array.from({ length: 6 }).map((_, i) => (
                  <MechanicRowSkeleton key={i} />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14, marginBottom: 4 }}>
                  {search ? 'No mechanics match' : filter === 'owing' ? 'No one owes right now' : 'No mechanics yet'}
                </Text>
                <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                  {search ? 'Try a different search' : 'Tap + Add to register a mechanic'}
                </Text>
              </View>
            )
          }
        />
      </FadeEdges>

      <MechanicSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} editing={null} />
    </Screen>
  );
}

const ADD_H = 36;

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
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.1, marginTop: 2 },
  addBtn: {
    paddingHorizontal: 16,
    height: ADD_H,
    borderRadius: ADD_H / 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
    shadowOpacity: 0,
  },
  addBtnTxt: {
    fontSize: 13,
    lineHeight: 15,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 140 },
  sectionHdr: { fontSize: 10, letterSpacing: 1.2, marginBottom: 8, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 60 },
});
