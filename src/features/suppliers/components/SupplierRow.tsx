import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS, formatINR } from '../../../theme/tokens';
import { TruckIcon } from '../../../icons/MenuIcons';
import type { SupplierBalance } from '../types';

type Props = { supplier: SupplierBalance; onPress: () => void };

export function SupplierRow({ supplier, onPress }: Props) {
  const { t } = useTheme();
  const owe = supplier.balance > 0;       // we owe them
  const credit = supplier.balance < 0;    // they owe us / overpaid

  const circleBg = owe ? t.badBg : credit ? t.goodBg : t.glassBrd2;
  const iconColor = owe ? t.bad : credit ? t.good : t.ink2;
  const balColor = owe ? t.bad : credit ? t.good : t.ink3;
  const balLabel = owe ? 'WE OWE' : credit ? 'CREDIT' : 'CLEAR';

  const subBits = [supplier.city, supplier.terms].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.circle, { backgroundColor: circleBg }]}>
        <TruckIcon size={22} color={iconColor} />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.name, { color: t.ink, fontFamily: FONT.bold }]} numberOfLines={1}>
          {supplier.name}
        </Text>
        <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]} numberOfLines={1}>
          {subBits || supplier.phone}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.bal, { color: balColor, fontFamily: FONT.mono }]}>
          {formatINR(Math.abs(supplier.balance))}
        </Text>
        <Text style={[styles.balLabel, { color: t.ink3, fontFamily: FONT.bold }]}>{balLabel}</Text>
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
  circle: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: 15, marginBottom: 3 },
  sub: { fontSize: 11 },
  right: { alignItems: 'flex-end' },
  bal: { fontSize: 15, letterSpacing: -0.4 },
  balLabel: { fontSize: 8, letterSpacing: 1, marginTop: 3 },
});
