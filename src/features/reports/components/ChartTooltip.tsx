import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../../theme/ThemeContext';
import { FONT } from '../../../theme/tokens';

export type TooltipLine = { label: string; value: string; accent?: boolean };

type Props = {
  title: string;
  lines: TooltipLine[];
  actionLabel?: string;
  onAction?: () => void;
  // `floating` = frosted translucent box that overlays the bars (the 7-day
  // chart); otherwise a solid box (the line-chart pointer label).
  floating?: boolean;
};

export function ChartTooltip({ title, lines, actionLabel, onAction, floating }: Props) {
  const { t, dark } = useTheme();

  const content = (
    <>
      <Text style={[styles.title, { color: t.ink3, fontFamily: FONT.bold }]}>{title}</Text>
      {lines.map((l) => (
        <View key={l.label} style={styles.row}>
          <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>{l.label}</Text>
          <Text style={[styles.value, { color: l.accent ? t.good : t.ink, fontFamily: FONT.mono }]}>
            {l.value}
          </Text>
        </View>
      ))}
      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={6} style={styles.action}>
          <Text style={[styles.actionTxt, { color: t.ink2, fontFamily: FONT.bold }]}>
            {actionLabel} ›
          </Text>
        </Pressable>
      )}
    </>
  );

  if (floating) {
    // Frosted glass: bars stay faintly visible through the box, but a ~0.8
    // tint keeps the text readable.
    return (
      <BlurView
        intensity={28}
        tint={dark ? 'dark' : 'light'}
        style={[
          styles.box,
          styles.floating,
          {
            backgroundColor: dark ? 'rgba(15,15,26,0.78)' : 'rgba(245,245,245,0.82)',
            borderColor: t.glassBrd,
          },
        ]}
      >
        {content}
      </BlurView>
    );
  }

  return (
    <View style={[styles.box, { backgroundColor: t.bg2, borderColor: t.glassBrd }]}>{content}</View>
  );
}

const styles = StyleSheet.create({
  box: {
    minWidth: 132,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  // BlurView needs overflow hidden to clip the blur to the rounded corners.
  floating: { overflow: 'hidden' },
  title: { fontSize: 9, letterSpacing: 0.8, marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 14, marginTop: 3 },
  label: { fontSize: 9, letterSpacing: 0.6 },
  value: { fontSize: 12, letterSpacing: -0.2 },
  action: { marginTop: 8 },
  actionTxt: { fontSize: 9, letterSpacing: 0.8 },
});
