import React from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { FONT, RADIUS } from '../../theme/tokens';
import { useSyncStatus } from './SyncProvider';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Compact status strip — only visible when the queue is non-empty.
// Lives at the top of the dashboard.
export function SyncBanner() {
  const { t } = useTheme();
  const { pending, failed, syncing, syncNow } = useSyncStatus();

  if (pending === 0 && failed === 0) return null;

  const accent = failed > 0 ? t.bad : t.warn;

  const message =
    failed > 0 && pending > 0
      ? `${plural(failed, 'sale')} failed · ${pending} waiting`
      : failed > 0
        ? `${plural(failed, 'sale')} failed to sync`
        : `${plural(pending, 'sale')} waiting to sync`;

  return (
    <Pressable
      onPress={syncNow}
      disabled={syncing}
      style={({ pressed }) => [
        styles.wrap,
        {
          backgroundColor: t.glass,
          borderColor: accent,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <Text style={[styles.msg, { color: t.ink, fontFamily: FONT.semi }]} numberOfLines={1}>
        {message}
      </Text>
      {syncing ? (
        <ActivityIndicator size="small" color={t.ink3} />
      ) : (
        <Text style={[styles.action, { color: accent, fontFamily: FONT.bold }]}>
          {failed > 0 && pending === 0 ? 'REVIEW' : 'RETRY'}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    marginBottom: 16,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  msg: { fontSize: 12, flex: 1 },
  action: { fontSize: 10, letterSpacing: 1 },
});
