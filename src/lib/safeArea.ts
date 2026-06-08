import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Bottom padding for a fixed action-bar footer (the Next / Place PO / Save
// button row) so it clears the OS navigation bar — large on 3-button-nav
// phones, ~0 on gesture-nav. With edge-to-edge enabled (Android 15 / SDK 54)
// the footer otherwise draws under the OS Back/Home/Recent buttons. Keeps a
// sensible minimum so screens look unchanged where there's no system bar.
export function useFooterPadding(base = 20): number {
  const insets = useSafeAreaInsets();
  return Math.max(base, insets.bottom + 12);
}
