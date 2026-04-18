import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Modal, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Title, Body, LargeTitle } from '../../components/ui/Typography';
import { Surface } from '../../components/ui/Surface';
import { useAppTheme } from '../../hooks/useAppTheme';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence, Easing, runOnJS } from 'react-native-reanimated';
import { generateUnblockerStep } from '../../lib/gemini';
import { useAppStore } from '../../store/useAppStore';
import { Sparkles, X } from 'lucide-react-native';

export default function ZenScreen() {
  const theme = useAppTheme();
  const { unblockTask } = useLocalSearchParams<{ unblockTask?: string }>();
  const [unblockerData, setUnblockerData] = useState<{ microTask: string, empathyText: string } | null>(null);
  const [loadingUnblocker, setLoadingUnblocker] = useState(false);
  const [breathingText, setBreathingText] = useState('Inhale');

  const addXp = useAppStore(state => state.addXp);
  const logFocusSession = useAppStore(state => state.logFocusSession);

  const scale = useSharedValue(1);

  useEffect(() => {
    // 4-7-8 Breathing Technique: 4s inhale, 7s hold, 8s exhale
    scale.value = withRepeat(
      withSequence(
        withTiming(1.5, { duration: 4000, easing: Easing.inOut(Easing.ease) }, () => runOnJS(setBreathingText)('Hold')),
        withTiming(1.5, { duration: 7000 }, () => runOnJS(setBreathingText)('Exhale')),
        withTiming(1, { duration: 8000, easing: Easing.inOut(Easing.ease) }, () => runOnJS(setBreathingText)('Inhale'))
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const [focusTime, setFocusTime] = useState(25 * 60);
  const [isFocusing, setIsFocusing] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isFocusing && focusTime > 0) {
      interval = setInterval(() => setFocusTime(t => t - 1), 1000);
    } else if (focusTime === 0 && isFocusing) {
      setIsFocusing(false);
      addXp(50);
      logFocusSession(25);
      import('expo-haptics').then(Haptics => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Focus Session Complete! 🚀", "You earned +50 XP.", [{ text: "Awesome" }]);
      });
    }
    return () => clearInterval(interval);
  }, [isFocusing, focusTime]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (unblockTask) {
      setLoadingUnblocker(true);
      setFocusTime(25 * 60);
      setIsFocusing(false);
      generateUnblockerStep(unblockTask).then((data) => {
        setUnblockerData(data);
        setLoadingUnblocker(false);
      }).catch((e) => {
        console.error(e);
        setLoadingUnblocker(false);
      });
    }
  }, [unblockTask]);

  return (
    <View style={styles.container}>
      <View style={[styles.centerBox, { backgroundColor: theme.background }]}>
        <LargeTitle style={[styles.title, { color: theme.text }]}>Breathe.</LargeTitle>
        <Body style={[styles.subtitle, { color: theme.textMuted }]}>Let go of the overwhelm.</Body>

        <Animated.View style={[styles.zenCircle, { backgroundColor: theme.ringBackground, shadowColor: theme.primary }, animatedStyle]}>
          <Title style={[styles.zenText, { color: theme.primary }]}>{breathingText}</Title>
        </Animated.View>
      </View>

      {/* AI Unblocker Modal */}
      <Modal visible={!!unblockTask} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <Surface style={[styles.modalCard, { backgroundColor: theme.surface }]}>
            <TouchableOpacity onPress={() => { router.setParams({ unblockTask: undefined }); setUnblockerData(null); }} style={styles.closeBtn}>
              <X color={theme.textMuted} size={24} />
            </TouchableOpacity>

            <View style={styles.modalHeader}>
              <Sparkles color={theme.accent} size={28} style={{ marginRight: 12 }} />
              <Title style={[styles.modalTitle, { color: theme.text }]}>AI Unblocker</Title>
            </View>

            {loadingUnblocker ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Body style={{ marginTop: 16, color: theme.textMuted }}>Diagnosing friction...</Body>
              </View>
            ) : unblockerData ? (
              <View style={styles.resultBox}>
                {!isFocusing ? (
                  <>
                    <Body style={[styles.empathyText, { color: theme.textMuted }]}>"{unblockerData.empathyText}"</Body>
                    <Title style={{ marginTop: 24, marginBottom: 8, fontSize: 18, color: theme.text }}>Your 5-Minute Micro-Step:</Title>
                    <View style={[styles.microTaskBox, { backgroundColor: theme.ringBackground }]}>
                      <Body style={{ fontSize: 18, color: theme.primary, fontWeight: '600' }}>
                        {unblockerData.microTask}
                      </Body>
                    </View>
                    <View style={{ flex: 1, justifyContent: 'flex-end', marginTop: 32 }}>
                      <TouchableOpacity onPress={() => setIsFocusing(true)} style={styles.focusButton}>
                        <Body style={styles.focusButtonText}>START FOCUS SESSION</Body>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <View style={styles.timerContainer}>
                    <Title style={[styles.timerSubText, { color: theme.textMuted }]}>Focusing on:</Title>
                    <View style={[styles.microTaskBox, { backgroundColor: theme.ringBackground }]}>
                      <Body style={{ fontSize: 16, color: theme.primary, fontWeight: '600', textAlign: 'center' }}>
                        {unblockerData.microTask}
                      </Body>
                    </View>
                    <LargeTitle style={[styles.timerText, { color: theme.text }]}>{formatTime(focusTime)}</LargeTitle>
                    <TouchableOpacity onPress={() => setIsFocusing(false)} style={[styles.focusButton, { backgroundColor: '#EF4444' }]}>
                      <Body style={styles.focusButtonText}>{focusTime === 0 ? "DONE" : "STOP SESSION"}</Body>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ) : null}
          </Surface>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, marginTop: -40 },
  title: { fontSize: 48, fontWeight: '800', textAlign: 'center' },
  subtitle: { marginTop: 12, fontSize: 18, color: AppTheme.textMuted, textAlign: 'center', marginBottom: 80 },
  zenCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: AppTheme.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  zenText: {
    fontSize: 24,
    color: AppTheme.primary,
  },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 32, minHeight: 400 },
  closeBtn: { position: 'absolute', top: 24, right: 24, zIndex: 10 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 32 },
  modalTitle: { fontSize: 28 },
  loaderBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  resultBox: { flex: 1 },
  empathyText: { fontSize: 18, fontStyle: 'italic', color: AppTheme.textMuted, lineHeight: 26 },
  microTaskBox: { backgroundColor: AppTheme.ringBackground, padding: 20, borderRadius: 16, marginTop: 12 },
  focusButton: { backgroundColor: '#F59E0B', paddingVertical: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4 },
  focusButtonText: { color: '#FFF', fontWeight: '800', fontSize: 16, letterSpacing: 1 },
  timerContainer: { flex: 1, justifyContent: 'center', alignItems: 'stretch' },
  timerText: { fontSize: 80, fontWeight: '800', color: AppTheme.text, marginVertical: 40, fontVariant: ['tabular-nums'], textAlign: 'center' },
  timerSubText: { fontSize: 16, color: AppTheme.textMuted, textAlign: 'center', marginBottom: 12 },
});
