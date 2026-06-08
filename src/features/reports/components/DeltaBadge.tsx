import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';

type Props = { percent: number | null };

// Coloured pill: green ↑ for positive change, red ↓ for negative,
// neutral "—" when the prior period was zero (no comparable baseline).
export function DeltaBadge({ percent }: Props) {
  const { t } = useTheme();

  if (percent == null) {
    return (
      <View style={[styles.pill, { backgroundColor: t.glassBrd2, borderColor: t.glassBrd }]}>
        <Text style={[styles.txt, { color: t.ink3, fontFamily: FONT.bold }]}>— NEW</Text>
      </View>
    );
  }

  const up = percent >= 0;
  const fg = up ? t.good : t.bad;
  const bg = up ? t.goodBg : t.badBg;
  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: fg }]}>
      <Text style={[styles.txt, { color: fg, fontFamily: FONT.bold }]}>
        {up ? '↑' : '↓'} {Math.abs(Math.round(percent))}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  txt: { fontSize: 10, letterSpacing: 0.5 },
});
