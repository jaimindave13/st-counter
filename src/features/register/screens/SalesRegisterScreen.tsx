import React, { useMemo, useState } from 'react';
import {
  View, Text, SectionList, Pressable, RefreshControl, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { SearchBar, Screen } from '../../../design-system';
import { useSalesLog } from '../api/useSalesLog';
import { PeriodChips } from '../components/PeriodChips';
import { SummaryCard } from '../components/SummaryCard';
import { SaleLogRow } from '../components/SaleLogRow';
import { SaleLogRowSkeleton } from '../components/SaleLogRowSkeleton';
import { CustomDateSheet } from '../components/CustomDateSheet';
import { inPeriod, periodLabel, dayHeading } from '../lib/period';
import type { CustomRange, Period, SaleLogEntry } from '../types';

type DaySection = { date: string; title: string; total: number; data: SaleLogEntry[] };

export default function SalesRegisterScreen({ navigation, route }: any) {
  const { t } = useTheme();
  const sales = useSalesLog();
  // Opened from a Reports chart tap-through with a date range → land on that
  // window as a custom period.
  const paramRange: CustomRange | null =
    route?.params?.from && route?.params?.to
      ? { from: route.params.from, to: route.params.to }
      : null;
  const [period, setPeriod] = useState<Period>(paramRange ? 'custom' : 'month');
  const [customRange, setCustomRange] = useState<CustomRange | null>(paramRange);
  const [customSheetOpen, setCustomSheetOpen] = useState(false);
  const [search, setSearch] = useState('');

  const all = useMemo(() => sales.data ?? [], [sales.data]);

  // Tapping the Custom chip always opens the sheet — both to pick fresh
  // dates and to edit an existing range. Other chips just switch period.
  function onSelectPeriod(p: Period) {
    if (p === 'custom') {
      setCustomSheetOpen(true);
      return;
    }
    setPeriod(p);
  }

  function onApplyCustom(range: CustomRange) {
    setCustomRange(range);
    setPeriod('custom');
  }

  const inWindow = useMemo(
    () => all.filter((s) => inPeriod(s.sale_date, period, customRange)),
    [all, period, customRange],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inWindow;
    return inWindow.filter((s) => matchesSearch(s, q));
  }, [inWindow, search]);

  // Group into day sections. `filtered` is already newest-first (sale_date
  // then created_at), so Map insertion order keeps days — and rows within a
  // day — newest-first without re-sorting.
  const sections = useMemo<DaySection[]>(() => {
    const map = new Map<string, SaleLogEntry[]>();
    for (const s of filtered) {
      const arr = map.get(s.sale_date);
      if (arr) arr.push(s);
      else map.set(s.sale_date, [s]);
    }
    return Array.from(map, ([date, data]) => ({
      date,
      title: dayHeading(date),
      total: data.reduce((sum, x) => sum + x.total, 0),
      data,
    }));
  }, [filtered]);

  const summary = useMemo(() => {
    const revenue = inWindow.reduce((sum, s) => sum + s.total, 0);
    const orders = inWindow.length;
    const credit = inWindow
      .filter((s) => s.status === 'credit')
      .reduce((sum, s) => sum + s.total, 0);
    const paid = revenue - credit;
    const avg = orders > 0 ? Math.round(revenue / orders) : 0;
    return { revenue, orders, paid, credit, avg };
  }, [inWindow]);

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Sales</Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            INVOICE REGISTER · {inWindow.length} OF {all.length} SALES
          </Text>
        </View>
      </View>

      <PeriodChips value={period} onSelect={onSelectPeriod} />

      <View style={styles.stickyHeader}>
        <SummaryCard
          label={periodLabel(period, customRange)}
          revenue={summary.revenue}
          orders={summary.orders}
          avgTicket={summary.avg}
          paid={summary.paid}
          credit={summary.credit}
        />
      </View>

      {/* Top/bottom alpha fade: rows dissolve into the summary card above and
          the floating nav below — true alpha, orbs show through, no seam.
          Same pattern as Inventory/Customers. */}
      <MaskedView
        style={styles.listMask}
        maskElement={
          <LinearGradient
            colors={['transparent', '#000', '#000', 'transparent']}
            locations={[0, 0.035, 0.93, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        }
      >
        <SectionList
          sections={sections}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          renderItem={({ item }) => (
            <SaleLogRow
              sale={item}
              onPress={() => navigation.navigate('SaleDetail', { saleId: item.id })}
            />
          )}
          renderSectionHeader={({ section }) => (
            <View style={styles.dayHeader}>
              <Text style={[styles.dayTitle, { color: t.ink2, fontFamily: FONT.bold }]}>
                {(section as DaySection).title}
              </Text>
              <Text style={[styles.dayMeta, { color: t.ink3, fontFamily: FONT.mono }]}>
                {(section as DaySection).data.length} · {formatINR((section as DaySection).total)}
              </Text>
            </View>
          )}
          ListHeaderComponent={
            <View style={{ marginBottom: 10 }}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Invoice, customer or product"
              />
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={sales.isRefetching}
              onRefresh={() => sales.refetch()}
              tintColor={t.ink2}
            />
          }
          ListEmptyComponent={
            sales.isLoading ? (
              <View style={{ marginTop: 4 }}>
                {Array.from({ length: 7 }).map((_, i) => (
                  <SaleLogRowSkeleton key={i} />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text
                  style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14, marginBottom: 4 }}
                >
                  {search ? 'No sales match' : 'No sales in this period'}
                </Text>
                <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                  {search ? 'Try clearing your search' : 'Pick a different period above'}
                </Text>
              </View>
            )
          }
        />
      </MaskedView>

      <CustomDateSheet
        visible={customSheetOpen}
        onClose={() => setCustomSheetOpen(false)}
        initial={customRange}
        onApply={onApplyCustom}
      />
    </Screen>
  );
}

function matchesSearch(s: SaleLogEntry, q: string): boolean {
  if (s.invoice_no.toLowerCase().includes(q)) return true;
  if (s.party.name.toLowerCase().includes(q)) return true;
  if (s.party.kind === 'walkin' && 'walk-in'.includes(q)) return true;
  for (const item of s.items) {
    if (`${item.brand} ${item.model}`.toLowerCase().includes(q)) return true;
  }
  return false;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  back: { width: 28 },
  backTxt: { fontSize: 30, marginTop: -4 },
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.1, marginTop: 2 },
  // flexShrink: 0 keeps the sticky summary card from collapsing when
  // the list below is long enough to scroll.
  stickyHeader: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 6, flexShrink: 0 },
  listMask: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 140 },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 8,
  },
  dayTitle: { fontSize: 11, letterSpacing: 1.2 },
  dayMeta: { fontSize: 11, letterSpacing: 0.2 },
  empty: { alignItems: 'center', paddingTop: 60 },
});
