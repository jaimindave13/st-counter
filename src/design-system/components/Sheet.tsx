import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Modal, View, Animated, Easing, Pressable, StyleSheet,
  Keyboard, useWindowDimensions, PanResponder,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

const SHEET_RADIUS = 24;
const DISMISS_DY = 120;       // px dragged past resting → dismiss on release
const DISMISS_VY = 0.6;       // velocity (px/ms) → dismiss even if dy is short
const TOP_INSET_FRAC = 0.08;  // sheet starts 8% from the top of the screen
const KB_DELAY = 30;          // ms — let the keyboard's own animation finish
const KB_DURATION = 200;      // ms — bottom-inset animation

export function Sheet({ visible, onClose, children }: Props) {
  const { t, dark } = useTheme();
  const { height } = useWindowDimensions();
  const translateY = useRef(new Animated.Value(height)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  // Animated bottom inset — the sheet's bottom edge rises above the
  // keyboard when it shows, and drops back when it hides. Animating
  // `bottom` (not transform) gives the "top fixed, bottom moves" geometry.
  const bottomInset = useRef(new Animated.Value(0)).current;
  const prevVisible = useRef(visible);
  const kbTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Delayed keyboard-driven shrink/expand. The 30ms gap lets the keyboard
  // finish its own slide before we start reorganising the sheet.
  //   • On show: by the time we animate, the sheet's bottom edge is
  //     already hidden behind the keyboard, so the bottom-inset animation
  //     is invisible (purely a layout reorg).
  //   • On hide: keyboard is already fully gone, so the expansion plays
  //     cleanly as the sheet's bottom edge moves back down.
  const scheduleKbAnim = useCallback((target: number) => {
    if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
    kbTimerRef.current = setTimeout(() => {
      Animated.timing(bottomInset, {
        toValue: target,
        duration: KB_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false, // layout prop, runs on JS thread
      }).start();
    }, KB_DELAY);
  }, [bottomInset]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      scheduleKbAnim(e.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      scheduleKbAnim(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
      if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
    };
  }, [scheduleKbAnim]);

  useEffect(() => {
    const wasVisible = prevVisible.current;
    if (visible && !wasVisible) {
      // Fresh open — reset drag and keyboard offsets so the slide-in
      // starts from a clean position.
      dragY.setValue(0);
      bottomInset.setValue(0);
    } else if (!visible && wasVisible) {
      // Closing — dismiss the keyboard so it doesn't linger after the
      // sheet has slid off.
      Keyboard.dismiss();
    }
    prevVisible.current = visible;

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: visible ? 0 : height,
        duration: visible ? 250 : 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: visible ? 0.5 : 0,
        duration: visible ? 220 : 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, height, translateY, dragY, opacity, bottomInset]);

  // Swipe-down-to-dismiss. PanResponder is attached only to the drag-handle
  // area so the form below (scroll views, text inputs) keeps normal touch
  // behavior — no conflicts with vertical scroll inside the sheet.
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderMove: (_e, g) => {
          if (g.dy > 0) dragY.setValue(g.dy);
        },
        onPanResponderRelease: (_e, g) => {
          const shouldClose = g.dy > DISMISS_DY || g.vy > DISMISS_VY;
          if (shouldClose) {
            Animated.timing(dragY, {
              toValue: height,
              duration: 180,
              useNativeDriver: true,
            }).start(() => {
              onClose();
            });
          } else {
            Animated.spring(dragY, {
              toValue: 0,
              useNativeDriver: true,
              bounciness: 6,
              speed: 14,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 6,
          }).start();
        },
      }),
    [dragY, height, onClose],
  );

  const sheetBg = dark ? 'rgba(15,15,26,0.78)' : 'rgba(245,245,245,0.82)';
  const topInset = height * TOP_INSET_FRAC;

  return (
    <Modal
      transparent
      visible={visible}
      onRequestClose={onClose}
      animationType="none"
      statusBarTranslucent
    >
      <View style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity }]}
          pointerEvents={visible ? 'auto' : 'none'}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        {/* Outer shell: absolute-positioned. top is fixed; bottom animates
            with the keyboard. Layout prop animation → JS-driven, runs on
            the JS thread (which is why it's split from the transform). */}
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.sheetShell,
            { top: topInset, bottom: bottomInset },
          ]}
        >
          {/* Inner: native-driven open/close translate + swipe-drag.
              Separating native and JS animations onto different nodes is
              required — mixing them on the same Animated.View errors. */}
          <Animated.View
            style={[
              styles.shadow,
              styles.flex1,
              { transform: [{ translateY: Animated.add(translateY, dragY) }] },
            ]}
          >
            <BlurView
              intensity={50}
              tint={dark ? 'dark' : 'light'}
              style={[styles.sheet, styles.flex1, { backgroundColor: sheetBg, borderColor: t.glassBrd }]}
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
                  {
                    height: '35%',
                    borderTopLeftRadius: SHEET_RADIUS,
                    borderTopRightRadius: SHEET_RADIUS,
                  },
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

              <View style={styles.handleArea} {...panResponder.panHandlers}>
                <View style={[styles.handle, { backgroundColor: t.ink3 }]} />
              </View>
              {children}
            </BlurView>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Absolute shell pinned with top (static) and bottom (animated).
  sheetShell: { position: 'absolute', left: 0, right: 0 },
  flex1: { flex: 1 },
  // Shadow lives on the outer wrapper because BlurView uses overflow:hidden
  // to clip the sheen gradients, which would also clip the shadow.
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.20,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: -20 },
  },
  sheet: {
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    borderTopWidth: 1,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  // Generous invisible touch area around the visible handle so the
  // swipe-to-dismiss gesture is easy to catch with a thumb.
  handleArea: {
    width: '100%',
    paddingTop: 14, paddingBottom: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  handle: {
    width: 40, height: 4, borderRadius: 2, opacity: 0.4,
  },
});
