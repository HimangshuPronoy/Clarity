import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import { View, ActivityIndicator } from 'react-native';
import { AppTheme } from '../constants/Colors';
import { useAuth } from '../providers/AuthProvider';

export default function Index() {
  const { user, loading } = useAuth();
  const hasCompletedOnboarding = useAppStore(state => state.hasCompletedOnboarding);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    useAppStore.persist.onFinishHydration(() => setIsHydrated(true));
    if (useAppStore.persist.hasHydrated()) {
       setIsHydrated(true);
    }
  }, []);

  if (!isHydrated || loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: AppTheme.background }}>
        <ActivityIndicator size="large" color={AppTheme.primary} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/auth" />;
  }

  if (hasCompletedOnboarding) {
    return <Redirect href="/(tabs)" />;
  } else {
    return <Redirect href="/onboarding" />;
  }
}
