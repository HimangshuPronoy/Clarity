import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { AuthProvider } from '../providers/AuthProvider';

export const unstable_settings = {
  anchor: '(tabs)',
};

import { useAppTheme } from '../hooks/useAppTheme';

export default function RootLayout() {
  const theme = useAppTheme();
  
  return (
    <AuthProvider>
      <Stack screenOptions={{ 
        headerShown: false, 
        animation: 'fade',
        contentStyle: { backgroundColor: theme.background }
      }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
      <StatusBar style={theme.background === '#000000' || theme.primary === '#FFFFFF' ? 'light' : 'dark'} />
    </AuthProvider>
  );
}
