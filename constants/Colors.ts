export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  primaryLight: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  ringBackground: string;
  white: string;
  glassBorder: string;
  success: string;
  danger: string;
  surfaceDisabled: string;
}

export const Themes: Record<'light' | 'dark' | 'nightshift', ThemeColors> = {
  light: {
    background: '#F9FAFA',
    surface: '#FFFFFF',
    primary: '#000000',
    primaryLight: '#E5E5E5',
    text: '#121212',
    textMuted: '#A0A0A0',
    border: '#F0F0F0',
    accent: '#FF9500',
    ringBackground: '#F3F4F6',
    white: '#FFFFFF',
    glassBorder: 'rgba(255, 255, 255, 0.4)',
    success: '#34C759',
    danger: '#FF3B30',
    surfaceDisabled: '#F5F5F5',
  },
  dark: {
    background: '#000000',
    surface: '#121212',
    primary: '#FFFFFF',
    primaryLight: '#333333',
    text: '#FFFFFF',
    textMuted: '#8E8E93',
    border: '#2C2C2E',
    accent: '#FF9500',
    ringBackground: '#1C1C1E',
    white: '#FFFFFF',
    glassBorder: 'rgba(255, 255, 255, 0.1)',
    success: '#32D74B',
    danger: '#FF453A',
    surfaceDisabled: '#1C1C1E',
  },
  nightshift: {
    // Warm sepia tone
    background: '#FDF6E3',
    surface: '#FFFBF0',
    primary: '#4A3E3D', // Soft dark brown/charcoal
    primaryLight: '#E6DCC3',
    text: '#4A3E3D',
    textMuted: '#A39987',
    border: '#EBE1CC',
    accent: '#D97706',
    ringBackground: '#F2ECD9',
    white: '#FFFFFF',
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    success: '#4ADE80',
    danger: '#EF4444',
    surfaceDisabled: '#F5EEDC',
  }
};

// Legacy support while refactoring
export const AppTheme = Themes.light;
