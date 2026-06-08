import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type ViewStyle,
} from 'react-native';

// Screen-level keyboard avoidance for non-sheet screens.
//
// On Android the activity's `softwareKeyboardLayoutMode: 'pan'` (set in
// app.json) pans the focused input into view, so the KAV is intentionally
// a no-op there. On iOS there is no pan mode, so it pads for the keyboard.
export function KeyboardAvoider({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <KeyboardAvoidingView
      style={[styles.fill, style]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
