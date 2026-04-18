import React, { useEffect } from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import { LargeTitle, Body, Caption } from '../../components/ui/Typography';
import { PrimaryButton } from '../../components/ui/Button';
import { useAppTheme } from '../../hooks/useAppTheme';
import { router } from 'expo-router';
import Animated, { 
  FadeInDown, FadeIn, ZoomIn,
  useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, Easing 
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

function FloatingOrb({ delay, size, top, left, color }: { delay: number; size: number; top: number; left: number; color: string }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0.12);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-15, { duration: 3000 + delay, easing: Easing.inOut(Easing.ease) }),
        withTiming(15, { duration: 3000 + delay, easing: Easing.inOut(Easing.ease) })
      ), -1, true
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 2000 + delay }),
        withTiming(0.08, { duration: 2000 + delay })
      ), -1, true
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[{
      position: 'absolute', top, left,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color,
    }, style]} />
  );
}

export default function OnboardingWelcome() {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Floating ambient orbs */}
      <FloatingOrb delay={0} size={180} top={-40} left={-60} color="#000" />
      <FloatingOrb delay={500} size={120} top={200} left={width - 80} color="#F59E0B" />
      <FloatingOrb delay={1000} size={100} top={500} left={-30} color="#6366F1" />

      <View style={[styles.content, { paddingTop: insets.top + 60 }]}>
        {/* Logo Orb */}
        <Animated.View entering={ZoomIn.duration(600).springify()} style={[styles.logoOrb, { backgroundColor: theme.ringBackground }]}>
          <Text style={styles.logoEmoji}>💡</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(200).springify()}>
          <LargeTitle style={[styles.title, { color: theme.text }]}>Clarity</LargeTitle>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(600).delay(400).springify()}>
          <Body style={[styles.subtitle, { color: theme.textMuted }]}>
            Turn your daily chaos into weekly clarity.{'\n'}Log raw thoughts, and let AI find the patterns you can't see.
          </Body>
        </Animated.View>

        {/* Feature pills */}
        <Animated.View entering={FadeInDown.duration(500).delay(600)} style={styles.pillsRow}>
          <View style={[styles.pill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={styles.pillEmoji}>🧠</Text>
            <Caption style={[styles.pillText, { color: theme.text }]}>Daily Vault</Caption>
          </View>
          <View style={[styles.pill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={styles.pillEmoji}>✨</Text>
            <Caption style={[styles.pillText, { color: theme.text }]}>Weekly Synthesis</Caption>
          </View>
          <View style={[styles.pill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={styles.pillEmoji}>⚡</Text>
            <Caption style={[styles.pillText, { color: theme.text }]}>Instant Clarify</Caption>
          </View>
        </Animated.View>
      </View>

      <Animated.View entering={FadeIn.duration(800).delay(800)} style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <PrimaryButton title="Let's Begin" onPress={() => router.push('/onboarding/questions')} />
        <Caption style={styles.footerCaption}>Takes about 3 minutes</Caption>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background, overflow: 'hidden' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  
  logoOrb: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
  },
  logoEmoji: { fontSize: 48 },

  title: { textAlign: 'center', marginBottom: 16, fontSize: 52, fontWeight: '800', letterSpacing: -2 },
  subtitle: { textAlign: 'center', marginHorizontal: 12, fontSize: 17, lineHeight: 26 },

  pillsRow: { flexDirection: 'row', marginTop: 40, gap: 10 },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 1,
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  pillEmoji: { fontSize: 16, marginRight: 6 },
  pillText: { fontSize: 12, fontWeight: '600' },

  footer: { paddingHorizontal: 24 },
  footerCaption: { textAlign: 'center', color: AppTheme.textMuted, marginTop: 12, fontSize: 13 },
});
