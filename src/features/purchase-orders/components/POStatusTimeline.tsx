import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';
import type { POStatus } from '../types';

const STEPS: { key: POStatus; label: string }[] = [
  { key: 'pending', label: 'PENDING' },
  { key: 'in_transit', label: 'IN TRANSIT' },
  { key: 'received', label: 'RECEIVED' },
];

// Three connected circles: completed (green ✓), current (filled + dot), future
// (muted). Not rendered for cancelled POs (the detail screen shows a banner).
export function POStatusTimeline({ status }: { status: POStatus }) {
  const { t } = useTheme();
  const currentIndex = STEPS.findIndex((s) => s.key === status);

  return (
    <View style={styles.row}>
      {STEPS.map((step, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        const circleBg = done ? t.good : current ? t.ink : t.glassBrd2;
        const lineBg = i < currentIndex ? t.good : t.glassBrd2;
        return (
          <React.Fragment key={step.key}>
            <View style={styles.stepCol}>
              <View style={[styles.circle, { backgroundColor: circleBg }]}>
                {done ? (
                  <Text style={[styles.check, { color: t.bg, fontFamily: FONT.bold }]}>✓</Text>
                ) : current ? (
                  <View style={[styles.dot, { backgroundColor: t.bg }]} />
                ) : null}
              </View>
              <Text
                style={[
                  styles.label,
                  { color: done || current ? t.ink2 : t.ink3, fontFamily: FONT.bold },
                ]}
              >
                {step.label}
              </Text>
            </View>
            {i < STEPS.length - 1 && <View style={[styles.line, { backgroundColor: lineBg }]} />}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  stepCol: { alignItems: 'center', width: 78 },
  circle: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  check: { fontSize: 15, lineHeight: 17 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { fontSize: 8, letterSpacing: 0.8, marginTop: 8, textAlign: 'center' },
  line: { flex: 1, height: 2, marginTop: 14, borderRadius: 1 },
});
