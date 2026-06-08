import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../../theme/tokens';
import { Sheet, SearchBar, StatusBadge, Skeleton } from '../../../../design-system';
import { BatteryGlyph } from '../../../inventory/components/BatteryGlyph';
import { brandColor } from '../../../inventory/lib/brandColors';
import { useProducts } from '../../../inventory/api/useProducts';
import type { InventoryItem } from '../../../inventory/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onPick: (item: InventoryItem) => void;
  // Sales/credit-sale only sell in-stock items (default). Purchase orders pick
  // any product — you order what's low or out — so they pass false.
  inStockOnly?: boolean;
};

export function InventoryPickerSheet({ visible, onClose, onPick, inStockOnly = true }: Props) {
  const { t } = useTheme();
  const [search, setSearch] = useState('');
  const products = useProducts({ search });

  const items = inStockOnly
    ? (products.data ?? []).filter((p) => (p.current_qty ?? 0) > 0)
    : (products.data ?? []);

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          Add product
        </Text>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search brand or model" />

        <MaskedView
          style={styles.listMask}
          maskElement={
            <LinearGradient
              colors={['transparent', '#000', '#000', 'transparent']}
              locations={[0, 0.04, 0.95, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          }
        >
          <FlatList
            data={items}
            keyExtractor={(item) => item.product_id ?? `${item.brand}-${item.model}`}
            contentContainerStyle={{ paddingVertical: 12, paddingBottom: 24 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onPick(item);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <BatteryGlyph size={30} color={brandColor(item.brand ?? '', t)} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]} numberOfLines={1}>
                    {item.brand}{' '}
                    <Text style={{ fontFamily: FONT.semi }}>{item.model}</Text>
                  </Text>
                  <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
                    {item.ah ? `${item.ah}Ah` : ''}
                    {item.vehicle_type ? ` · ${item.vehicle_type}` : ''}
                  </Text>
                </View>
                <View style={styles.right}>
                  <Text style={[styles.price, { color: t.ink, fontFamily: FONT.mono }]}>
                    {formatINR(Number(item.sell_price ?? 0))}
                  </Text>
                  <StatusBadge
                    status={(item.stock_status ?? 'in') as 'in' | 'low' | 'out'}
                    qty={item.current_qty ?? 0}
                  />
                </View>
              </Pressable>
            )}
            ListEmptyComponent={
              products.isLoading ? (
                <View style={{ paddingVertical: 12 }}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <PickerRowSkeleton key={i} />
                  ))}
                </View>
              ) : (
                <View style={styles.empty}>
                  <Text style={{ color: t.ink2, fontFamily: FONT.semi, fontSize: 14 }}>
                    {search ? 'No products match' : 'No products in stock'}
                  </Text>
                </View>
              )
            }
          />
        </MaskedView>
      </View>
    </Sheet>
  );
}

function PickerRowSkeleton() {
  const { t } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <Skeleton width={30} height={30} radius={6} />
      <View style={{ flex: 1, gap: 7 }}>
        <Skeleton width={140} height={13} />
        <Skeleton width={88} height={10} />
      </View>
      <View style={{ alignItems: 'flex-end', gap: 6 }}>
        <Skeleton width={54} height={12} />
        <Skeleton width={40} height={16} radius={100} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8, minHeight: 520 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 12 },
  listMask: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 10,
  },
  name: { fontSize: 14, marginBottom: 2 },
  sub: { fontSize: 11 },
  right: { alignItems: 'flex-end', gap: 6 },
  price: { fontSize: 13, letterSpacing: -0.4 },
  empty: { alignItems: 'center', paddingTop: 40 },
});
