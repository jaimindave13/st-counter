import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet, Image,
  KeyboardAvoidingView, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { FONT, RADIUS } from '../theme/tokens';
import { useLogin } from '../features/auth/api/useLogin';
import { ScreenBackground, GlassCard } from '../design-system';

export default function LoginScreen() {
  const { t } = useTheme();
  const { login, loading, error } = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  async function onSubmit() {
    if (!canSubmit) return;
    await login(email, password);
    // useSession reacts to auth state change → AuthGate swaps in MainTabs
  }

  return (
    <ScreenBackground accent="home">
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
        <KeyboardAvoidingView
          // 'padding' on both platforms: shrinks the ScrollView when the
          // keyboard opens so the form overflows and becomes scrollable —
          // letting the user reach the Sign in button below the password.
          behavior="padding"
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.wrap}
            keyboardShouldPersistTaps="handled"
          >
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logo}
              resizeMode="cover"
            />
            <Text style={[styles.h1, { color: t.ink, fontFamily: FONT.display }]}>Counter</Text>
            <Text style={[styles.h2, { color: t.ink2, fontFamily: FONT.display }]}>sign in.</Text>
            <Text style={[styles.sub, { color: t.ink2, fontFamily: FONT.semi }]}>
              Shubham Tradelink · Rajkot
            </Text>

            <Field
              label="EMAIL"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              t={t}
            />

            <View style={{ height: 12 }} />

            <Field
              label="PASSWORD"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPw}
              autoCapitalize="none"
              autoComplete="password"
              t={t}
              right={
                <Pressable onPress={() => setShowPw(s => !s)}>
                  <Text style={{ color: t.ink3, fontFamily: FONT.bold, fontSize: 11 }}>
                    {showPw ? 'HIDE' : 'SHOW'}
                  </Text>
                </Pressable>
              }
            />

            {error ? (
              <Text style={[styles.err, { color: t.bad, fontFamily: FONT.semi }]}>{error}</Text>
            ) : (
              <View style={{ height: 18 }} />
            )}

            <Pressable
              onPress={onSubmit}
              disabled={!canSubmit}
              style={[
                styles.btn,
                { backgroundColor: t.btnBg, opacity: canSubmit ? 1 : 0.4 },
              ]}
            >
              <Text style={[styles.btnTxt, { color: t.btnFg, fontFamily: FONT.bold }]}>
                {loading ? 'Signing in…' : 'Sign in'}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
  autoComplete?: 'email' | 'password';
  right?: React.ReactNode;
  t: ReturnType<typeof useTheme>['t'];
};

function Field({ label, t, right, ...input }: FieldProps) {
  return (
    <GlassCard padding={0} radius={RADIUS.input}>
      <View style={styles.fieldInner}>
        <Text style={[styles.label, { color: t.ink3, fontFamily: FONT.bold }]}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            {...input}
            placeholderTextColor={t.ink3}
            style={[styles.input, { color: t.ink, fontFamily: FONT.semi }]}
          />
          {right}
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  logo: {
    width: 72, height: 72, borderRadius: 18,
    marginBottom: 24,
  },
  h1: { fontSize: 34, letterSpacing: -1 },
  h2: { fontSize: 34, letterSpacing: -1, marginBottom: 8 },
  sub: { fontSize: 13, marginBottom: 28 },
  fieldInner: { paddingHorizontal: 14, paddingVertical: 10 },
  label: { fontSize: 9, letterSpacing: 1, marginBottom: 4 },
  input: { fontSize: 15, paddingVertical: 4, flex: 1 },
  err: { fontSize: 12, marginTop: 10, marginBottom: 10 },
  btn: {
    height: 54, borderRadius: RADIUS.btn,
    alignItems: 'center', justifyContent: 'center', marginTop: 4,
  },
  btnTxt: { fontSize: 15 },
});
