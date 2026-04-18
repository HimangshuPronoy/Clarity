import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, Dimensions, Text } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Title, Body, LargeTitle, Caption } from '../../components/ui/Typography';
import { generateStrategy } from '../../lib/gemini';
import { useAppStore } from '../../store/useAppStore';
import Animated, { 
  FadeIn, FadeInDown, FadeOut,
  useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, withSpring, Easing,
  interpolate,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const LOADING_STEPS = [
  { text: "Reading your mind...", emoji: "🧠" },
  { text: "Analyzing your chaos...", emoji: "🌪️" },
  { text: "Finding hidden patterns...", emoji: "🔍" },
  { text: "Building your milestones...", emoji: "🏔️" },
  { text: "Crafting daily targets...", emoji: "🎯" },
  { text: "Finalizing your strategy...", emoji: "⚡" },
];

// ── Pulsing Core Animation ──
function PulsingCore() {
  const theme = useAppTheme();
  const scale1 = useSharedValue(1);
  const scale2 = useSharedValue(1);
  const scale3 = useSharedValue(1);

  useEffect(() => {
    scale1.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ), -1, true
    );
    scale2.value = withRepeat(
      withSequence(
        withTiming(1.6, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) })
      ), -1, true
    );
    scale3.value = withRepeat(
      withSequence(
        withTiming(1.8, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ), -1, true
    );
  }, []);

  const ring1 = useAnimatedStyle(() => ({
    transform: [{ scale: scale1.value }],
    opacity: interpolate(scale1.value, [1, 1.4], [0.3, 0.05]),
  }));
  const ring2 = useAnimatedStyle(() => ({
    transform: [{ scale: scale2.value }],
    opacity: interpolate(scale2.value, [1, 1.6], [0.2, 0.03]),
  }));
  const ring3 = useAnimatedStyle(() => ({
    transform: [{ scale: scale3.value }],
    opacity: interpolate(scale3.value, [1, 1.8], [0.15, 0.02]),
  }));

  return (
    <View style={coreStyles.container}>
      <Animated.View style={[coreStyles.ring, coreStyles.ring3, { borderColor: theme.primary }, ring3]} />
      <Animated.View style={[coreStyles.ring, coreStyles.ring2, { borderColor: theme.primary }, ring2]} />
      <Animated.View style={[coreStyles.ring, coreStyles.ring1, { borderColor: theme.primary }, ring1]} />
      <View style={[coreStyles.core, { backgroundColor: theme.primary, shadowColor: theme.primary }]}>
        <Text style={coreStyles.coreEmoji}>💡</Text>
      </View>
    </View>
  );
}

const coreStyles = StyleSheet.create({
  container: { width: 200, height: 200, justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 2, borderColor: AppTheme.primary },
  ring1: { width: 140, height: 140 },
  ring2: { width: 170, height: 170 },
  ring3: { width: 200, height: 200 },
  core: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: AppTheme.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: AppTheme.primary, shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
  },
  coreEmoji: { fontSize: 36 },
});


export default function Generating() {
  const theme = useAppTheme();
  const { answers } = useLocalSearchParams();
  const setOnboardingCompleted = useAppStore(state => state.setOnboardingCompleted);
  const [activeStep, setActiveStep] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(prev => {
        if (prev < LOADING_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchStrategy() {
      try {
        const parsedAnswers = JSON.parse(answers as string);
        const strategy = await generateStrategy(parsedAnswers);
        
        setTimeout(() => {
          setActiveStep(LOADING_STEPS.length - 1);
          setTimeout(() => {
            setOnboardingCompleted(parsedAnswers, strategy);
            router.replace('/(tabs)');
          }, 800);
        }, 1000);
        
      } catch (error) {
        console.error("Failed to generate strategy:", error);
        Alert.alert("Generation Failed", "We couldn't connect to the AI engine. Please try again later.", [
          { text: "Go Back", onPress: () => router.back() }
        ]);
      }
    }
    
    if (answers) {
      fetchStrategy();
    }
  }, [answers]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background }]}>
      {/* Animated pulsing core */}
      <PulsingCore />
      
      <Animated.View entering={FadeInDown.duration(600).springify()}>
        <LargeTitle style={[styles.title, { color: theme.text }]}>Crafting Your{'\n'}Strategy</LargeTitle>
      </Animated.View>
      
      {/* Steps checklist */}
      <View style={styles.checklist}>
        {LOADING_STEPS.map((step, index) => {
          const isPast = index < activeStep;
          const isActive = index === activeStep;
          const isPending = index > activeStep;
          
          return (
            <Animated.View 
              key={index} 
              entering={FadeInDown.duration(400).delay(index * 150)}
              style={[styles.checkItem, isPending && { opacity: 0.25 }]}
            >
              <View style={[styles.stepIcon, { backgroundColor: theme.ringBackground }, isPast && styles.stepIconDone, isActive && { backgroundColor: theme.primary, shadowColor: theme.primary, shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }]}>
                {isPast ? (
                  <Text style={styles.checkEmoji}>✓</Text>
                ) : (
                  <Text style={styles.stepEmoji}>{step.emoji}</Text>
                )}
              </View>
              <Title style={[
                styles.stepText, 
                isActive && { color: theme.text, fontWeight: '700' },
                isPast && { color: theme.textMuted },
              ]}>
                {step.text}
              </Title>
            </Animated.View>
          );
        })}
      </View>

      <Animated.View entering={FadeIn.duration(600).delay(800)}>
        <Caption style={[styles.footerHint, { color: theme.textMuted }]}>This usually takes 10–15 seconds</Caption>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 32,
  },
  title: { 
    marginBottom: 40,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -1,
    lineHeight: 38,
  },
  checklist: {
    width: '100%' as const,
    paddingHorizontal: 8,
  },
  checkItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
  },
  stepIcon: {
    width: 36, height: 36, borderRadius: 12,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginRight: 14,
  },
  stepIconDone: {
    backgroundColor: '#10B981',
  },
  stepEmoji: { fontSize: 16 },
  checkEmoji: { fontSize: 16, color: '#FFF', fontWeight: '800' },
  stepText: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  footerHint: {
    color: AppTheme.textMuted,
    marginTop: 32,
    fontSize: 13,
    textAlign: 'center',
  },
});
