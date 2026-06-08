import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

type Props = { width: number | string; height: number; radius?: number };

// Pulsing placeholder block. Opacity loops 0.35 ↔ 0.75 so a loading screen
// shimmers instead of flashing empty/zero values.
export function Skeleton({ width, height, radius = 6 }: Props) {
  const { t } = useTheme();
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.75, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        width: width as number,
        height,
        borderRadius: radius,
        backgroundColor: t.glassHigh,
        opacity,
      }}
    />
  );
}
