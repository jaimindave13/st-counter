import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Sheet, Input, Button } from '../../../design-system';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import { SerialScanner } from '../../scanner';
import { useLogReplacement } from '../api/useLogReplacement';
import { REASON_LABEL, fmtDate } from '../lib/warrantyHelpers';
import type { WarrantyReason } from '../types';

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export type ReplacementTarget = {
  warrantyId: string;
  productLabel: string;   // e.g. "Amaron Pro Hi-Life"
  currentSerial: string;  // the battery being replaced
};

type Props = {
  visible: boolean;
  onClose: () => void;
  target: ReplacementTarget | null;
};

const REASONS: WarrantyReason[] = ['dead_cell', 'low_backup', 'salt_corrosion', 'other'];

export function LogReplacementSheet({ visible, onClose, target }: Props) {
  const { t } = useTheme();
  const mut = useLogReplacement();
  const [serial, setSerial] = useState('');
  const [reason, setReason] = useState<WarrantyReason>('dead_cell');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(toISO(new Date()));
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    if (visible) {
      setSerial('');
      setReason('dead_cell');
      setNote('');
      setDate(toISO(new Date()));
      setError(null);
    }
  }, [visible]);

  function onPickDate(_e: DateTimePickerEvent, picked?: Date) {
    setPicking(false);
    if (picked) setDate(toISO(picked));
  }

  async function onSubmit() {
    if (!target) return;
    setError(null);
    const s = serial.trim().toUpperCase();
    if (s.length < 4) return setError('Enter the replacement battery serial.');
    if (reason === 'other' && !note.trim()) return setError('Add a note describing the reason.');
    try {
      await mut.mutateAsync({
        warrantyId: target.warrantyId,
        replacementSerial: s,
        reason,
        reasonNote: note.trim() || null,
        claimedOn: date,
      });
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          Log replacement
        </Text>
        {target && (
          <>
            <Text style={[styles.sub, { color: t.ink2, fontFamily: FONT.semi }]}>
              {target.productLabel}
            </Text>
            <Text style={[styles.failed, { color: t.ink3, fontFamily: FONT.body }]}>
              Failed battery: {target.currentSerial}
            </Text>
          </>
        )}

        <View style={{ height: 14 }} />

        <Input
          label="REPLACEMENT SERIAL"
          value={serial}
          onChangeText={setSerial}
          placeholder="Scan or type"
          autoCapitalize="characters"
          autoCorrect={false}
          right={
            <Pressable onPress={() => setScannerOpen(true)} hitSlop={8}>
              <Text style={{ color: t.ink2, fontFamily: FONT.bold, fontSize: 11 }}>SCAN</Text>
            </Pressable>
          }
        />

        <View style={{ height: 16 }} />
        <Text style={[styles.fieldLabel, { color: t.ink3, fontFamily: FONT.bold }]}>REASON</Text>
        <View style={styles.reasonRow}>
          {REASONS.map((r) => {
            const selected = r === reason;
            return (
              <Pressable
                key={r}
                onPress={() => setReason(r)}
                style={[
                  styles.reasonPill,
                  {
                    backgroundColor: selected ? t.btnBg : t.glass,
                    borderColor: selected ? t.btnBg : t.glassBrd,
                  },
                ]}
              >
                <Text style={{ color: selected ? t.btnFg : t.ink2, fontFamily: FONT.bold, fontSize: 12 }}>
                  {REASON_LABEL[r]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {reason === 'other' && (
          <>
            <View style={{ height: 12 }} />
            <Input
              label="NOTE"
              value={note}
              onChangeText={setNote}
              placeholder="Describe the issue"
              autoCapitalize="sentences"
            />
          </>
        )}

        <View style={{ height: 16 }} />
        <Text style={[styles.fieldLabel, { color: t.ink3, fontFamily: FONT.bold }]}>DATE</Text>
        <Pressable
          onPress={() => setPicking(true)}
          style={({ pressed }) => [
            styles.dateBtn,
            { backgroundColor: t.glass, borderColor: t.glassBrd, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.dateValue, { color: t.ink, fontFamily: FONT.mono }]}>
            {fmtDate(date)}
          </Text>
          <Text style={{ color: t.ink3, fontFamily: FONT.bold, fontSize: 11 }}>CHANGE</Text>
        </Pressable>

        {picking && (
          <DateTimePicker
            value={parseISO(date)}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={new Date()}
            onChange={onPickDate}
          />
        )}

        {error && (
          <Text style={[styles.err, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
        )}

        <View style={{ height: 18 }} />
        <Button label="Log replacement" onPress={onSubmit} loading={mut.isPending} />
        <View style={{ height: 10 }} />
        <Button label="Cancel" variant="ghost" onPress={onClose} />
      </ScrollView>

      <SerialScanner
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onResult={(s) => setSerial(s)}
        title="Scan replacement battery"
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, letterSpacing: -0.5, marginBottom: 4 },
  sub: { fontSize: 14, marginBottom: 2 },
  failed: { fontSize: 12 },
  fieldLabel: { fontSize: 9, letterSpacing: 1, marginBottom: 8 },
  reasonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reasonPill: {
    height: 34, borderRadius: 17, borderWidth: 1, paddingHorizontal: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  dateBtn: {
    height: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  dateValue: { fontSize: 15, letterSpacing: -0.2 },
  err: { fontSize: 12, marginTop: 12 },
});
