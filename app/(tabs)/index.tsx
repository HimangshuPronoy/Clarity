import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, Text, Dimensions } from 'react-native';
import { AppTheme } from '../../constants/Colors';
import { Title, Body, LargeTitle, Caption } from '../../components/ui/Typography';
import { Surface } from '../../components/ui/Surface';
import { useAppStore } from '../../store/useAppStore';
import { useAppTheme } from '../../hooks/useAppTheme';
import { clarifyIdea, synthesizeWeeklyThoughts } from '../../lib/gemini';
import { Sparkles, Lightbulb, Zap, Archive, Brain, ChevronDown } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { 
  FadeIn, FadeInDown, FadeInUp, FadeOut, 
  useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, withDelay, withSpring,
  Easing, interpolateColor, interpolate,
  SlideInRight, SlideOutLeft, ZoomIn, Layout,
} from 'react-native-reanimated';
import { ThoughtConstellation, WeeklyActivityGrid, MindWave, ClarityMeter } from '../../components/ui/ClarityVisuals';

const { width } = Dimensions.get('window');

// ── Animated Orb component for the vault ──
function PulsingOrb({ size = 80, color = AppTheme.primary }: { size?: number; color?: string }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.15);
  
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ), -1, true
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.25, { duration: 2000 }),
        withTiming(0.1, { duration: 2000 })
      ), -1, true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color,
      position: 'absolute',
    }, animatedStyle]} />
  );
}

// VaultRing removed — replaced by ClarityMeter and ThoughtConstellation


