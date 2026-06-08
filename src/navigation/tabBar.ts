import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Geometry of the floating pill nav, shared by PillTabBar and content padding so
// the two can't drift. With edge-to-edge enabled (Android 15 / SDK 54) the app
// draws behind the system bars, so everything below is offset by the bottom
// safe-area inset — large on 3-button-nav phones, ~0 on gesture-nav phones.

// Gap between the OS navigation bar (bottom inset) and the bottom of the pill.
export const PILL_BOTTOM_GAP = 14;

// Approx visual height of the pill, plus breathing room above it for content.
const PILL_HEIGHT = 50;
const CONTENT_BREATHING = 56;

// Bottom padding a scroll/list needs so its last row clears the floating pill on
// every device (gesture-nav and 3-button-nav alike).
export function useTabBarClearance(): number {
  const insets = useSafeAreaInsets();
  return insets.bottom + PILL_BOTTOM_GAP + PILL_HEIGHT + CONTENT_BREATHING;
}
