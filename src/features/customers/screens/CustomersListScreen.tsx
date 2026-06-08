import React, { useMemo, useState } from 'react';
import {
  View, Text, FlatList, Pressable, TouchableOpacity, RefreshControl,
  ActivityIndicator, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import { Screen, SearchBar } from '../../../design-system';
import { useDebounced } from '../../../lib/useDebounced';
import { useCustomersInfinite, type CustomerSort } from '../api/useCustomers';
import { CustomerRow } from '../components/CustomerRow';
import { CustomerRowSkeleton } from '../components/CustomerRowSkeleton';

// Cycle order + labels for the sort toggle. Applied server-side (the list
// is paginated) so it reorders the whole table, not just loaded rows.
const SORTS: { key: CustomerSort; label: string }[] = [
  { key: 'recent', label: 'Recent' },
  { key: 'spent', label: 'Most spent' },
  { key: 'name', label: 'Name' },
];

export default function CustomersListScreen({ navigation }: any) {
  const { t } = useTheme();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<CustomerSort>('recent');
  // 300ms debounce — long enough to not query on every keystroke, short
  // enough that the list feels live as you type.
  const debouncedSearch = useDebounced(search, 300);

  const customers = useCustomersInfinite(debouncedSearch, sort);
  const rows = useMemo(
    () => customers.data?.pages.flat() ?? [],
    [customers.data],
  );

  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? 'Recent';
  const cycleSort = () => {
    const i = SORTS.findIndex((s) => s.key === sort);
    setSort(SORTS[(i + 1) % SORTS.length].key);
  };

  const onEndReached = () => {
    if (customers.hasNextPage && !customers.isFetchingNextPage) {
      customers.fetchNextPage();
    }
  };

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <Text style={[styles.backTxt, { color: t.ink2, fontFamily: FONT.bold }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
            Customers
          </Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            {rows.length} LOADED
            {customers.hasNextPage ? ' · MORE BELOW' : ''}
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search name, phone or vehicle"
        />
      </View>

      <View style={styles.sortRow}>
        <TouchableOpacity
          onPress={cycleSort}
          activeOpacity={0.7}
          style={[styles.sortBtn, { backgroundColor: t.glass, borderColor: t.glassBrd }]}
        >
          <Text style={[styles.sortTxt, { color: t.ink2, fontFamily: FONT.bold }]}>
            ↕ {sortLabel}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Top/bottom alpha fade: rows dissolve into the sort row above and the
          floating nav below — true alpha, so the orbs show through with no
          colour seam. Same pattern as Inventory. */}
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
        <FlatList
          data={rows}
          keyExtractor={(c) => c.customer_id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <CustomerRow
              customer={item}
              onPress={() =>
                navigation.navigate('CustomerDetail', { customerId: item.customer_id })
              }
            />
          )}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={customers.isRefetching && !customers.isFetchingNextPage}
              onRefresh={() => customers.refetch()}
              tintColor={t.ink2}
            />
          }
          ListFooterComponent={
            customers.isFetchingNextPage ? (
              <ActivityIndicator style={{ marginVertical: 18 }} color={t.ink3} />
            ) : null
          }
          ListEmptyComponent={
            customers.isLoading ? (
              <View>
                {Array.from({ length: 8 }).map((_, i) => (
                  <CustomerRowSkeleton key={i} />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text
                  style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14, marginBottom: 4 }}
                >
                  {debouncedSearch ? 'No customers match' : 'No customers yet'}
                </Text>
                <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                  {debouncedSearch
                    ? 'Try a different search'
                    : 'Customers are added during a sale'}
                </Text>
              </View>
            )
          }
        />
      </MaskedView>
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
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.1, marginTop: 2 },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 2,
  },
  sortBtn: {
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
    shadowOpacity: 0,
  },
  sortTxt: {
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.4,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  listMask: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 140 },
  empty: { alignItems: 'center', paddingTop: 60 },
});
