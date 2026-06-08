import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADIUS } from '../../../theme/tokens';
import { Skeleton } from '../../../design-system';

// Loading placeholder shaped like CustomerRow (avatar + two text lines +
// right-aligned amount). Rendered a handful of times on first load.
export function CustomerRowSkeleton() {
  const { t } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <Skeleton width={44} height={44} radius={22} />
      <View style={{ flex: 1, gap: 7 }}>
        <Skeleton width={140} height={14} />
        <Skeleton width={96} height={11} />
      </View>
      <View style={{ alignItems: 'flex-end', gap: 7 }}>
        <Skeleton width={64} height={14} />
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
    padding: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 10,
  },
});
