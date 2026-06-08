import React from 'react';
import { View, TextInput, Pressable, StyleSheet, KeyboardTypeOptions } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS } from '../../theme/tokens';

type Props = {
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
  onScan?: () => void;
  keyboardType?: KeyboardTypeOptions;
};

export function SearchBar({ value, onChangeText, placeholder = 'Search', onScan, keyboardType }: Props) {
  const { t } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: t.glass, borderColor: t.glassBrd }]}>
      <SearchIcon color={t.ink3} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.ink3}
        style={[styles.input, { color: t.ink, fontFamily: FONT.semi }]}
        autoCorrect={false}
        autoCapitalize="none"
        keyboardType={keyboardType}
      />
      {onScan && (
        <Pressable onPress={onScan} style={styles.iconBtn}>
          <ScanIcon color={t.ink2} />
        </Pressable>
      )}
    </View>
  );
}

function SearchIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={11} cy={11} r={7} />
      <Path d="M21 21l-4.3-4.3" />
    </Svg>
  );
}

function ScanIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 8v8M11 8v8M15 8v8M3 12h18" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, height: 48,
    borderRadius: RADIUS.input, borderWidth: 1,
  },
  input: { fontSize: 15, flex: 1 },
  iconBtn: { padding: 4 },
});
