import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { useTheme } from '../../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../../theme/tokens';
import { Button, Input, SearchBar, GlassCard, KeyboardAvoider } from '../../../../design-system';
import { useFooterPadding } from '../../../../lib/safeArea';
import { useSaleDraft } from '../../store/useSaleDraft';
import { useCustomerSearch } from '../../api/useCustomerSearch';
import { isValidPhone, type CustomerMode } from '../../types';

const MODES: { key: CustomerMode; label: string }[] = [
  { key: 'walkin', label: 'Walk-in' },
  { key: 'existing', label: 'Existing' },
  { key: 'new', label: 'New' },
];

export function CustomerStep() {
  const { t } = useTheme();
  const footerPad = useFooterPadding();
  const customer = useSaleDraft((s) => s.customer);
  const setCustomerMode = useSaleDraft((s) => s.setCustomerMode);
  const setCustomer = useSaleDraft((s) => s.setCustomer);
  const isCustomerValid = useSaleDraft((s) => s.isCustomerValid());
  const setStep = useSaleDraft((s) => s.setStep);

  const [query, setQuery] = useState('');
  const search = useCustomerSearch(query);

  return (
    <KeyboardAvoider>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.chipsRow}>
          {MODES.map((m) => {
            const selected = customer.mode === m.key;
            return (
              <TouchableOpacity
                key={m.key}
                onPress={() => setCustomerMode(m.key)}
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
                  style={[
                    styles.chipTxt,
                    { color: selected ? t.btnFg : t.ink, fontFamily: FONT.bold },
                  ]}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {customer.mode === 'walkin' && (
          <GlassCard padding={18}>
            <Text style={[styles.cardTitle, { color: t.ink, fontFamily: FONT.bold }]}>
              Walk-in sale
            </Text>
            <Text style={[styles.cardSub, { color: t.ink2, fontFamily: FONT.body }]}>
              No customer record. Warranty won't be linked to a name or phone.
            </Text>
          </GlassCard>
        )}

        {customer.mode === 'existing' && (
          <>
            {customer.existingId ? (
              <GlassCard padding={18}>
                <Text style={[styles.cardTitle, { color: t.ink, fontFamily: FONT.bold }]}>
                  {customer.existingLabel}
                </Text>
                <View style={{ height: 10 }} />
                <Button
                  label="Change customer"
                  variant="ghost"
                  size="sm"
                  onPress={() => setCustomer({ existingId: undefined, existingLabel: undefined })}
                />
              </GlassCard>
            ) : (
              <>
                <SearchBar
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search name or phone (3+ chars)"
                />
                <View style={{ height: 10 }} />
                {search.isLoading && query.length >= 3 && (
                  <ActivityIndicator color={t.ink3} style={{ marginTop: 12 }} />
                )}
                {(search.data ?? []).map((hit) => (
                  <Pressable
                    key={hit.id}
                    onPress={() => {
                      setCustomer({
                        existingId: hit.id,
                        existingLabel: `${hit.name} · ${hit.phone}`,
                      });
                      setQuery('');
                    }}
                    style={({ pressed }) => [
                      styles.hitRow,
                      {
                        backgroundColor: t.glass,
                        borderColor: t.glassBrd,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.hitName, { color: t.ink, fontFamily: FONT.bold }]}>
                      {hit.name}
                    </Text>
                    <Text style={[styles.hitSub, { color: t.ink3, fontFamily: FONT.body }]}>
                      {hit.phone}
                      {hit.vehicle && ` · ${hit.vehicle}`}
                      {hit.vehicle_number && ` · ${hit.vehicle_number}`}
                    </Text>
                  </Pressable>
                ))}
                {query.length >= 3 && !search.isLoading && (search.data ?? []).length === 0 && (
                  <Text style={[styles.hint, { color: t.ink3, fontFamily: FONT.body }]}>
                    No matches. Try a different phone or name, or switch to "New".
                  </Text>
                )}
              </>
            )}
          </>
        )}

        {customer.mode === 'new' && (
          <View>
            <Input
              label="NAME"
              value={customer.name ?? ''}
              onChangeText={(v) => setCustomer({ name: v })}
              autoCapitalize="words"
              placeholder="Full name"
            />
            <View style={{ height: 10 }} />
            <Input
              label="PHONE"
              value={customer.phone ?? ''}
              onChangeText={(v) => setCustomer({ phone: v })}
              keyboardType="phone-pad"
              placeholder="98XXXXXXXX or +91…"
              error={
                customer.phone?.trim() && !isValidPhone(customer.phone)
                  ? 'Enter a valid 10-digit mobile number'
                  : null
              }
            />
            <View style={{ height: 10 }} />
            <Input
              label="VEHICLE (OPTIONAL)"
              value={customer.vehicle ?? ''}
              onChangeText={(v) => setCustomer({ vehicle: v })}
              autoCapitalize="words"
              placeholder="Tata 407 / Bullet"
            />
            <View style={{ height: 10 }} />
            <Input
              label="VEHICLE NUMBER (OPTIONAL)"
              value={customer.vehicleNumber ?? ''}
              onChangeText={(v) => setCustomer({ vehicleNumber: v })}
              autoCapitalize="characters"
              placeholder="GJ-03-AB-1234"
            />
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: t.bg, borderTopColor: t.glassBrd, paddingBottom: footerPad }]}>
        <View style={styles.footRow}>
          <View style={{ flex: 1 }}>
            <Button label="Back" variant="ghost" onPress={() => setStep(1)} />
          </View>
          <View style={{ width: 10 }} />
          <View style={{ flex: 2 }}>
            <Button
              label="Next — Payment"
              onPress={() => setStep(3)}
              disabled={!isCustomerValid}
            />
          </View>
        </View>
      </View>
    </KeyboardAvoider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: 20, paddingBottom: 20 },
  chipsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  chip: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
    shadowOpacity: 0,
  },
  chipTxt: { fontSize: 13, letterSpacing: 0.2, includeFontPadding: false, textAlignVertical: 'center' },
  cardTitle: { fontSize: 15, marginBottom: 6 },
  cardSub: { fontSize: 12, lineHeight: 18 },
  hitRow: {
    padding: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 8,
  },
  hitName: { fontSize: 14, marginBottom: 2 },
  hitSub: { fontSize: 11 },
  hint: { fontSize: 12, marginTop: 12, textAlign: 'center' },
  footer: { padding: 20, paddingTop: 14, borderTopWidth: 1 },
  footRow: { flexDirection: 'row' },
});
