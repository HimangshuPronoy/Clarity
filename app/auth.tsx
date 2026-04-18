import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';
import { Title, Body, LargeTitle } from '../components/ui/Typography';
import { PrimaryButton } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { supabase } from '../lib/supabase';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useAppStore } from '../store/useAppStore';

export default function AuthScreen() {
  const theme = useAppTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function signIn() {
    if (!email || !password) return Alert.alert('Oops', 'Please fill in both fields.');
    setLoading(true);
    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      // Clear local store and let AuthProvider hydrate it if they have cloud data.
      // If they don't have cloud data (e.g. didn't finish onboarding), this ensures they go to /onboarding
      const meta = data.user?.user_metadata;
      if (!meta?.hasCompletedOnboarding) {
        useAppStore.getState().resetOnboarding();
      }
      router.replace('/');
    }
    setLoading(false);
  }

  async function signUp() {
    if (!email || !password) return Alert.alert('Oops', 'Please fill in both fields.');
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      // Always reset the local store for a brand new account!
      useAppStore.getState().resetOnboarding();
      Alert.alert('Success', 'Check your email to confirm your account!');
    }
    setLoading(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.centerBox}>
          
          <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.header}>
            <LargeTitle style={[styles.title, { color: theme.text }]}>Clarity</LargeTitle>
            <Body style={[styles.subtitle, { color: theme.textMuted }]}>Find your focus, execute your strategy.</Body>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(600).delay(100).springify()} style={styles.form}>
            <InputField
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              containerStyle={styles.inputContainer}
            />
            <View style={{ height: 16 }} />
            <InputField
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              containerStyle={styles.inputContainer}
            />
          </Animated.View>

          <Animated.View entering={FadeIn.duration(800).delay(200)}>
            <PrimaryButton title="Sign In" onPress={signIn} loading={loading} />
            <View style={{ height: 16 }} />
            <PrimaryButton title="Sign Up" onPress={signUp} loading={loading} variant="ghost" />
          </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background },
  centerBox: { flex: 1, justifyContent: 'center', padding: 32, paddingBottom: 60 },
  header: { alignItems: 'center', marginBottom: 48 },
  title: { fontSize: 48, fontWeight: '800', textAlign: 'center', letterSpacing: -1 },
  subtitle: { marginTop: 12, fontSize: 17, color: AppTheme.textMuted, textAlign: 'center' },
  form: { marginBottom: 32 },
  inputContainer: {
    backgroundColor: '#FFFFFF', 
  },
});
