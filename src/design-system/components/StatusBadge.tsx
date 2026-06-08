import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';

type Props = { status: 'in' | 'low' | 'out'; qty: number };

export function StatusBadge({ status, qty }: Props) {
  const { t } = useTheme();
  const { bg, fg, label } = (() => {
    switch (status) {
      case 'out': return { bg: t.badBg,  fg: t.bad,  label: 'OUT' };
      case 'low': return { bg: t.warnBg, fg: t.warn, label: `${qty} LEFT` };
      default:    return { bg: t.goodBg, fg: t.good, label: `${qty} IN` };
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
  txt: { fontSize: 10, letterSpacing: 0.8 },
});
