import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Text, Dimensions, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Body, Caption, Title, LargeTitle } from '../../components/ui/Typography';
import { PrimaryButton } from '../../components/ui/Button';
import { InputField } from '../../components/ui/InputField';
import Animated, { 
  FadeInRight, FadeOutLeft, FadeInDown, FadeIn, FadeOut,
  useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, runOnJS,
  interpolate, interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

const QUESTIONS = [
  { text: "What should we call you?", emoji: "👋", placeholder: "Your name...", hint: "We'll personalize everything for you." },
  { text: "What's been weighing on your mind lately?", emoji: "🌪️", placeholder: "Work stress, relationship issues, feeling stuck...", hint: "No filter needed — be raw." },
  { text: "What's your biggest dream right now?", emoji: "🎯", placeholder: "Launch my startup, get fit, learn a new skill...", hint: "Think big. No judgement here." },
  { text: "Why does this matter to you?", emoji: "❤️‍🔥", placeholder: "Freedom, my family, proving myself...", hint: "This is your fuel." },
  { text: "How many hours per week can you invest?", emoji: "⏳", placeholder: "5 hours, 10 hours, 20 hours...", hint: "Be honest. We'll maximize every minute." },
  { text: "What's the #1 thing blocking you?", emoji: "🧱", placeholder: "Procrastination, lack of knowledge, fear...", hint: "Name the enemy to defeat it." },
  { text: "Where do you see yourself once you've done it?", emoji: "🔮", placeholder: "Financial freedom, inner peace, proud of myself...", hint: "Paint your future self." },
  { text: "What's the smallest first step you could take?", emoji: "🪜", placeholder: "Open my laptop, make one call, write 100 words...", hint: "Tiny is powerful." },
  { text: "Who's in your corner?", emoji: "🤝", placeholder: "A friend, a mentor, my partner, nobody yet...", hint: "Accountability = acceleration." },
  { text: "What habit will you sacrifice?", emoji: "📱", placeholder: "Doomscrolling, Netflix binging, sleeping in...", hint: "Trade comfort for progress." },
];

// ─── Commitment Hold Button ────────────────────────────────
function CommitmentHold({ onComplete }: { onComplete: () => void }) {
  const theme = useAppTheme();
  const progress = useSharedValue(0);
  const [holding, setHolding] = useState(false);
  const [completed, setCompleted] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTime = useRef(0);

  const HOLD_DURATION = 5000; // 5 seconds

  const handlePressIn = () => {
    setHolding(true);
    startTime.current = Date.now();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    holdTimer.current = setInterval(() => {
      const elapsed = Date.now() - startTime.current;
      const rawProgress = Math.min(elapsed / HOLD_DURATION, 1);
      progress.value = withTiming(rawProgress, { duration: 50 });

      // Haptic ticks at 20%, 40%, 60%, 80%
      if (rawProgress > 0.2 && rawProgress < 0.22) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (rawProgress > 0.4 && rawProgress < 0.42) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (rawProgress > 0.6 && rawProgress < 0.62) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (rawProgress > 0.8 && rawProgress < 0.82) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      if (rawProgress >= 1) {
        clearInterval(holdTimer.current!);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setCompleted(true);
        setHolding(false);
        onComplete();
      }
    }, 50);
  };

  const handlePressOut = () => {
    if (completed) return;
    setHolding(false);
    if (holdTimer.current) clearInterval(holdTimer.current);
    progress.value = withSpring(0, { damping: 15 });
  };

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
    backgroundColor: interpolateColor(
      progress.value,
      [0, 0.5, 1],
      [theme.textMuted, theme.primary, theme.success]
    ),
  }));

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(progress.value, [0, 0.5, 1], [1, 1.02, 1.05]) }],
  }));

  const textOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.9, 1], [1, 0.5, 0]),
  }));

  const checkOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.95, 1], [0, 0, 1]),
  }));

  if (completed) {
    return (
      <Animated.View entering={FadeIn.duration(400)} style={commitStyles.completedContainer}>
        <Text style={commitStyles.completedEmoji}>🔥</Text>
        <Title style={commitStyles.completedText}>You're committed.</Title>
        <Body style={commitStyles.completedSub}>Let's build your strategy.</Body>
      </Animated.View>
    );
  }

  return (
    <View style={commitStyles.wrapper}>
      <Animated.View style={scaleStyle}>
        <TouchableOpacity
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
          style={commitStyles.holdButton}
        >
          {/* Fill bar */}
          <Animated.View style={[commitStyles.holdFill, fillStyle]} />
          
          {/* Text overlay */}
          <Animated.View style={[commitStyles.holdTextContainer, textOpacity]}>
            <Text style={commitStyles.holdEmoji}>🫵</Text>
            <Title style={commitStyles.holdText}>
              {holding ? 'Keep holding...' : 'Hold to Commit'}
            </Title>
            <Caption style={commitStyles.holdHint}>Press & hold for 5 seconds</Caption>
          </Animated.View>

          {/* Completed check overlay */}
          <Animated.View style={[commitStyles.holdTextContainer, checkOpacity]}>
            <Text style={commitStyles.completedEmoji}>✅</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      {/* Progress dots */}
      <View style={commitStyles.dotsRow}>
        {[1, 2, 3, 4, 5].map(i => {
          const dotFilled = (progress.value >= i / 5);
          return (
            <View key={i} style={[commitStyles.dot, { backgroundColor: theme.border }, holding && { backgroundColor: theme.primary, opacity: 0.3 }]} />
          );
        })}
      </View>
    </View>
  );
}

