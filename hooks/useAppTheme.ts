import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { Themes, ThemeColors } from '../constants/Colors';

export function useAppTheme(): ThemeColors {
  const themeMode = useAppStore(state => state.themeMode);
  const systemColorScheme = useColorScheme();

  if (themeMode === 'system') {
    return systemColorScheme === 'dark' ? Themes.dark : Themes.light;
  }
  
  if (themeMode === 'nightshift') {
    return Themes.nightshift;
  }
  
  if (themeMode === 'dark') {
    return Themes.dark;
  }

  return Themes.light;
}
