import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import type { POStatus } from '../types';

export function POStatusBadge({ status }: { status: POStatus }) {
  const { t } = useTheme();
  const { bg, fg, label } = (() => {
    switch (status) {
      case 'in_transit': return { bg: t.warnBg, fg: t.warn, label: 'IN TRANSIT' };
      case 'received':   return { bg: t.goodBg, fg: t.good, label: 'RECEIVED' };
      case 'cancelled':  return { bg: t.badBg,  fg: t.bad,  label: 'CANCELLED' };
      default:           return { bg: t.glassBrd2, fg: t.ink2, label: 'PENDING' };
    }
  })();

  return (
    <View style={[styles.wrap, { backgroundColor: bg }]}>
      <Text style={[styles.txt, { color: fg, fontFamily: FONT.bold }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 100 },
  txt: { fontSize: 9, letterSpacing: 0.8 },
});
