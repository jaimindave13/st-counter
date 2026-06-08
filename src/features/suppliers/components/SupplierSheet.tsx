import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { isValidPhone } from '../../../lib/phone';
import { useUpsertSupplier } from '../api/useUpsertSupplier';
import type { SupplierBalance } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  editing: SupplierBalance | null;
};

export function SupplierSheet({ visible, onClose, editing }: Props) {
  const { t } = useTheme();
  const upsert = useUpsertSupplier();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [terms, setTerms] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Prefill (or clear) each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setName(editing?.name ?? '');
      setPhone(editing?.phone ?? '');
      setCity(editing?.city ?? '');
      setTerms(editing?.terms ?? '');
      setError(null);
    }
  }, [visible, editing]);

  const phoneInvalid = !!phone.trim() && !isValidPhone(phone);
  const canSave = name.trim().length > 0 && isValidPhone(phone) && !upsert.isPending;

  async function onSave() {
    setError(null);
    try {
      await upsert.mutateAsync({
        id: editing?.supplier_id,
        name,
        phone,
        city,
        terms,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save supplier.');
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          {editing ? 'Edit supplier' : 'Add supplier'}
        </Text>

        <Input
          label="NAME"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Supplier / company name"
        />
        <View style={{ height: 12 }} />
        <Input
          label="PHONE"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="98XXXXXXXX"
          error={phoneInvalid ? 'Enter a valid 10-digit mobile number' : null}
        />
        <View style={{ height: 12 }} />
        <Input
          label="CITY (OPTIONAL)"
          value={city}
          onChangeText={setCity}
          autoCapitalize="words"
          placeholder="Rajkot"
        />
        <View style={{ height: 12 }} />
        <Input
          label="PAYMENT TERMS (OPTIONAL)"
          value={terms}
          onChangeText={setTerms}
          autoCapitalize="words"
          placeholder="e.g. Net 30, Advance"
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label={editing ? 'Save changes' : 'Add supplier'}
          onPress={onSave}
          disabled={!canSave}
          loading={upsert.isPending}
        />
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  // flex:1 lets the ScrollView claim the sheet's bounded height so the form
  // scrolls internally when the keyboard shrinks it (matches ProductSheet).
  scroll: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 16 },
  errBox: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderRadius: RADIUS.card,
  },
  errTxt: { fontSize: 12, lineHeight: 18 },
});
