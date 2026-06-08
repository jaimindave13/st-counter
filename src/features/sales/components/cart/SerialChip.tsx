import React from 'react';
import { Pressable, Text, StyleSheet, View } from 'react-native';
import { useTheme } from '../../../../theme/ThemeContext';
import { FONT } from '../../../../theme/tokens';

type Props = {
  serial: string;
  onPress: () => void;
};

export function SerialChip({ serial, onPress }: Props) {
  const { t } = useTheme();
  const filled = serial.trim().length > 0;
  const display = filled
    ? serial.length > 10
      ? `…${serial.slice(-8)}`
      : serial
    : 'Scan';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
      <View
        style={[
          styles.chip,
          filled
            ? { backgroundColor: t.glass, borderColor: t.glassBrd2, borderStyle: 'solid' }
            : { backgroundColor: 'transparent', borderColor: t.ink3, borderStyle: 'dashed' },
        ]}
      >
        {!filled && (
          <Text style={[styles.icon, { color: t.ink3, fontFamily: FONT.bold }]}>＋</Text>
        )}
        <Text
          style={[
            styles.label,
            {
              color: filled ? t.ink : t.ink3,
              fontFamily: filled ? FONT.monoSemi : FONT.bold,
            },
          ]}
          numberOfLines={1}
        >
          {display}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  icon: { fontSize: 12 },
  label: { fontSize: 11, letterSpacing: 0.4 },
});
