import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { AppTheme } from '../../constants/Colors';
import { LargeTitle, Body, Title, Caption } from '../../components/ui/Typography';
import { Surface } from '../../components/ui/Surface';
import { supabase } from '../../lib/supabase';
import { useAppStore } from '../../store/useAppStore';
import { useAppTheme } from '../../hooks/useAppTheme';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Bell, Moon, Link as LinkIcon, HelpCircle, LogOut, ChevronRight, Palette } from 'lucide-react-native';

export default function ProfileScreen() {
  const resetOnboarding = useAppStore(state => state.resetOnboarding);
  const answers = useAppStore(state => state.onboardingAnswers);
  const themeMode = useAppStore(state => state.themeMode);
  const setThemeMode = useAppStore(state => state.setThemeMode);
  const theme = useAppTheme();
  
  const [notifications, setNotifications] = useState(true);
  const [dnd, setDnd] = useState(false);

  const userName = answers && answers.length > 0 ? answers[0] : 'User';
  const initial = userName.charAt(0).toUpperCase();

  const handleThemeChange = () => {
    // Simple cycle: system -> light -> dark -> nightshift -> system
    const modes: ('system'|'light'|'dark'|'nightshift')[] = ['system', 'light', 'dark', 'nightshift'];
    const nextMode = modes[(modes.indexOf(themeMode) + 1) % modes.length];
    setThemeMode(nextMode);
  };


  const handleSignOut = async () => {
    await supabase.auth.signOut();
    resetOnboarding();
    await AsyncStorage.clear();
    
    setTimeout(() => {
      router.replace('/auth');
    }, 100);
  };

  const renderSectionHeader = (title: string) => (
    <Title style={[styles.sectionTitle, { color: theme.textMuted }]}>{title}</Title>
  );

  const renderSettingRow = (icon: React.ReactNode, title: string, rightContent: React.ReactNode, hideBorder = false) => (
    <View style={[styles.settingRow, !hideBorder && styles.rowBorder]}>
      <View style={styles.settingLeft}>
        {icon}
        <Body style={styles.settingTitle}>{title}</Body>
      </View>
      {rightContent}
    </View>
  );

  return (
    <ScrollView style={[{ flex: 1, backgroundColor: theme.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <LargeTitle style={{ fontSize: 38, fontWeight: '800', marginBottom: 24, color: theme.text }}>Profile</LargeTitle>

      {/* Avatar Section */}
      <Surface style={{ flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 20, marginBottom: 40 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.ringBackground, justifyContent: 'center', alignItems: 'center' }}>
          <LargeTitle style={{ color: theme.primary, fontSize: 28 }}>{initial}</LargeTitle>
        </View>
        <View style={styles.avatarInfo}>
          <Title style={{ fontSize: 22, color: theme.text }}>{userName}</Title>
          <Caption style={{ color: theme.textMuted, marginTop: 4 }}>Clarity Member</Caption>
        </View>
      </Surface>

      {/* Preferences Section */}
      {renderSectionHeader('Preferences')}
      <Surface style={styles.settingsGroup}>
        <TouchableOpacity onPress={handleThemeChange}>
          {renderSettingRow(
            <Palette color={theme.text} size={22} />, 
            'Appearance',
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Caption style={{ marginRight: 8, color: theme.textMuted, textTransform: 'capitalize' }}>{themeMode}</Caption>
              <ChevronRight color={theme.textMuted} size={20} />
            </View>
          )}
        </TouchableOpacity>
        {renderSettingRow(
          <Bell color={theme.primary} size={22} />, 
          'Daily Reminders',
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: theme.primary }} />
        )}
        {renderSettingRow(
          <Moon color="#6366F1" size={22} />, 
          'Do Not Disturb',
          <Switch value={dnd} onValueChange={setDnd} trackColor={{ true: theme.primary }} />,
          true
        )}
      </Surface>

      {/* Account Section */}
      {renderSectionHeader('Account')}
      <Surface style={styles.settingsGroup}>
        <TouchableOpacity>
          {renderSettingRow(
            <User color={theme.text} size={22} />, 
            'Personal Information',
            <ChevronRight color={theme.textMuted} size={20} />
          )}
        </TouchableOpacity>
        <TouchableOpacity>
          {renderSettingRow(
            <LinkIcon color={theme.text} size={22} />, 
            'Connected Integrations',
            <ChevronRight color={theme.textMuted} size={20} />,
            true
          )}
        </TouchableOpacity>
      </Surface>

      {/* Support Section */}
      {renderSectionHeader('Support')}
      <Surface style={styles.settingsGroup}>
        <TouchableOpacity>
          {renderSettingRow(
            <HelpCircle color={theme.text} size={22} />, 
            'Help Center & FAQ',
            <ChevronRight color={theme.textMuted} size={20} />,
            true
          )}
        </TouchableOpacity>
      </Surface>

      {/* Sign Out */}
      <TouchableOpacity onPress={handleSignOut} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: theme.surfaceDisabled, paddingVertical: 16, borderRadius: 16, marginTop: 20 }}>
        <LogOut color={theme.danger} size={20} style={{ marginRight: 8 }} />
        <Body style={{ color: theme.danger, fontWeight: '600', fontSize: 16 }}>Sign Out & Reset</Body>
      </TouchableOpacity>
      
      <View style={{height: 60}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingTop: 80 },
  avatarInfo: { marginLeft: 16 },
  sectionTitle: { fontSize: 18, marginBottom: 12, marginLeft: 8 },
  settingsGroup: { borderRadius: 16, marginBottom: 32, paddingHorizontal: 16 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingTitle: { marginLeft: 16, fontSize: 16, fontWeight: '500' },
});
