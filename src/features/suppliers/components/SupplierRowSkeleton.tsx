import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADIUS } from '../../../theme/tokens';
import { Skeleton } from '../../../design-system';

// Loading placeholder shaped like SupplierRow (truck circle + two lines + balance).
export function SupplierRowSkeleton() {
  const { t } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <Skeleton width={44} height={44} radius={14} />
      <View style={{ flex: 1, gap: 7 }}>
        <Skeleton width={140} height={14} />
        <Skeleton width={96} height={11} />
      </View>
      <View style={{ alignItems: 'flex-end', gap: 7 }}>
        <Skeleton width={58} height={14} />
        <Skeleton width={36} height={9} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 10,
  },
});
