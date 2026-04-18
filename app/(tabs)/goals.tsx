import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { Title, Body, LargeTitle, Caption } from '../../components/ui/Typography';
import { useAppStore } from '../../store/useAppStore';
import { useAppTheme } from '../../hooks/useAppTheme';
import { processBrainDump } from '../../lib/gemini';
import { CheckCircle2, Clock, Flame, Play, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircularProgress } from '../../components/ui/CircularProgress';
import { Surface } from '../../components/ui/Surface';

const { width } = Dimensions.get('window');

export default function GoalsScreen() {
  const theme = useAppTheme();
  const strategy = useAppStore(state => state.strategy);
  const toggleTask = useAppStore(state => state.toggleTaskCompletion);
  const updateStrategy = useAppStore(state => state.updateStrategy);
  const streak = useAppStore(state => state.streak);
  const insets = useSafeAreaInsets();
  
  const [brainDump, setBrainDump] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateAdvantage = async () => {
    if (!brainDump.trim()) {
      Alert.alert("Empty Mind?", "Dump your thoughts before distilling an advantage.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsGenerating(true);

    try {
      const newStrategy = await processBrainDump(brainDump);
      updateStrategy(newStrategy);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setBrainDump('');
    } catch (e) {
      Alert.alert("Generation Failed", "Could not process your thoughts right now.");
    } finally {
      setIsGenerating(false);
    }
  };

  const startFocusSession = (taskTitle: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: '/(tabs)/zen', params: { unblockTask: taskTitle } });
  };

  const completedTasks = strategy ? strategy.dailyTasks.filter(t => t.completed).length : 0;
  const totalTasks = strategy ? strategy.dailyTasks.length : 0;
  const progress = totalTasks === 0 ? 0 : completedTasks / totalTasks;
  const activeTask = strategy ? strategy.dailyTasks.find(t => !t.completed) : null;

  return (
    <ScrollView 
      style={[{ flex: 1, backgroundColor: theme.background }]} 
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top + 10, 50), paddingBottom: insets.bottom + 100 }]} 
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <LargeTitle style={styles.title}>Dashboard</LargeTitle>
        <View style={[styles.fireBadge, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Flame size={14} color="#F59E0B" fill="#F59E0B" />
          <Title style={styles.fireBadgeText}>{streak}</Title>
        </View>
      </View>

      {strategy ? (
        <>
          {/* Progress Card */}
          <Surface style={styles.mainProgressCard}>
            <View style={styles.mainProgressInfo}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <LargeTitle style={styles.bigNumber}>{completedTasks}</LargeTitle>
                <Title style={styles.slashNumber}>/{totalTasks}</Title>
              </View>
              <Body style={styles.mainProgressSub}>Tasks completed</Body>
              <Caption style={styles.missionText} numberOfLines={2}>{strategy.summary}</Caption>
            </View>
            <CircularProgress 
              progress={progress} 
              size={100} 
              strokeWidth={12} 
              color={theme.text} 
            />
          </Surface>

          {/* Active Task */}
          <Title style={[styles.sectionTitle, { color: theme.text }]}>Up Next</Title>
          {activeTask ? (
            <Surface style={styles.taskCard}>
              <View style={styles.taskContentRow}>
                <View style={[styles.taskIconBubble, { backgroundColor: theme.ringBackground }]}>
                  <Clock size={20} color={theme.text} />
                </View>
                <View style={styles.taskTextChunk}>
                  <Title style={[styles.taskCardTitle, { color: theme.text }]} numberOfLines={2}>{activeTask.title}</Title>
                  <Caption style={[styles.taskCardSub, { color: theme.textMuted }]}>
                    {activeTask.estimatedMinutes || 25} min • {activeTask.energyLevel || 'Medium'} energy
                  </Caption>
                </View>
              </View>
              
              <TouchableOpacity onPress={() => startFocusSession(activeTask.title)} style={[styles.startPill, { backgroundColor: theme.text }]}>
                <Title style={[styles.startPillText, { color: theme.background }]}>Start Focus</Title>
                <Play size={16} fill={theme.background} color={theme.background} style={{marginLeft: 6}} />
              </TouchableOpacity>
            </Surface>
          ) : (
            <Surface style={styles.victoryCard}>
              <CheckCircle2 size={32} color={theme.success} style={{ marginBottom: 12 }} />
              <Title style={{ color: theme.text }}>All clear</Title>
              <Body style={{ marginTop: 4, color: theme.textMuted }}>You finished all tasks.</Body>
            </Surface>
          )}

          {/* Task Checklist */}
          <Title style={[styles.sectionTitle, { marginTop: 28, color: theme.text }]}>All Tasks</Title>
          {strategy.dailyTasks.map(task => (
            <TouchableOpacity 
              key={task.id} 
              onPress={() => { toggleTask(task.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
              style={[styles.checklistItem, { borderBottomColor: theme.border }]}
            >
              <View style={[styles.checkCircle, { borderColor: theme.border }, task.completed && { backgroundColor: theme.success, borderColor: theme.success }]}>
                {task.completed && <CheckCircle2 size={18} color={theme.white} />}
              </View>
              <Body style={[styles.checklistText, { color: theme.text }, task.completed && { textDecorationLine: 'line-through', color: theme.textMuted }]}>{task.title}</Body>
            </TouchableOpacity>
          ))}
        </>
      ) : (
        /* No Strategy — show brain dump */
        <>
          <Surface style={styles.emptyHero}>
            <Sparkles size={32} color={theme.accent} style={{ marginBottom: 16 }} />
            <Title style={{ textAlign: 'center', marginBottom: 8, color: theme.text }}>No strategy yet</Title>
            <Body style={{ textAlign: 'center', color: theme.textMuted }}>Dump your goals and chaos below. The AI will create a focused action plan for you.</Body>
          </Surface>
        </>
      )}

      {/* Brain Dump Section — always visible */}
      <View style={{ marginTop: 32 }}>
        <Title style={[styles.sectionTitle, { color: theme.text }]}>Brain Dump → Action Plan</Title>
        <Caption style={[styles.sectionCaption, { color: theme.textMuted }]}>Pour your raw thoughts here. AI will extract milestones and daily tasks.</Caption>
        
        <Surface style={styles.dumpCard}>
          <TextInput
            style={[styles.textInput, { color: theme.text }]}
            multiline
            placeholder="I need to launch my side project but I'm stuck on marketing..."
            placeholderTextColor={theme.textMuted}
            value={brainDump}
            onChangeText={setBrainDump}
            editable={!isGenerating}
          />
        </Surface>

        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.primary }, isGenerating && styles.actionButtonDisabled]} 
          onPress={handleGenerateAdvantage}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator color={theme.background} />
          ) : (
            <>
              <Sparkles size={20} color={theme.background} style={{ marginRight: 8 }} />
              <Title style={[styles.actionButtonText, { color: theme.background }]}>Extract Action Plan</Title>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background },
  content: { paddingHorizontal: 20 },
  
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  fireBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: AppTheme.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }, elevation: 2, borderWidth: 1, borderColor: AppTheme.border },
  fireBadgeText: { fontSize: 16, fontWeight: '700', marginLeft: 6 },

  sectionTitle: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  sectionCaption: { fontSize: 14, color: AppTheme.textMuted, marginBottom: 12, lineHeight: 20 },

  mainProgressCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, marginBottom: 28 },
  mainProgressInfo: { flex: 1, marginRight: 16 },
  bigNumber: { fontSize: 48, fontWeight: '800', letterSpacing: -2 },
  slashNumber: { fontSize: 22, color: AppTheme.textMuted, marginLeft: 4 },
  mainProgressSub: { color: AppTheme.textMuted, fontSize: 14, marginTop: 2 },
  missionText: { color: AppTheme.primary, marginTop: 8, fontSize: 13, fontWeight: '600' },

  taskCard: { padding: 20, marginBottom: 8 },
  taskContentRow: { flexDirection: 'row', alignItems: 'center' },
  taskIconBubble: { width: 44, height: 44, borderRadius: 14, backgroundColor: AppTheme.ringBackground, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  taskTextChunk: { flex: 1 },
  taskCardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4, lineHeight: 22 },
  taskCardSub: { fontSize: 13, color: AppTheme.textMuted },
  startPill: { flexDirection: 'row', backgroundColor: AppTheme.text, paddingVertical: 14, borderRadius: 99, marginTop: 16, justifyContent: 'center', alignItems: 'center' },
  startPillText: { color: AppTheme.white, fontSize: 15, fontWeight: '700' },
  victoryCard: { padding: 32, alignItems: 'center', justifyContent: 'center' },

  checklistItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: AppTheme.border },
  checkCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: AppTheme.border, marginRight: 14, justifyContent: 'center', alignItems: 'center' },
  checkCircleDone: { backgroundColor: AppTheme.success, borderColor: AppTheme.success },
  checklistText: { fontSize: 16, fontWeight: '500', flex: 1, color: AppTheme.text },
  checklistTextDone: { textDecorationLine: 'line-through', color: AppTheme.textMuted },

  emptyHero: { padding: 40, alignItems: 'center', marginBottom: 8 },

  dumpCard: { 
    padding: 20, 
    borderRadius: 24,
    marginBottom: 20,
    minHeight: 140,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: AppTheme.text,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  actionButton: {
    backgroundColor: AppTheme.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 99,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  actionButtonDisabled: { opacity: 0.8 },
  actionButtonText: { color: AppTheme.white, fontSize: 17, fontWeight: '800' },
});
