import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS } from '../../theme/tokens';

type Variant = 'primary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label, onPress, variant = 'primary', size = 'md',
  disabled, loading, style,
}: Props) {
  const { t } = useTheme();

  const bg =
    variant === 'primary' ? t.btnBg :
    variant === 'danger'  ? 'transparent' :
                            'transparent';
  const fg =
    variant === 'primary' ? t.btnFg :
    variant === 'danger'  ? t.bad :
                            t.ink;
  const border =
    variant === 'ghost'   ? t.glassBrd :
    variant === 'danger'  ? t.bad :
                            'transparent';

  const height = size === 'sm' ? 40 : 54;
  const fontSize = size === 'sm' ? 13 : 15;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: variant === 'primary' ? 0 : 1,
          height,
          opacity: (disabled || loading) ? 0.4 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={[styles.label, { color: fg, fontFamily: FONT.bold, fontSize }]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.btn,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  label: { letterSpacing: 0.1 },
});
