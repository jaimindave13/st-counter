import React, { useMemo, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, RefreshControl, ScrollView,
  ActivityIndicator, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, formatINR } from '../../../theme/tokens';
import { Screen, SearchBar, Pill } from '../../../design-system';
import { useTabBarClearance } from '../../../navigation/tabBar';
import { useProducts, type SortKey } from '../api/useProducts';
import { useBrands } from '../api/useBrands';
import { ProductRow } from '../components/ProductRow';
import { ProductSheet } from '../components/ProductSheet';
import type { InventoryItem } from '../types';

// Cycle order + labels for the sort toggle.
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'brand', label: 'Brand' },
  { key: 'stock', label: 'Low stock' },
  { key: 'price', label: 'Price' },
  { key: 'recent', label: 'Recent' },
];

export default function InventoryListScreen() {
  const { t } = useTheme();
  const clearance = useTabBarClearance();
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('brand');
  const [sheetVisible, setSheetVisible] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);

  const products = useProducts({ search, brand, sort });
  const brands = useBrands();

  const skuCount = useMemo(() => (products.data ?? []).length, [products.data]);
  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? 'Brand';
  const cycleSort = () => {
    const i = SORTS.findIndex((s) => s.key === sort);
    setSort(SORTS[(i + 1) % SORTS.length].key);
  };

  function openAdd() { setEditing(null); setSheetVisible(true); }
  function openEdit(item: InventoryItem) { setEditing(item); setSheetVisible(true); }

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>Inventory</Text>
          <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.bold }]}>
            {skuCount} {skuCount === 1 ? 'SKU' : 'SKUS'} · {formatINR(Math.round(products.stockValue))} VALUE
          </Text>
        </View>
        <TouchableOpacity
          onPress={openAdd}
          activeOpacity={0.7}
          style={[styles.addBtn, { backgroundColor: t.btnBg }]}
        >
          <Text style={[styles.addBtnTxt, { color: t.btnFg, fontFamily: FONT.bold }]}>
            + Add
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search brand or model" />
      </View>

      <View style={styles.filterRow}>
        {/* True alpha fade: the mask makes the chips themselves go
            transparent at the right edge, revealing the orb background
            behind — no solid colour seam to match. Separates the
            scrollable brand chips from the fixed sort pill. */}
        <MaskedView
          style={styles.chipsWrap}
          maskElement={
            <LinearGradient
              colors={['#000', '#000', 'transparent']}
              locations={[0, 0.82, 1]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          }
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chips}
          >
            <Pill label="All" selected={brand === null} onPress={() => setBrand(null)} />
            {(brands.data ?? []).map((b) => (
              <Pill key={b} label={b} selected={brand === b} onPress={() => setBrand(b)} />
            ))}
          </ScrollView>
        </MaskedView>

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

      {/* Top/bottom alpha fade: rows dissolve into the filter row as they
          scroll up, and into the floating nav at the bottom — true alpha,
          so the orb background shows through with no colour seam. */}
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
        data={products.data ?? []}
        keyExtractor={(item) => item.product_id ?? `${item.brand}-${item.model}`}
        contentContainerStyle={[styles.list, { paddingBottom: clearance }]}
        renderItem={({ item }) => <ProductRow item={item} onPress={() => openEdit(item)} />}
        refreshControl={
          <RefreshControl
            refreshing={products.isRefetching}
            onRefresh={() => products.refetch()}
            tintColor={t.ink2}
          />
        }
        ListEmptyComponent={
          !products.isLoading ? (
            <View style={styles.empty}>
              <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14, marginBottom: 4 }}>
                {search || brand ? 'No products match' : 'No products yet'}
              </Text>
              <Text style={{ color: t.ink3, fontFamily: FONT.body, fontSize: 12 }}>
                {search || brand ? 'Try a different search or brand filter' : 'Tap + Add to create your first product'}
              </Text>
            </View>
          ) : (
            <ActivityIndicator style={{ marginTop: 48 }} color={t.ink3} />
          )
        }
      />
      </MaskedView>

      <ProductSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        editing={editing}
      />
    </Screen>
  );
}

const ADD_BTN_HEIGHT = 36;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14,
  },
  title: { fontSize: 28, letterSpacing: -0.8 },
  sub: { fontSize: 10, letterSpacing: 1.2, marginTop: 2 },
  addBtn: {
    paddingHorizontal: 16,
    height: ADD_BTN_HEIGHT,
    borderRadius: ADD_BTN_HEIGHT / 2,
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
  // Brand chips (scroll, flex:1) + a fixed sort pill on the right.
  filterRow: { flexDirection: 'row', alignItems: 'center' },
  // MaskedView host. Definite height (MaskedView needs one) + minWidth:0 so
  // this flex child shrinks below the horizontal ScrollView's huge intrinsic
  // content width — without it, the scroll area pushes the sort pill off.
  chipsWrap: { flex: 1, minWidth: 0, height: 60 },
  chipsScroll: { height: 60 },
  chips: { paddingLeft: 20, paddingRight: 16, paddingVertical: 14, gap: 8, alignItems: 'center' },
  sortBtn: {
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginRight: 20,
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
  list: { paddingHorizontal: 20, paddingTop: 4 },
  empty: { alignItems: 'center', paddingTop: 60 },
});
