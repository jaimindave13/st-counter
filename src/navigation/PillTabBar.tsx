import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { FONT, RADIUS } from '../theme/tokens';
import { HomeIcon, BoxIcon, ShieldIcon, MenuIcon, PlusIcon } from '../icons/TabIcons';
import { haptic } from '../lib/haptics';
import { PILL_BOTTOM_GAP } from './tabBar';

const ICONS: Record<string, React.FC<{ size?: number; color: string }>> = {
  Home: HomeIcon, Inventory: BoxIcon, Warranty: ShieldIcon, More: MenuIcon,
};

const LABELS: Record<string, string> = {
  Home: 'Home', Inventory: 'Stock', Warranty: 'Warranty', More: 'More',
};

export function PillTabBar({ state, navigation }: BottomTabBarProps) {
  const { t, dark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: insets.bottom + PILL_BOTTOM_GAP }]}
    >
      <BlurView
        intensity={80}
        tint={dark ? 'dark' : 'light'}
        style={[styles.pill, { backgroundColor: t.pillBg, borderColor: t.glassBrd }]}
      >
        <LinearGradient
          pointerEvents="none"
          colors={
            dark
              ? ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)']
              : ['rgba(255,255,255,0.40)', 'rgba(255,255,255,0)']
          }
          style={[StyleSheet.absoluteFill, { borderRadius: RADIUS.pill, height: '55%' }]}
        />
        <LinearGradient
          pointerEvents="none"
          colors={[
            'rgba(255,255,255,0)',
            dark ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.80)',
            'rgba(255,255,255,0)',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ position: 'absolute', top: 0, left: 24, right: 24, height: 1 }}
        />

        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const Icon = ICONS[route.name];
          if (!Icon) return null;
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const ev = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !ev.defaultPrevented) {
                  haptic.tap();
                  navigation.navigate(route.name);
                }
              }}
              style={[
                styles.tab,
                focused && { backgroundColor: t.btnBg },
              ]}
            >
              <Icon size={20} color={focused ? t.btnFg : t.ink3} />
              {focused && (
                <Text style={[styles.label, { color: t.btnFg, fontFamily: FONT.bold }]}>
                  {LABELS[route.name]}
                </Text>
              )}
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => navigation.getParent()?.navigate('NewSale')}
          style={[styles.fab, { backgroundColor: t.btnBg }]}
        >
          <PlusIcon size={20} color={t.btnFg} />
        </Pressable>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute', left: 0, right: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    padding: 6, paddingLeft: 8, borderRadius: RADIUS.pill,
    borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 24, shadowOffset: { width: 0, height: 16 },
    gap: 4,
  },
  tab: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    height: 38, paddingHorizontal: 12, borderRadius: RADIUS.pill, gap: 6,
  },
  label: { fontSize: 13, letterSpacing: 0.2 },
  fab: {
    width: 38, height: 38, borderRadius: 100,
    alignItems: 'center', justifyContent: 'center', marginLeft: 4,
  },
});
