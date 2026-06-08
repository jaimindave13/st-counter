import React, { useRef } from 'react';
import {
  View, Pressable, Animated, StyleSheet,
  ViewStyle, StyleProp, GestureResponderEvent,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  padding?: number;
  highlight?: boolean;
  onPress?: (e: GestureResponderEvent) => void;
  /** Backdrop blur strength (0–100). Default 40 reads as frosted glass. */
  intensity?: number;
};

/**
 * Frosted glass card. Stacks four layers inside a real backdrop BlurView:
 *   1. Translucent tint    — sets the glass body colour
 *   2. Specular top sheen  — soft white-to-transparent gradient
 *   3. Top edge highlight  — 1px horizontal sheen for the "rim of pane" look
 *   4. Press sweep         — diagonal highlight that travels across on tap
 *                            (only mounted when `onPress` is given)
 */
export function GlassCard({
  children, style, radius = 16, padding = 14,
  highlight, onPress, intensity = 40,
}: Props) {
  const { t, dark } = useTheme();

  const sweep = useRef(new Animated.Value(0)).current;
  const runSweep = () => {
    sweep.setValue(0);
    Animated.timing(sweep, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = (e: GestureResponderEvent) => {
    runSweep();
    onPress?.(e);
  };

  const sweepX = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-160, 480],
  });

  const card = (
    <BlurView
      intensity={intensity}
      tint={dark ? 'dark' : 'light'}
      style={{
        backgroundColor: highlight ? t.glassHigh : t.glass,
        borderColor: t.glassBrd,
        borderWidth: 1,
        borderRadius: radius,
        padding,
        overflow: 'hidden',
        alignSelf: 'stretch',
      }}
    >
      <LinearGradient
        pointerEvents="none"
        colors={
          dark
            ? ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)']
            : ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0)']
        }
        style={[
          StyleSheet.absoluteFill,
          { height: '40%', borderTopLeftRadius: radius, borderTopRightRadius: radius },
        ]}
      />

      <LinearGradient
        pointerEvents="none"
        colors={[
          'rgba(255,255,255,0)',
          dark ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.85)',
          'rgba(255,255,255,0)',
        ]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1 }}
      />

      {onPress && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0, bottom: 0,
            width: 90,
            transform: [{ translateX: sweepX }, { skewX: '-20deg' }],
          }}
        >
          <LinearGradient
            colors={[
              'rgba(255,255,255,0)',
              dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.55)',
              'rgba(255,255,255,0)',
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}

      {children}
    </BlurView>
  );

  if (onPress) {
    return (
      <Pressable onPress={handlePress} style={style}>
        {card}
      </Pressable>
    );
  }

  return <View style={style}>{card}</View>;
}
