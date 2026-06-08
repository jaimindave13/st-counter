import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { useTheme } from '../../theme/ThemeContext';
import { FONT } from '../../theme/tokens';

type ChipBarProps = {
  children: React.ReactNode;      // the chips (Pills)
  trailing?: React.ReactNode;     // fixed control pinned right (e.g. <SortPill/>)
};

/**
 * A horizontally-scrollable chip row with a right-edge alpha fade (chips go
 * transparent before the trailing control — no colour seam against the orb),
 * plus an optional fixed `trailing` slot. Canonical app-wide filter-chip row;
 * pair with <FadeEdges> on the list below so the chip→list fade is consistent
 * everywhere and built alongside the chips by construction.
 */
export function ChipBar({ children, trailing }: ChipBarProps) {
  return (
    <View style={styles.row}>
      {/* The mask erases the chips at the right edge, revealing the orb behind. */}
      <MaskedView
        style={styles.chipsWrap}
        maskElement={
          <LinearGradient
            colors={['#000', '#000', 'transparent']}
            locations={[0, 0.82, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        }
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chips}
        >
          {children}
        </ScrollView>
      </MaskedView>

      {trailing != null && <View style={styles.trailing}>{trailing}</View>}
    </View>
  );
}

type SortPillProps = {
  label: string;
  onPress: () => void;
};

/**
 * The ↕ sort-cycle pill that sits at the right of a <ChipBar>. Identical across
 * every list screen — extracted so the styling stays in lock-step.
 */
export function SortPill({ label, onPress }: SortPillProps) {
  const { t } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.sortBtn, { backgroundColor: t.glass, borderColor: t.glassBrd }]}
    >
      <Text style={[styles.sortTxt, { color: t.ink2, fontFamily: FONT.bold }]}>↕ {label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  // MaskedView host. Definite height (MaskedView needs one) + minWidth:0 so this
  // flex child shrinks below the ScrollView's intrinsic content width.
  chipsWrap: { flex: 1, minWidth: 0, height: 60 },
  chipsScroll: { height: 60 },
  chips: { paddingLeft: 20, paddingRight: 16, paddingVertical: 14, gap: 8, alignItems: 'center' },
  trailing: { marginRight: 20 },
  sortBtn: {
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 0,
    shadowOpacity: 0,
  },
  sortTxt: {
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.4,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
