import React, { useState } from 'react';
import {
  View, TextInput, Text, StyleSheet, ViewStyle, StyleProp, TextInputProps,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS } from '../../theme/tokens';

type Props = TextInputProps & {
  label?: string;
  error?: string | null;
  right?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

export function Input({ label, error, right, containerStyle, onFocus, onBlur, ...rest }: Props) {
  const { t } = useTheme();
  const [focused, setFocused] = useState(false);
  const hasError = !!error;

  return (
    <View style={containerStyle}>
      <View
        style={[
          styles.field,
          {
            backgroundColor: focused ? t.inputFocus : t.glass,
            borderColor: hasError ? t.bad : focused ? t.inputFocusBrd : t.glassBrd,
          },
        ]}
      >
        {label && (
          <Text style={[styles.label, { color: focused ? t.ink2 : t.ink3, fontFamily: FONT.bold }]}>
            {label}
          </Text>
        )}
        <View style={styles.row}>
          <TextInput
            {...rest}
            placeholderTextColor={t.ink3}
            style={[styles.input, { color: t.ink, fontFamily: FONT.semi }, rest.style]}
            onFocus={(e) => { setFocused(true); onFocus?.(e); }}
            onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          />
          {right}
        </View>
      </View>
      {hasError && (
        <Text style={[styles.err, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    borderRadius: RADIUS.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  label: { fontSize: 9, letterSpacing: 1, marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  input: { fontSize: 15, paddingVertical: 4, flex: 1 },
  err: { fontSize: 11, marginTop: 6, marginLeft: 4 },
});
