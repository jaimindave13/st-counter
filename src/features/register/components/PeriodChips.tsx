import React from 'react';
import { TouchableOpacity, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import { PERIODS, chipLabel } from '../lib/period';
import type { Period } from '../types';

type Props = {
  value: Period;
  onSelect: (p: Period) => void;
};

const CHIP_HEIGHT = 34;

export function PeriodChips({ value, onSelect }: Props) {
  const { t } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {PERIODS.map((p) => {
        const selected = p === value;
        return (
          <TouchableOpacity
            key={p}
            onPress={() => onSelect(p)}
            activeOpacity={0.7}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? t.btnBg : t.glass,
                borderColor: selected ? t.btnBg : t.glassBrd,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.txt,
                { color: selected ? t.btnFg : t.ink2, fontFamily: FONT.bold },
              ]}
            >
              {chipLabel(p)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Hard size + flexShrink: 0 so the chips' ScrollView is never squeezed
  // by a long FlatList below it (which would crop the pill tops/bottoms).
  // 34 chip height + 2 × 8 paddingVertical = 50.
  scroll: { flexGrow: 0, flexShrink: 0, height: 50 },
  row: {
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  chip: {
    // Fixed height + explicit borderRadius (= height/2) so every chip
    // renders the exact same pill, regardless of selected state or text
    // length. TouchableOpacity over Pressable to avoid Android's default
    // press halo on solid backgrounds.
    height: CHIP_HEIGHT,
    borderRadius: CHIP_HEIGHT / 2,
    paddingHorizontal: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Kill any default Android elevation / shadow that might bleed past
    // the rounded edges on a solid background.
    elevation: 0,
    shadowOpacity: 0,
  },
  txt: {
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
