import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { initials } from '../../../lib/initials';
import type { MechanicBalance } from '../types';

type Props = { mechanic: MechanicBalance; onPress: () => void };

export function MechanicRow({ mechanic, onPress }: Props) {
  const { t } = useTheme();
  const owes = mechanic.balance > 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: t.glassBrd2, borderColor: t.glassBrd }]}>
        <Text style={[styles.initials, { color: t.ink2, fontFamily: FONT.bold }]}>
          {initials(mechanic.name)}
        </Text>
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]} numberOfLines={1}>
          {mechanic.name}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
          {mechanic.shop_name ? `${mechanic.shop_name} · ` : ''}
          {mechanic.phone}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.bal, { color: owes ? t.bad : t.ink3, fontFamily: FONT.mono }]}>
          {formatINR(mechanic.balance)}
        </Text>
        <Text style={[styles.balLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
          {owes ? 'DUE' : 'SETTLED'}
        </Text>
      </View>
    </Pressable>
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
  avatar: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 13, letterSpacing: 0.5, includeFontPadding: false, textAlignVertical: 'center' },
  name: { fontSize: 15, marginBottom: 3 },
  sub: { fontSize: 11 },
  right: { alignItems: 'flex-end' },
  bal: { fontSize: 15, letterSpacing: -0.4 },
  balLabel: { fontSize: 8, letterSpacing: 1, marginTop: 3 },
});
