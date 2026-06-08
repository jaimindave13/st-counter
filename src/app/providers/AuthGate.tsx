import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useSession } from '../../features/auth/api/useSession';
import { useTheme } from '../../theme/ThemeContext';
import LoginScreen from '../../screens/LoginScreen';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const { t } = useTheme();

  if (session.status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
        <ActivityIndicator color={t.ink} />
      </View>
    );
  }

  if (session.status === 'signedOut') {
    return <LoginScreen />;
  }

  return <>{children}</>;
}
