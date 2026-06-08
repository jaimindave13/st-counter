import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { isValidPhone } from '../../../lib/phone';
import { useUpsertMechanic } from '../api/useUpsertMechanic';
import type { MechanicBalance } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  editing: MechanicBalance | null;
};

export function MechanicSheet({ visible, onClose, editing }: Props) {
  const { t } = useTheme();
  const upsert = useUpsertMechanic();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Prefill (or clear) each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setName(editing?.name ?? '');
      setPhone(editing?.phone ?? '');
      setShopName(editing?.shop_name ?? '');
      setError(null);
    }
  }, [visible, editing]);

  const phoneInvalid = !!phone.trim() && !isValidPhone(phone);
  const canSave = name.trim().length > 0 && isValidPhone(phone) && !upsert.isPending;

  async function onSave() {
    setError(null);
    try {
      await upsert.mutateAsync({
        id: editing?.mechanic_id,
        name,
        phone,
        shop_name: shopName,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save mechanic.');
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
          {editing ? 'Edit mechanic' : 'Add mechanic'}
        </Text>

        <Input
          label="NAME"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Mechanic's name"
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
          label="GARAGE / SHOP NAME (OPTIONAL)"
          value={shopName}
          onChangeText={setShopName}
          autoCapitalize="words"
          placeholder="Where they work"
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label={editing ? 'Save changes' : 'Add mechanic'}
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
