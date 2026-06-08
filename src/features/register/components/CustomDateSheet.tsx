import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT, RADIUS } from '../../../theme/tokens';
import { Sheet, Button } from '../../../design-system';
import { isoFromDate, todayISO } from '../lib/period';
import type { CustomRange } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  initial: CustomRange | null;
  onApply: (range: CustomRange) => void;
};

function parseISO(iso: string): Date {
  // 'YYYY-MM-DD' → local midnight Date (no UTC drift).
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function fmtDate(iso: string): string {
  const d = parseISO(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function defaultRange(): CustomRange {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 6);
  return { from: isoFromDate(from), to: isoFromDate(to) };
}

export function CustomDateSheet({ visible, onClose, initial, onApply }: Props) {
  const { t } = useTheme();
  const [range, setRange] = useState<CustomRange>(initial ?? defaultRange());
  const [picking, setPicking] = useState<'from' | 'to' | null>(null);

  useEffect(() => {
    if (visible) {
      setRange(initial ?? defaultRange());
      setPicking(null);
    }
  }, [visible, initial]);

  const valid = range.from <= range.to && range.to <= todayISO();

  function onPickerChange(_e: DateTimePickerEvent, picked?: Date) {
    const which = picking;
    setPicking(null); // closes the Android dialog
    if (!picked || !which) return;
    const iso = isoFromDate(picked);
    if (which === 'from') {
      // Bump `to` forward if user picks a from-date past it.
      setRange((r) => ({ from: iso, to: r.to < iso ? iso : r.to }));
    } else {
      setRange((r) => ({ from: r.from, to: iso }));
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.body}>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          Custom range
        </Text>

        <DateButton
          label="FROM"
          value={fmtDate(range.from)}
          onPress={() => setPicking('from')}
        />
        <View style={{ height: 12 }} />
        <DateButton
          label="TO"
          value={fmtDate(range.to)}
          onPress={() => setPicking('to')}
        />

        {!valid && (
          <Text style={[styles.warn, { color: t.warn, fontFamily: FONT.semi }]}>
            {range.from > range.to
              ? 'From must be on or before To.'
              : "To can't be in the future."}
          </Text>
        )}

        <View style={{ height: 18 }} />
        <Button
          label="Apply"
          disabled={!valid}
          onPress={() => {
            onApply(range);
            onClose();
          }}
        />

        {picking && (
          <DateTimePicker
            value={parseISO(picking === 'from' ? range.from : range.to)}
            mode="date"
            // 'default' shows the native dialog on Android.
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            maximumDate={new Date()}
            onChange={onPickerChange}
          />
        )}
      </View>
    </Sheet>
  );
}

function DateButton({
  label, value, onPress,
}: { label: string; value: string; onPress: () => void }) {
  const { t } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      android_ripple={null}
      style={({ pressed }) => [
        styles.dateBtn,
        {
          backgroundColor: t.glass,
          borderColor: t.glassBrd,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={[styles.dateLabel, { color: t.ink3, fontFamily: FONT.bold }]}>
        {label}
      </Text>
      <Text style={[styles.dateValue, { color: t.ink, fontFamily: FONT.mono }]}>
        {value}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 22, letterSpacing: -0.6, marginBottom: 16 },
  dateBtn: {
    padding: 14,
    borderWidth: 1,
    borderRadius: RADIUS.card,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  dateLabel: { fontSize: 10, letterSpacing: 1.2 },
  dateValue: { fontSize: 15, letterSpacing: -0.2 },
  warn: { fontSize: 12, marginTop: 12, textAlign: 'center' },
});