export default function ClarityHome() {
  const theme = useAppTheme();
  
  const ideas = useAppStore(state => state.ideas) || [];
  const rawThoughts = useAppStore(state => state.rawThoughts) || [];
  const addIdea = useAppStore(state => state.addIdea);
  const addRawThought = useAppStore(state => state.addRawThought);
  const clearRawThoughts = useAppStore(state => state.clearRawThoughts);
  const name = useAppStore(state => state.onboardingAnswers[0] || 'there');
  
  const [currentInput, setCurrentInput] = useState('');
  const [isClarifying, setIsClarifying] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [showAllThoughts, setShowAllThoughts] = useState(false);
  const [justLogged, setJustLogged] = useState(false);

  const insets = useSafeAreaInsets();

  // Button pulse animation
  const synthPulse = useSharedValue(1);
  useEffect(() => {
    if (rawThoughts.length >= 2) {
      synthPulse.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
        ), -1, true
      );
    } else {
      synthPulse.value = withTiming(1);
    }
  }, [rawThoughts.length]);

  const synthPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: synthPulse.value }],
  }));

  const handleLogThought = () => {
    if (!currentInput.trim()) {
      Alert.alert("Empty Input", "Write something before logging!");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addRawThought(currentInput);
    setCurrentInput('');
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 2000);
  };

  const handleWeeklySynthesis = async () => {
    if (rawThoughts.length === 0) {
      Alert.alert("Vault Empty", "Log some daily thoughts before synthesizing the week.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsSynthesizing(true);

    try {
      const texts = rawThoughts.map(t => t.content);
      const clarifiedData = await synthesizeWeeklyThoughts(texts);
      
      const newIdea = {
        id: Math.random().toString(36).substring(7),
        rawInput: "Weekly Synthesis",
        clarifiedData,
        createdAt: new Date().toISOString()
      };

      addIdea(newIdea);
      clearRawThoughts();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      Alert.alert("Synthesis Failed", "Could not process your week right now.");
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleInstantClarify = async () => {
    if (!currentInput.trim()) {
      Alert.alert("No Idea?", "Please pour some thoughts before clarifying instantly.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsClarifying(true);

    try {
      const clarifiedData = await clarifyIdea(currentInput);
      
      const newIdea = {
        id: Math.random().toString(36).substring(7),
        rawInput: currentInput,
        clarifiedData,
        createdAt: new Date().toISOString()
      };

      addIdea(newIdea);
      setCurrentInput('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      Alert.alert("Clarification Failed", "Could not process your thoughts right now.");
    } finally {
      setIsClarifying(false);
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatRelativeDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const visibleThoughts = showAllThoughts ? rawThoughts : rawThoughts.slice(0, 3);

  return (
    <ScrollView 
      style={[{ flex: 1, backgroundColor: theme.background }]} 
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top + 10, 50), paddingBottom: insets.bottom + 100 }]} 
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* ═══════════ HEADER ═══════════ */}
      <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.header}>
        <View>
          <Body style={styles.greeting}>{getGreeting()},</Body>
          <LargeTitle style={styles.heroTitle}>{name}</LargeTitle>
        </View>
        <Animated.View entering={ZoomIn.duration(400).delay(300)}>
          <View style={[styles.clarityBadge, { backgroundColor: theme.ringBackground, shadowColor: theme.primary }]}>
            <Brain size={18} color={theme.text} />
          </View>
        </Animated.View>
      </Animated.View>

      {/* ═══════════ MIND WAVE + STATS ═══════════ */}
      <Animated.View entering={FadeIn.duration(800).delay(100)}>
        <Surface style={styles.mindCard}>
          <MindWave intensity={Math.min(rawThoughts.length / 5, 1)} />
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <LargeTitle style={styles.statNum}>{rawThoughts.length}</LargeTitle>
              <Caption style={styles.statLabel}>In the Vault</Caption>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <LargeTitle style={styles.statNum}>{ideas.length}</LargeTitle>
              <Caption style={styles.statLabel}>Concepts Born</Caption>
            </View>
          </View>
        </Surface>
      </Animated.View>

      {/* ═══════════ WEEKLY ACTIVITY GRID ═══════════ */}
      <Animated.View entering={FadeInDown.duration(500).delay(200)}>
        <Title style={[styles.sectionTitle, { marginTop: 8 }]}>This Week</Title>
        <Surface style={styles.gridCard}>
          <WeeklyActivityGrid rawThoughts={rawThoughts} />
        </Surface>
      </Animated.View>

      {/* ═══════════ DAILY INPUT ═══════════ */}
      <Animated.View entering={FadeInDown.duration(500).delay(300)}>
        <Title style={styles.sectionTitle}>What's on your mind?</Title>
        <Caption style={styles.sectionCaption}>Dump any idea, thought, or feeling. Raw is perfect.</Caption>
      </Animated.View>
      
      <Animated.View entering={FadeInUp.duration(600).delay(400)}>
        <Surface style={[styles.dumpCard, { backgroundColor: theme.surface }]}>
          <TextInput
            style={[styles.textInput, { color: theme.text }]}
            multiline
            placeholder="I've been thinking about starting a business... or maybe I should learn design..."
            placeholderTextColor={theme.textMuted}
            value={currentInput}
            onChangeText={setCurrentInput}
            editable={!isClarifying && !isSynthesizing}
          />
          <View style={styles.inputActionRow}>
            <TouchableOpacity style={[styles.instantButton, { backgroundColor: theme.ringBackground }]} onPress={handleInstantClarify} disabled={isClarifying || isSynthesizing}>
              {isClarifying ? <ActivityIndicator size="small" color={theme.primary} /> : <Zap size={16} color={theme.primary} style={{marginRight: 6}} />}
              {!isClarifying && <Text style={[styles.instantText, { color: theme.primary }]}>Instant</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={[styles.logButton, { backgroundColor: theme.text }]} onPress={handleLogThought} disabled={isClarifying || isSynthesizing}>
              <Archive size={16} color={theme.background} style={{marginRight: 6}} />
              <Text style={[styles.logText, { color: theme.background }]}>Log to Vault</Text>
            </TouchableOpacity>
          </View>
        </Surface>
      </Animated.View>

      {/* ═══════════ LOGGED CONFIRMATION ═══════════ */}
      {justLogged && (
        <Animated.View entering={FadeIn.duration(300)} exiting={FadeOut.duration(300)} style={styles.loggedBanner}>
          <Text style={styles.loggedText}>✓ Thought logged to the Vault</Text>
        </Animated.View>
      )}

      {/* ═══════════ THE VAULT ═══════════ */}
      <Animated.View entering={FadeInUp.duration(600).delay(500)}>
        <View style={styles.vaultCard}>
          {/* Pulsing orb behind the vault */}
          <View style={styles.vaultOrbContainer}>
            <PulsingOrb size={120} color={rawThoughts.length > 0 ? AppTheme.primary : AppTheme.ringBackground} />
          </View>
          
          <View style={styles.vaultHeader}>
            <View>
              <Title style={styles.vaultTitle}>The Vault</Title>
              <Caption style={styles.vaultSubtitle}>{rawThoughts.length} thoughts collected</Caption>
            </View>
          </View>

          {/* Clarity Meter — replaces the ring */}
          <ClarityMeter count={rawThoughts.length} />

          {rawThoughts.length === 0 ? (
            <Animated.View entering={FadeIn} style={styles.emptyVaultContainer}>
              <ThoughtConstellation count={0} />
              <Body style={styles.vaultEmpty}>Log daily thoughts and watch the constellation grow.</Body>
            </Animated.View>
          ) : (
            <>
              <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <ThoughtConstellation count={rawThoughts.length} />
              </View>
              {visibleThoughts.map((thought, i) => (
                <Animated.View 
                  key={thought.id} 
                  entering={SlideInRight.duration(300).delay(i * 80)} 
                  layout={Layout.springify()}
                  style={styles.thoughtItem}
                >
                  <View style={styles.thoughtTimeline}>
                    <View style={styles.thoughtDot} />
                    {i < visibleThoughts.length - 1 && <View style={styles.thoughtLine} />}
                  </View>
                  <View style={styles.thoughtContent}>
                    <Body style={styles.thoughtText} numberOfLines={2}>{thought.content}</Body>
                    <Caption style={styles.thoughtTime}>{formatRelativeDate(thought.createdAt)}</Caption>
                  </View>
                </Animated.View>
              ))}
              {rawThoughts.length > 3 && (
                <TouchableOpacity onPress={() => setShowAllThoughts(!showAllThoughts)} style={styles.showMoreBtn}>
                  <Body style={styles.showMoreText}>{showAllThoughts ? 'Show less' : `+${rawThoughts.length - 3} more`}</Body>
                  <ChevronDown size={16} color={AppTheme.primary} style={showAllThoughts ? { transform: [{ rotate: '180deg' }] } : {}} />
                </TouchableOpacity>
              )}
            </>
          )}

          <Animated.View style={synthPulseStyle}>
            <TouchableOpacity 
              style={[styles.synthesizeButton, { backgroundColor: theme.primary, shadowColor: theme.primary }, (isSynthesizing || rawThoughts.length < 2) && styles.synthesizeDisabled]} 
              onPress={handleWeeklySynthesis}
              disabled={isSynthesizing || rawThoughts.length < 2}
              activeOpacity={0.85}
            >
              {isSynthesizing ? (
                <ActivityIndicator color={theme.background} />
              ) : (
                <>
                  <Sparkles size={20} color={theme.background} style={{ marginRight: 8 }} />
                  <Title style={[styles.synthesizeText, { color: theme.background }]}>Synthesize Weekly Clarity</Title>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
          <Caption style={styles.synthesizeHint}>
            {rawThoughts.length < 2 ? `Log ${2 - rawThoughts.length} more thought${rawThoughts.length === 1 ? '' : 's'} to unlock` : 'Recommended: Log daily, synthesize weekly.'}
          </Caption>
        </View>
      </Animated.View>

      {/* ═══════════ CLARIFIED CONCEPTS ═══════════ */}
      {ideas.length > 0 && (
        <Animated.View entering={FadeInUp.duration(600)} style={styles.historySection}>
          <Title style={styles.sectionTitle}>Your Clarity</Title>
          <Caption style={[styles.sectionCaption, { marginBottom: 4 }]}>Concepts born from your chaos.</Caption>
          {ideas.map((idea, idx) => (
            <Animated.View key={idea.id} entering={FadeInDown.duration(500).delay(idx * 100)}>
              <Surface style={styles.ideaCard}>
                {/* Colored top bar */}
                <View style={[styles.ideaTopBar, { backgroundColor: theme.primary }, idea.rawInput === "Weekly Synthesis" && { backgroundColor: '#F59E0B' }]} />
                
                <View style={styles.ideaHeader}>
                  <View style={[styles.ideaIconCircle, { backgroundColor: theme.ringBackground }, idea.rawInput === "Weekly Synthesis" && { backgroundColor: '#FEF3C7' }]}>
                    <Lightbulb size={20} color={idea.rawInput === "Weekly Synthesis" ? '#F59E0B' : theme.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Title style={styles.ideaTitle}>{idea.rawInput === "Weekly Synthesis" ? "Weekly Clarity" : "Instant Concept"}</Title>
                    <Caption style={styles.ideaDate}>{formatRelativeDate(idea.createdAt)}</Caption>
                  </View>
                  {idea.rawInput === "Weekly Synthesis" && (
                    <View style={styles.weeklyBadge}>
                      <Text style={styles.weeklyBadgeText}>WEEKLY</Text>
                    </View>
                  )}
                </View>
                
                <Text style={[styles.clarifiedLabel, { color: theme.primary }]}>CORE CONCEPT</Text>
                <Body style={[styles.clarifiedBody, { color: theme.text }]}>{idea.clarifiedData.coreConcept}</Body>
                
                <Text style={[styles.clarifiedLabel, { color: theme.primary }]}>FIRST STEPS</Text>
                {idea.clarifiedData.actionableSteps?.map((step, i) => (
                  <Animated.View key={i} entering={FadeInDown.duration(300).delay(i * 100)} style={styles.stepRow}>
                    <View style={[styles.stepBullet, { backgroundColor: theme.ringBackground }]}>
                      <Text style={[styles.stepBulletText, { color: theme.primary }]}>{i + 1}</Text>
                    </View>
                    <Body style={[styles.stepBody, { color: theme.text }]}>{step}</Body>
                  </Animated.View>
                ))}

                <Text style={[styles.clarifiedLabel, { color: theme.danger }]}>WATCH OUT FOR</Text>
                {idea.clarifiedData.potentialPitfalls?.map((pitfall, i) => (
                  <View key={i} style={styles.stepRow}>
                    <View style={[styles.stepBullet, { backgroundColor: '#FEE2E2' }]}>
                      <Text style={[styles.stepBulletText, { color: theme.danger }]}>!</Text>
                    </View>
                    <Body style={[styles.stepBody, { color: theme.text }]}>{pitfall}</Body>
                  </View>
                ))}
              </Surface>
            </Animated.View>
          ))}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background },
  content: { paddingHorizontal: 20 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  greeting: { fontSize: 16, color: AppTheme.textMuted, marginBottom: 2 },
  heroTitle: { fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  clarityBadge: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: AppTheme.primary, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
  },

  // Mind Card + Stats
  mindCard: { padding: 20, borderRadius: 24, marginBottom: 24 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 36, fontWeight: '800', letterSpacing: -1, marginBottom: 2 },
  statLabel: { fontSize: 13, color: AppTheme.textMuted, fontWeight: '600' },
  statDivider: { width: 1, height: 40, backgroundColor: AppTheme.border, marginHorizontal: 12 },

  // Grid Card
  gridCard: { padding: 16, borderRadius: 20, marginBottom: 28 },

  // Section
  sectionTitle: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  sectionCaption: { fontSize: 14, color: AppTheme.textMuted, marginBottom: 16, lineHeight: 20 },

  // Dump Card
  dumpCard: { 
    padding: 20, 
    borderRadius: 24,
    marginBottom: 12,
  },
  textInput: {
    fontSize: 16,
    color: AppTheme.text,
    lineHeight: 24,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  inputActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 10,
  },
  instantButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    backgroundColor: AppTheme.ringBackground,
    borderRadius: 16,
  },
  instantText: {
    color: AppTheme.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  logButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    backgroundColor: AppTheme.text,
    borderRadius: 16,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  logText: {
    color: AppTheme.background,
    fontWeight: '700',
    fontSize: 14,
  },

  // Logged confirmation
  loggedBanner: {
    backgroundColor: '#ECFDF5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  loggedText: { color: '#059669', fontWeight: '700', fontSize: 14 },

  // Vault
  vaultCard: {
    backgroundColor: AppTheme.surface,
    padding: 24,
    borderRadius: 28,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: AppTheme.border,
    overflow: 'hidden',
    shadowColor: AppTheme.primary, shadowOpacity: 0.04, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
  },
  vaultOrbContainer: {
    position: 'absolute', top: -20, right: -20,
    justifyContent: 'center', alignItems: 'center',
    opacity: 0.6,
  },
  vaultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  vaultTitle: { fontSize: 22, fontWeight: '800' },
  vaultSubtitle: { color: AppTheme.textMuted, marginTop: 2, fontSize: 13 },

  emptyVaultContainer: { alignItems: 'center', paddingVertical: 20 },
  emptyVaultIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  vaultEmpty: { color: AppTheme.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', paddingHorizontal: 12 },

  // Thought timeline
  thoughtItem: { flexDirection: 'row', marginBottom: 4 },
  thoughtTimeline: { alignItems: 'center', marginRight: 14, width: 16 },
  thoughtDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: AppTheme.primary,
    marginTop: 7,
    shadowColor: AppTheme.primary, shadowOpacity: 0.3, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
  },
  thoughtLine: {
    width: 2, flex: 1,
    backgroundColor: AppTheme.border,
    marginTop: 4,
  },
  thoughtContent: { flex: 1, paddingBottom: 14 },
  thoughtText: { fontSize: 15, color: AppTheme.text, lineHeight: 22 },
  thoughtTime: { fontSize: 12, color: AppTheme.textMuted, marginTop: 3 },
  showMoreBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, gap: 4 },
  showMoreText: { fontSize: 14, color: AppTheme.primary, fontWeight: '600' },

  synthesizeButton: {
    backgroundColor: AppTheme.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 99,
    marginTop: 20,
    shadowColor: AppTheme.primary, shadowOpacity: 0.15, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
  },
  synthesizeDisabled: { opacity: 0.35 },
  synthesizeText: { color: AppTheme.white, fontSize: 17, fontWeight: '800' },
  synthesizeHint: { textAlign: 'center', color: AppTheme.textMuted, marginTop: 12, fontSize: 12 },

  // History
  historySection: { marginTop: 40 },
  ideaCard: {
    padding: 24,
    paddingTop: 8,
    borderRadius: 24,
    marginTop: 16,
    overflow: 'hidden',
  },
  ideaTopBar: {
    height: 4, borderRadius: 2,
    backgroundColor: AppTheme.primary,
    marginBottom: 18,
    marginHorizontal: -24,
    marginTop: -8,
  },
  ideaHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  ideaIconCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  ideaTitle: { fontSize: 18, fontWeight: '700' },
  ideaDate: { fontSize: 12, color: AppTheme.textMuted, marginTop: 2 },
  weeklyBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8,
  },
  weeklyBadgeText: { fontSize: 10, fontWeight: '800', color: '#D97706', letterSpacing: 1 },

  clarifiedLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: AppTheme.primary,
    letterSpacing: 1.5,
    marginBottom: 8,
    marginTop: 4,
  },
  clarifiedBody: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
    color: AppTheme.text,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  stepBullet: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
  },
  stepBulletText: { fontSize: 12, fontWeight: '800', color: AppTheme.primary },
  stepBody: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: AppTheme.text,
  },
});