const commitStyles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  holdButton: {
    width: width - 48,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'transparent', // controlled below
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  holdFill: {
    position: 'absolute',
    left: 0, top: 0, bottom: 0,
    borderRadius: 22,
  },
  holdTextContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  holdEmoji: { fontSize: 20, marginBottom: 2 },
  holdText: { fontSize: 18, fontWeight: '800', color: AppTheme.text },
  holdHint: { fontSize: 12, color: AppTheme.textMuted, marginTop: 2 },
  dotsRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: AppTheme.border },
  completedContainer: { alignItems: 'center', paddingVertical: 24 },
  completedEmoji: { fontSize: 48, marginBottom: 12 },
  completedText: { fontSize: 28, fontWeight: '800' },
  completedSub: { color: AppTheme.textMuted, marginTop: 4 },
});


// ─── Main Questions Screen ─────────────────────────────────
export default function Questions() {
  const theme = useAppTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(QUESTIONS.length).fill(''));
  const [commitmentDone, setCommitmentDone] = useState(false);

  // After the last question, show commitment screen
  const isLastQuestion = currentIndex === QUESTIONS.length - 1;
  const isCommitmentPhase = currentIndex === QUESTIONS.length; // One past the last question

  const handleNext = () => {
    if (answers[currentIndex].trim() === '') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentIndex(prev => prev + 1);
  };

  const handleCommitmentComplete = () => {
    setCommitmentDone(true);
    setTimeout(() => {
      router.push({ pathname: '/onboarding/generating', params: { answers: JSON.stringify(answers) } });
    }, 1500);
  };

  const handleTextChange = (text: string) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = text;
    setAnswers(newAnswers);
  };

  const totalSteps = QUESTIONS.length + 1; // +1 for the commitment phase

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.topSection}>
            {/* Progress Bar */}
            <View style={styles.header}>
              <View style={[styles.progressBar, { backgroundColor: theme.ringBackground }]}>
                <Animated.View style={[styles.progressFill, { backgroundColor: theme.primary, width: `${((currentIndex + 1) / totalSteps) * 100}%` }]} />
              </View>
              <Caption style={[styles.progressText, { color: theme.textMuted }]}>
                {isCommitmentPhase ? 'Final Step' : `${currentIndex + 1} of ${QUESTIONS.length}`}
              </Caption>
            </View>

            {/* Question or Commitment */}
            {isCommitmentPhase ? (
              <Animated.View 
                key="commitment"
                entering={FadeInRight.duration(400)}
                style={styles.commitContent}
              >
                <Text style={styles.commitEmoji}>🚀</Text>
                <Text style={styles.commitTitle}>One last thing.</Text>
                <Body style={styles.commitSubtitle}>
                  This isn't just an app.{'\n'}This is a pact with yourself.
                </Body>
                <View style={{ marginTop: 40 }}>
                  <CommitmentHold onComplete={handleCommitmentComplete} />
                </View>
              </Animated.View>
            ) : (
              <Animated.View 
                key={currentIndex} 
                entering={FadeInRight.duration(400)} 
                exiting={FadeOutLeft.duration(300)}
                style={styles.content}
              >
                <View style={[styles.emojiContainer, { backgroundColor: theme.ringBackground }]}>
                  <Text style={styles.emoji}>{QUESTIONS[currentIndex].emoji}</Text>
                </View>
                <Text style={[styles.questionText, { color: theme.text }]}>{QUESTIONS[currentIndex].text}</Text>
                
                {/* Hint text */}
                <Animated.View entering={FadeIn.duration(400).delay(200)}>
                  <Body style={[styles.hintText, { color: theme.textMuted }]}>{QUESTIONS[currentIndex].hint}</Body>
                </Animated.View>

                <InputField 
                  value={answers[currentIndex]}
                  onChangeText={handleTextChange}
                  placeholder={QUESTIONS[currentIndex].placeholder}
                  multiline
                  autoFocus
                />
              </Animated.View>
            )}
          </View>
          
          {/* Footer — only show buttons during question phase */}
          {!isCommitmentPhase && (
            <Animated.View entering={FadeIn} style={styles.footer}>
              {currentIndex > 0 && (
                <TouchableOpacity 
                  onPress={() => { setCurrentIndex(prev => prev - 1); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                  style={[styles.backButton, { backgroundColor: theme.ringBackground }]}
                >
                  <Title style={[styles.backText, { color: theme.textMuted }]}>← Back</Title>
                </TouchableOpacity>
              )}
              <View style={{height: 12}} />
              <PrimaryButton 
                title={isLastQuestion ? "I'm Ready →" : "Continue →"}
                onPress={handleNext} 
                loading={false}
              />
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 12, justifyContent: 'space-between' },
  topSection: { flex: 1 },
  
  // Header / progress
  header: { marginTop: 10, alignItems: 'center' },
  progressBar: { height: 6, width: '100%', backgroundColor: '#F3F4F6', borderRadius: 3, marginBottom: 12 },
  progressFill: { height: 6, backgroundColor: AppTheme.primary, borderRadius: 3 },
  progressText: { color: '#8E8E93', fontWeight: '600', fontSize: 13 },
  
  // Question content
  content: { marginTop: 40 },
  emojiContainer: {
    marginBottom: 18,
    alignSelf: 'flex-start',
    width: 72, height: 72, borderRadius: 24,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center', alignItems: 'center',
  },
  emoji: { fontSize: 36 },
  questionText: { 
    marginBottom: 12, 
    fontSize: 30, 
    fontWeight: '800',
    color: '#000000',
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  hintText: {
    fontSize: 15,
    marginBottom: 28,
    lineHeight: 22,
    fontStyle: 'italic',
  },

  // Commitment phase
  commitContent: { marginTop: 60, alignItems: 'center' },
  commitEmoji: { fontSize: 72, marginBottom: 20 },
  commitTitle: {
    fontSize: 34, fontWeight: '800',
    letterSpacing: -1, textAlign: 'center',
  },
  commitSubtitle: {
    fontSize: 18, textAlign: 'center',
    marginTop: 8, lineHeight: 26,
  },

  // Footer
  footer: { paddingBottom: 10, marginTop: 40 },
  backButton: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: AppTheme.ringBackground,
  },
  backText: { fontSize: 16, color: AppTheme.textMuted, fontWeight: '600' },
});
