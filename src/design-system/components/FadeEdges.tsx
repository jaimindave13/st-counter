import React from 'react';
import { StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Wraps a scrolling list in a top + bottom alpha fade so rows dissolve into the
 * chip row above and the floating nav below — true alpha (the foreground is
 * erased), so the orb background shows through with no colour seam.
 *
 * Canonical app-wide list-edge fade: pair it with <ChipBar> so every chip-backed
 * list reads identically. Defaults to flex:1; pass `style` to override.
 */
export function FadeEdges({ children, style }: Props) {
  return (
    <MaskedView
      style={[styles.fill, style]}
      maskElement={
        <LinearGradient
          colors={['transparent', '#000', '#000', 'transparent']}
          locations={[0, 0.035, 0.93, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      }
    >
      {children}
    </MaskedView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
