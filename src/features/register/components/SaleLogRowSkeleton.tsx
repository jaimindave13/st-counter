import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADIUS } from '../../../theme/tokens';
import { Skeleton } from '../../../design-system';

// Loading placeholder shaped like SaleLogRow (status dot + three text lines +
// right-aligned total/pill). Rendered a few times on first load.
export function SaleLogRowSkeleton() {
  const { t } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <Skeleton width={8} height={8} radius={4} />
      <View style={{ flex: 1, gap: 6 }}>
        <Skeleton width={150} height={12} />
        <Skeleton width={100} height={11} />
        <Skeleton width={130} height={10} />
      </View>
      <View style={{ alignItems: 'flex-end', gap: 6 }}>
        <Skeleton width={62} height={13} />
        <Skeleton width={40} height={14} radius={100} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 8,
  },
});
