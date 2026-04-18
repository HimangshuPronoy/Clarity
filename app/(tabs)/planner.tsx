import React from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Title, Body, LargeTitle, Caption } from '../../components/ui/Typography';
import { Surface } from '../../components/ui/Surface';
import { useAppStore } from '../../store/useAppStore';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Plus, Sun, Sunrise, Moon } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import WeeklyHorizon from '../../components/planner/WeeklyHorizon';

export default function PlannerScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const strategy = useAppStore(state => state.strategy);
  const setTaskTimeBlock = useAppStore(state => state.setTaskTimeBlock);

  if (!strategy) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Body>No strategy found.</Body>
      </View>
    );
  }

  const tasks = strategy.dailyTasks;
  const allTasks = tasks;
  const completedTasks = tasks.filter(t => t.completed);
  const productivityScore = allTasks.length > 0 ? Math.round((completedTasks.length / allTasks.length) * 100) : 0;

  const morningTasks = tasks.filter(t => t.timeBlock === 'Morning');
  const afternoonTasks = tasks.filter(t => t.timeBlock === 'Afternoon');
  const eveningTasks = tasks.filter(t => t.timeBlock === 'Evening');
  const unscheduledTasks = tasks.filter(t => !t.timeBlock);

  const handleScheduleTask = (taskId: string, title: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Schedule Task",
      `When do you want to accomplish "${title}"?`,
      [
        { text: "Morning", onPress: () => { setTaskTimeBlock(taskId, 'Morning'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } },
        { text: "Afternoon", onPress: () => { setTaskTimeBlock(taskId, 'Afternoon'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } },
        { text: "Evening", onPress: () => { setTaskTimeBlock(taskId, 'Evening'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } },
        { text: "Unschedule", onPress: () => { setTaskTimeBlock(taskId, null); }, style: "destructive" },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const renderTimeBlock = (blockName: string, icon: React.ReactNode, blockTasks: typeof tasks) => (
    <View key={blockName} style={{ marginBottom: 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        {icon}
        <Title style={{ fontSize: 20, marginLeft: 12, color: theme.text }}>{blockName}</Title>
        <View style={[styles.blockBadge, { backgroundColor: theme.ringBackground }]}>
          <Caption style={{ color: theme.primary, fontWeight: '700' }}>{blockTasks.length}</Caption>
        </View>
      </View>
      {blockTasks.length === 0 ? (
        <Body style={styles.emptyText}>Nothing scheduled.</Body>
      ) : (
        blockTasks.map(task => (
          <TouchableOpacity key={task.id} onPress={() => handleScheduleTask(task.id, task.title)} style={[styles.scheduledItem, { borderBottomColor: theme.border }]}>
            <Body style={[styles.taskTitle, { color: theme.text }, task.completed && { textDecorationLine: 'line-through', color: theme.textMuted }]}>{task.title}</Body>
          </TouchableOpacity>
        ))
      )}
    </View>
  );

  return (
    <ScrollView 
      style={[{ flex: 1, backgroundColor: theme.background }]} 
      contentContainerStyle={[styles.content, { paddingBottom: 120 }]} 
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingTop: Math.max(insets.top + 10, 50), marginBottom: 24 }}>
        <LargeTitle style={{ fontSize: 34, fontWeight: '800', marginBottom: 4, color: theme.text }}>Execution</LargeTitle>
        <Body style={{ fontSize: 16, color: theme.textMuted }}>Your high-velocity tasks for today.</Body>
      </View>

      <WeeklyHorizon />

      <View style={styles.statsRow}>
        <Surface style={styles.statCard}>
          <Title style={[{ fontSize: 28, color: theme.text }]}>{allTasks.length}</Title>
          <Caption style={{ color: theme.textMuted }}>Total Tasks</Caption>
        </Surface>
        <Surface style={styles.statCard}>
          <Title style={[{ fontSize: 28, color: theme.primary }]}>{completedTasks.length}</Title>
          <Caption style={{ color: theme.textMuted }}>Completed</Caption>
        </Surface>
        <Surface style={[styles.statCard, { backgroundColor: theme.primaryLight }]}>
          <Title style={[{ fontSize: 28, color: theme.primary }]}>{productivityScore}%</Title>
          <Caption style={[{ color: theme.primary }]}>Velocity</Caption>
        </Surface>
      </View>

      {renderTimeBlock('Morning Focus', <Sunrise size={22} color="#F59E0B" />, morningTasks)}
      {renderTimeBlock('Afternoon Sprint', <Sun size={22} color="#F97316" />, afternoonTasks)}
      {renderTimeBlock('Evening Wind-down', <Moon size={22} color="#6366F1" />, eveningTasks)}
      
      {unscheduledTasks.length > 0 && (
        <View style={styles.unscheduledSection}>
          <Title style={[styles.sectionTitle, { color: theme.text }]}>Unscheduled Targets</Title>
          {unscheduledTasks.map(task => (
            <TouchableOpacity key={task.id} onPress={() => handleScheduleTask(task.id, task.title)} style={[styles.unscheduledItem, { backgroundColor: theme.ringBackground }]}>
              <Plus size={20} color={theme.primary} style={{ marginRight: 12 }} />
              <Body style={[styles.taskTitle, { color: theme.text }, task.completed && { textDecorationLine: 'line-through' }]}>{task.title}</Body>
            </TouchableOpacity>
          ))}
        </View>
      )}


      <View style={{height: 60}}/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.background },
  content: { padding: 24, paddingTop: 60 },
  thisWeekTitle: { fontSize: 22, fontWeight: '700', color: AppTheme.text, marginBottom: 16 },
  weekStrip: { marginBottom: 36, marginHorizontal: -24 },
  weekStripContent: { paddingHorizontal: 24, paddingRight: 32, gap: 8 },
  dayCircle: { width: 50, height: 80, borderRadius: 25, justifyContent: 'flex-start', alignItems: 'center', paddingTop: 12, backgroundColor: 'transparent' },
  dayCircleActive: { 
    backgroundColor: AppTheme.white, 
    shadowColor: AppTheme.primary, 
    shadowOpacity: 0.12, 
    shadowRadius: 16, 
    shadowOffset: { width: 0, height: 6 }, 
    elevation: 4 
  },
  dayLabel: { fontSize: 13, color: AppTheme.textMuted, marginBottom: 6, fontWeight: '600' },
  dayLabelActive: { color: AppTheme.text, fontWeight: '800' },
  dateLabel: { fontSize: 20, color: AppTheme.text, fontWeight: '500' },
  dateLabelActive: { color: AppTheme.text, fontWeight: '800' },
  activeDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: AppTheme.primary, marginTop: 8 },
  title: { fontSize: 34, fontWeight: '800' },
  subtitle: { marginTop: 4, fontSize: 16, color: AppTheme.textMuted, marginBottom: 28 },
  sectionTitle: { fontSize: 20, marginBottom: 12, fontWeight: '600', color: AppTheme.text },
  unscheduledSection: { marginBottom: 32 },
  unscheduledItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: AppTheme.ringBackground, padding: 18, borderRadius: 16, marginBottom: 10 },
  blockCard: { padding: 22, paddingVertical: 24, marginBottom: 24, borderRadius: 24, backgroundColor: AppTheme.ringBackground },
  blockHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  blockTitle: { fontSize: 22, marginLeft: 12, fontWeight: '700', color: AppTheme.text },
  emptyText: { fontSize: 15, color: AppTheme.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: 12 },
  scheduledItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  taskTitle: { fontSize: 17, fontWeight: '500', color: AppTheme.text }
});
