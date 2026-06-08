import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ReadonlyArray<Edge>;
  padded?: boolean;
};

export function Screen({ children, style, edges = ['top'], padded = false }: Props) {
  // Transparent so the persistent ScreenBackground orbs show through on tab
  // screens. Stack-pushed screens sit on the navigator's navy contentStyle.
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={edges}>
      <View style={[styles.root, padded && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { paddingHorizontal: 20, paddingTop: 12 },
});
