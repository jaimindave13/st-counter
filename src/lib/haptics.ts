import * as Haptics from 'expo-haptics';

// Thin wrapper so call sites stay terse and failures (e.g. simulators
// without a haptics engine) never throw.
export const haptic = {
  success: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  warning: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}),
  error: () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
  tap: () => Haptics.selectionAsync().catch(() => {}),
};
