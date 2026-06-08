import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import type { CustomerStats } from '../types';

type Props = { customer: CustomerStats; onPress: () => void };

// Initials from the first two name tokens. Single-word names use the
// first two letters. Empty falls back to "?".
function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function CustomerRow({ customer, onPress }: Props) {
  const { t } = useTheme();
  const seen = customer.visits > 0;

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
          {initials(customer.name)}
        </Text>
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]} numberOfLines={1}>
          {customer.name}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.mono }]} numberOfLines={1}>
          {customer.phone}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.spent, { color: t.ink, fontFamily: FONT.mono }]}>
          {seen ? formatINR(customer.total_spent) : '—'}
        </Text>
        <Text style={[styles.spentLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
          {seen
            ? `${customer.visits} ${customer.visits === 1 ? 'VISIT' : 'VISITS'}`
            : 'NEW'}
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
    padding: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 10,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 13, letterSpacing: 0.5 },
  name: { fontSize: 15, marginBottom: 3 },
  sub: { fontSize: 12 },
  right: { alignItems: 'flex-end' },
  spent: { fontSize: 15, letterSpacing: -0.4 },
  spentLabel: { fontSize: 8, letterSpacing: 1, marginTop: 3 },
});
