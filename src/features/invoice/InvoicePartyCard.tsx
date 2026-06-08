import React from 'react';
import { View, Text, Pressable, Linking, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';
import { GlassCard } from '../../design-system';
import type { InvoiceParty } from './types';

// Shared party card: kind label + name + tap-to-call phone. Used by both the
// after-sale screen and the register invoice detail.
export function InvoicePartyCard({ party, style }: { party: InvoiceParty; style?: any }) {
  const { t } = useTheme();
  const label = party.kind === 'mechanic' ? 'MECHANIC' : party.kind === 'walkin' ? 'CUSTOMER' : 'CUSTOMER';

  return (
    <GlassCard padding={16} style={style}>
      <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
      <Text style={[styles.name, { color: t.ink, fontFamily: FONT.semi }]}>{party.name}</Text>
      {!!party.phone && (
        <Pressable onPress={() => Linking.openURL(`tel:${party.phone}`)} hitSlop={6}>
          <Text style={[styles.phone, { color: t.ink2, fontFamily: FONT.mono }]}>
            {party.phone}
          </Text>
        </Pressable>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 9, letterSpacing: 1.2, marginBottom: 6 },
  name: { fontSize: 16, letterSpacing: -0.3 },
  phone: { fontSize: 13, marginTop: 4 },
});
