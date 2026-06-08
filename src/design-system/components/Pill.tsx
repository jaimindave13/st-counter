import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

const HEIGHT = 32;

// TouchableOpacity over Pressable to avoid Android's default press halo on
// solid backgrounds. Explicit borderRadius = height/2 + elevation/shadow
// zeroed keeps every chip the same exact pill regardless of state. Same
// fix used for the Sales register PeriodChips.
export function Pill({ label, selected, onPress }: Props) {
  const { t } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.wrap,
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
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 14,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
    shadowOpacity: 0,
  },
  txt: {
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.4,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
