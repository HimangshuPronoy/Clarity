import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, Text } from 'react-native';
import { Title, Body, LargeTitle, Caption } from '../../components/ui/Typography';
import { Surface } from '../../components/ui/Surface';
import { useAppStore } from '../../store/useAppStore';
import { useAppTheme } from '../../hooks/useAppTheme';
import { clarifyIdea, synthesizeWeeklyThoughts } from '../../lib/gemini';
import { Sparkles, Lightbulb, Zap, Archive } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

export default function IdeasScreen() {
  const theme = useAppTheme();
  const ideas = useAppStore(state => state.ideas) || [];
  const rawThoughts = useAppStore(state => state.rawThoughts) || [];
  const addIdea = useAppStore(state => state.addIdea);
  const addRawThought = useAppStore(state => state.addRawThought);
  const clearRawThoughts = useAppStore(state => state.clearRawThoughts);
  
  const [currentInput, setCurrentInput] = useState('');
  const [isClarifying, setIsClarifying] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const handleLogThought = () => {
    if (!currentInput.trim()) {
      Alert.alert("Empty Input", "Write something before logging!");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addRawThought(currentInput);
    setCurrentInput('');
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

  return (
    <ScrollView style={[{ flex: 1, backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <LargeTitle style={styles.title}>Clarity</LargeTitle>
      <Body style={[styles.subtitle, { color: theme.textMuted }]}>Log daily chaos. Synthesize into weekly power.</Body>

      <Title style={styles.sectionTitle}>What's on your mind today?</Title>
      <Caption style={[styles.sectionCaption, { color: theme.textMuted }]}>Dump loose ideas, random thoughts, and half-baked concepts. Log them daily.</Caption>
      
      <Surface style={[styles.dumpCard, { backgroundColor: theme.surface }]}>
        <TextInput
          style={[styles.textInput, { color: theme.text }]}
          multiline
          placeholder="I have this idea for a mobile app, also I'm feeling overwhelmed..."
          placeholderTextColor={theme.textMuted}
          value={currentInput}
          onChangeText={setCurrentInput}
          editable={!isClarifying && !isSynthesizing}
        />
        <View style={styles.inputActionRow}>
          <TouchableOpacity style={[styles.instantButton, { backgroundColor: theme.ringBackground }]} onPress={handleInstantClarify} disabled={isClarifying || isSynthesizing}>
            {isClarifying ? <ActivityIndicator size="small" color={theme.primary} /> : <Zap size={16} color={theme.primary} style={{marginRight: 4}} />}
            {!isClarifying && <Text style={[styles.instantText, { color: theme.primary }]}>Instant Clarify</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.logButton, { backgroundColor: theme.text }]} onPress={handleLogThought} disabled={isClarifying || isSynthesizing}>
            <Archive size={16} color={theme.background} style={{marginRight: 4}} />
            <Text style={[styles.logText, { color: theme.background }]}>Log Thought</Text>
          </TouchableOpacity>
        </View>
      </Surface>

      <Surface style={[styles.vaultCard, { borderColor: theme.primary, backgroundColor: theme.surface }]}>
        <View style={styles.vaultHeader}>
          <Title style={styles.vaultTitle}>The Vault</Title>
          <Body style={[styles.vaultCount, { color: theme.primary }]}>{rawThoughts.length} Thoughts</Body>
        </View>
        <Caption style={[styles.vaultCaption, { color: theme.textMuted }]}>Collect your daily thoughts here, then synthesize them at the end of the week to reveal the core pattern.</Caption>

        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.primary }, (isSynthesizing || rawThoughts.length === 0) && styles.actionButtonDisabled]} 
          onPress={handleWeeklySynthesis}
          disabled={isSynthesizing || rawThoughts.length === 0}
        >
          {isSynthesizing ? (
            <ActivityIndicator color={theme.white} />
          ) : (
            <>
              <Sparkles size={20} color={theme.background} style={{ marginRight: 8 }} />
              <Title style={[styles.actionButtonText, { color: theme.background }]}>Synthesize Weekly Clarity</Title>
            </>
          )}
        </TouchableOpacity>
      </Surface>

      {ideas.length > 0 && (
        <View style={styles.historySection}>
          <Title style={styles.sectionTitle}>Clarified Concepts</Title>
          {ideas.map((idea, index) => (
            <Surface key={idea.id} style={[styles.ideaCard, { backgroundColor: theme.surfaceDisabled }]}>
              <View style={styles.ideaHeader}>
                <Lightbulb size={24} color={theme.primary} />
                <Title style={styles.ideaTitle}>{idea.rawInput === "Weekly Synthesis" ? "Weekly Clarity" : `Concept ${ideas.length - index}`}</Title>
              </View>
              
              <Text style={[styles.clarifiedCoreLabel, { color: theme.primary }]}>Core Concept</Text>
              <Body style={[styles.clarifiedCoreText, { color: theme.text }]}>{idea.clarifiedData.coreConcept}</Body>
              
              <Text style={[styles.clarifiedCoreLabel, { color: theme.primary }]}>First Steps</Text>
              {idea.clarifiedData.actionableSteps?.map((step, i) => (
                <View key={i} style={styles.stepItem}>
                  <View style={[styles.stepDot, { backgroundColor: theme.primary }]} />
                  <Body style={[styles.stepText, { color: theme.text }]}>{step}</Body>
                </View>
              ))}

              <Text style={[styles.clarifiedCoreLabel, { marginTop: 12, color: theme.danger }]}>Potential Pitfalls</Text>
              {idea.clarifiedData.potentialPitfalls?.map((pitfall, i) => (
                <View key={i} style={styles.stepItem}>
                  <View style={[styles.stepDot, { backgroundColor: theme.danger }]} />
                  <Body style={[styles.stepText, { color: theme.text }]}>{pitfall}</Body>
                </View>
              ))}
            </Surface>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background },
  content: { padding: 24, paddingTop: 80, paddingBottom: 100 },
  title: { fontSize: 38, fontWeight: '800' },
  subtitle: { marginTop: 6, fontSize: 16, color: AppTheme.textMuted, marginBottom: 32 },
  
  sectionTitle: { fontSize: 24, fontWeight: '700' },
  sectionCaption: { fontSize: 14, color: AppTheme.textMuted, marginBottom: 16, marginTop: 4, lineHeight: 20 },
  
  dumpCard: { 
    padding: 20, 
    borderRadius: 24,
    marginBottom: 24,
    minHeight: 180,
  },
  textInput: {
    flex: 1,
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
  },
  instantButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: AppTheme.surfaceDisabled,
    borderRadius: 16,
  },
  instantText: {
    color: AppTheme.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  logButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: AppTheme.text,
    borderRadius: 16,
  },
  logText: {
    color: AppTheme.background,
    fontWeight: '700',
    fontSize: 14,
  },

  vaultCard: {
    padding: 24,
    borderRadius: 24,
    marginTop: 12,
    marginBottom: 24,
    borderColor: AppTheme.primary,
    borderWidth: 1,
  },
  vaultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  vaultTitle: {
    fontSize: 22,
  },
  vaultCount: {
    color: AppTheme.primary,
    fontWeight: '700',
  },
  vaultCaption: {
    marginBottom: 20,
    lineHeight: 20,
    color: AppTheme.textMuted,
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
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: AppTheme.white,
    fontSize: 18,
    fontWeight: '800',
  },

  historySection: {
    marginTop: 48,
  },
  ideaCard: {
    padding: 24,
    borderRadius: 24,
    marginTop: 20,
    backgroundColor: AppTheme.surfaceDisabled,
  },
  ideaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  ideaTitle: {
    marginLeft: 12,
    fontSize: 20,
  },
  clarifiedCoreLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: AppTheme.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  clarifiedCoreText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: AppTheme.primary,
    marginTop: 8,
    marginRight: 12,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  }
});
