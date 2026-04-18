import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  timeBlock?: 'Morning' | 'Afternoon' | 'Evening' | null;
  estimatedMinutes?: number;
  energyLevel?: 'Low' | 'Medium' | 'High';
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Strategy {
  summary: string;
  milestones: Milestone[];
  dailyTasks: DailyTask[];
}

export interface RawThought {
  id: string;
  content: string;
  createdAt: string;
}

export interface IdeaClarification {
  coreConcept: string;
  actionableSteps: string[];
  potentialPitfalls: string[];
}

export interface Idea {
  id: string;
  rawInput: string;
  clarifiedData: IdeaClarification;
  createdAt: string;
}

interface AppState {
  hasCompletedOnboarding: boolean;
  onboardingAnswers: string[];
  strategy: Strategy | null;
  xp: number;
  level: number;
  streak: number;
  focusedMinutes: number;
  ideas: Idea[];
  rawThoughts: RawThought[];
  setOnboardingCompleted: (answers: string[], strategy: Strategy) => void;
  toggleTaskCompletion: (taskId: string) => void;
  setTaskTimeBlock: (taskId: string, timeBlock: 'Morning' | 'Afternoon' | 'Evening' | null) => void;
  hydrateFromSupabase: (answers: string[], strategy: Strategy | null, completed: boolean) => void;
  addXp: (amount: number) => void;
  logFocusSession: (minutes: number) => void;
  updateStrategy: (newStrategy: Strategy) => void;
  addIdea: (idea: Idea) => void;
  addRawThought: (content: string) => void;
  clearRawThoughts: () => void;
  resetOnboarding: () => void;
  themeMode: 'system' | 'light' | 'dark' | 'nightshift';
  setThemeMode: (mode: 'system' | 'light' | 'dark' | 'nightshift') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      onboardingAnswers: [],
      strategy: null,
      xp: 0,
      level: 1,
      streak: 0,
      focusedMinutes: 0,
      ideas: [],
      rawThoughts: [],
      themeMode: 'system',
      setThemeMode: (mode) => set({ themeMode: mode }),
      hydrateFromSupabase: (answers, strategy, completed) => set({ hasCompletedOnboarding: completed, onboardingAnswers: answers, strategy }),
      setOnboardingCompleted: (answers, strategy) => {
        set({ hasCompletedOnboarding: true, onboardingAnswers: answers, strategy, xp: 0, level: 1, streak: 0, focusedMinutes: 0 });
        // Fire-and-forget sync to Supabase
        import('../lib/supabase').then(({ supabase }) => {
          supabase.auth.updateUser({ 
            data: { strategy, hasCompletedOnboarding: true, onboardingAnswers: answers, full_name: answers[0] } 
          });
        });
      },
      addXp: (amount: number) => set((state) => {
        const totalXp = state.xp + amount;
        const newLevel = Math.floor(totalXp / 100) + 1; // 100 XP per level
        return { xp: totalXp, level: newLevel };
      }),
      logFocusSession: (minutes: number) => set((state) => ({ 
        focusedMinutes: state.focusedMinutes + minutes 
      })),
      toggleTaskCompletion: (taskId) => set((state) => {
        if (!state.strategy) return state;
        const newTasks = state.strategy.dailyTasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
        const newStrategy = { ...state.strategy, dailyTasks: newTasks };
        
        // Fire-and-forget sync to Supabase
        import('../lib/supabase').then(({ supabase }) => {
          supabase.auth.updateUser({ data: { strategy: newStrategy } });
        });

        return { strategy: newStrategy };
      }),
      setTaskTimeBlock: (taskId, timeBlock) => set((state) => {
        if (!state.strategy) return state;
        const newTasks = state.strategy.dailyTasks.map(t => t.id === taskId ? { ...t, timeBlock } : t);
        const newStrategy = { ...state.strategy, dailyTasks: newTasks };
        import('../lib/supabase').then(({ supabase }) => {
          supabase.auth.updateUser({ data: { strategy: newStrategy } });
        });
        return { strategy: newStrategy };
      }),
      updateStrategy: (newStrategy) => set((state) => {
        import('../lib/supabase').then(({ supabase }) => {
          supabase.auth.updateUser({ data: { strategy: newStrategy } });
        });
        return { strategy: newStrategy };
      }),
      addIdea: (idea) => set((state) => ({
        ideas: [idea, ...(state.ideas || [])]
      })),
      addRawThought: (content) => set((state) => ({
        rawThoughts: [{
          id: Math.random().toString(36).substring(7),
          content,
          createdAt: new Date().toISOString()
        }, ...(state.rawThoughts || [])]
      })),
      clearRawThoughts: () => set({ rawThoughts: [] }),
      resetOnboarding: () => set({ hasCompletedOnboarding: false, onboardingAnswers: [], strategy: null, xp: 0, level: 1, streak: 0, focusedMinutes: 0, ideas: [], rawThoughts: [] }),
    }),
    {
      name: 'clarity-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
