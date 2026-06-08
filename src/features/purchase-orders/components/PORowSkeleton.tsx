import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADIUS } from '../../../theme/tokens';
import { Skeleton } from '../../../design-system';

export function PORowSkeleton() {
  const { t } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <View style={styles.topRow}>
        <Skeleton width={70} height={14} />
        <Skeleton width={64} height={16} radius={100} />
      </View>
      <Skeleton width={150} height={12} />
      <View style={styles.topRow}>
        <Skeleton width={90} height={10} />
        <Skeleton width={60} height={13} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 14,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 10,
    gap: 9,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
