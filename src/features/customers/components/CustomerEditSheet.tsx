import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../theme/tokens';
import { Sheet, Input, Button } from '../../../design-system';
import { isValidPhone } from '../../../lib/phone';
import { useUpdateCustomer } from '../api/useUpdateCustomer';
import type { CustomerStats } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  customer: CustomerStats;
};

export function CustomerEditSheet({ visible, onClose, customer }: Props) {
  const { t } = useTheme();
  const update = useUpdateCustomer();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Prefill each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setName(customer.name);
      setPhone(customer.phone);
      setVehicle(customer.vehicle ?? '');
      setVehicleNumber(customer.vehicle_number ?? '');
      setNotes(customer.notes ?? '');
      setError(null);
    }
  }, [visible, customer]);

  const phoneInvalid = !!phone.trim() && !isValidPhone(phone);
  const canSave = name.trim().length > 0 && isValidPhone(phone) && !update.isPending;

  async function onSave() {
    setError(null);
    try {
      await update.mutateAsync({
        id: customer.customer_id,
        name,
        phone,
        vehicle,
        vehicle_number: vehicleNumber,
        notes,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save customer.');
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          Edit customer
        </Text>

        <Input
          label="NAME"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Customer's name"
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
          label="VEHICLE (OPTIONAL)"
          value={vehicle}
          onChangeText={setVehicle}
          autoCapitalize="words"
          placeholder="e.g. Bolero, Activa"
        />
        <View style={{ height: 12 }} />
        <Input
          label="VEHICLE NUMBER (OPTIONAL)"
          value={vehicleNumber}
          onChangeText={setVehicleNumber}
          autoCapitalize="characters"
          placeholder="GJ-03-AB-1234"
        />
        <View style={{ height: 12 }} />
        <Input
          label="NOTES (OPTIONAL)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Anything to remember"
        />

        {error && (
          <View style={[styles.errBox, { backgroundColor: t.badBg, borderColor: t.bad }]}>
            <Text style={[styles.errTxt, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
          </View>
        )}

        <View style={{ height: 18 }} />
        <Button
          label="Save changes"
          onPress={onSave}
          disabled={!canSave}
          loading={update.isPending}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 16 },
  errBox: {
    marginTop: 14,
    padding: 12,
    borderWidth: 1,
    borderRadius: RADIUS.card,
  },
  errTxt: { fontSize: 12, lineHeight: 18 },
});
