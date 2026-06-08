import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';

type Props = {
  step: 1 | 2 | 3 | 4;
  onClose: () => void;
};

const TITLES = ['Cart', 'Customer', 'Payment', 'Done'];

export function StepHeader({ step, onClose }: Props) {
  const { t } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.step, { color: t.ink3, fontFamily: FONT.bold }]}>
          STEP {step} OF 4
        </Text>
        <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
          {TITLES[step - 1]}
        </Text>
      </View>
      {step < 4 && (
        <Pressable
          onPress={onClose}
          hitSlop={16}
          style={[styles.closeBtn, { borderColor: t.glassBrd }]}
        >
          <Text style={[styles.closeX, { color: t.ink2, fontFamily: FONT.bold }]}>✕</Text>
        </Pressable>
      )}
      <View style={styles.progressRow}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i <= step ? t.btnBg : t.glassBrd,
                width: i === step ? 22 : 6,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, position: 'relative' },
  step: { fontSize: 10, letterSpacing: 1.2 },
  title: { fontSize: 28, letterSpacing: -0.8, marginTop: 2 },
  closeBtn: {
    position: 'absolute',
    right: 20,
    top: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeX: { fontSize: 14 },
  progressRow: { flexDirection: 'row', gap: 6, marginTop: 14, alignItems: 'center' },
  dot: { height: 6, borderRadius: 3 },
});
