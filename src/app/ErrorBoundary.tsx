import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONT, RADIUS } from '../theme/tokens';

// Rendered when a render-time error escapes a screen. Lives inside
// ThemeProvider, so it is free to use the theme.
function ErrorFallback({ onReset }: { onReset: () => void }) {
  const { t } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: t.bg }]}>
      <Text style={[styles.icon, { color: t.bad }]}>⚠</Text>
      <Text style={[styles.title, { color: t.ink, fontFamily: FONT.display }]}>
        Something went wrong
      </Text>
      <Text style={[styles.sub, { color: t.ink3, fontFamily: FONT.body }]}>
        The app hit an unexpected error. Tap below to try again — your
        saved data is safe.
      </Text>
      <Pressable
        onPress={onReset}
        style={({ pressed }) => [
          styles.btn,
          { backgroundColor: t.btnBg, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={[styles.btnTxt, { color: t.btnFg, fontFamily: FONT.bold }]}>
          Try again
        </Text>
      </Pressable>
    </View>
  );
}

type Props = { children: React.ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Surfaces in the dev console; this is where a crash reporter
    // (Sentry, etc.) would be notified in production.
    console.error('Uncaught render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return <ErrorFallback onReset={() => this.setState({ error: null })} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  icon: { fontSize: 44, marginBottom: 16 },
  title: { fontSize: 22, letterSpacing: -0.5, textAlign: 'center' },
  sub: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  btn: {
    height: 50,
    borderRadius: RADIUS.btn,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  btnTxt: { fontSize: 15 },
});
