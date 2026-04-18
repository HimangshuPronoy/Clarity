import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';

interface SurfaceProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glass?: boolean;
}

export function Surface({ children, style, glass = false }: SurfaceProps) {
  const theme = useAppTheme();

  if (glass) {
    return (
      <View style={[{
        borderRadius: 24, padding: 20, overflow: 'hidden', 
        borderColor: theme.glassBorder, borderWidth: 1, 
        backgroundColor: 'rgba(255, 255, 255, 0.7)'
      }, style]}>
        <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />
        {children}
      </View>
    );
  }

  return <View style={[{
    backgroundColor: theme.surface, borderRadius: 24, padding: 20, 
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, 
    shadowOpacity: 0.04, shadowRadius: 16, elevation: 2, 
    borderWidth: 1, borderColor: theme.border
  }, style]}>{children}</View>;
}
