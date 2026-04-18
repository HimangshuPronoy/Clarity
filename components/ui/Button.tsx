import React from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';

interface PrimaryButtonProps {
  onPress: () => void;
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function PrimaryButton({ onPress, title, loading, variant = 'primary' }: PrimaryButtonProps) {
  const isSecondary = variant === 'secondary';
  const isGhost = variant === 'ghost';
  const theme = useAppTheme();
  
  return (
    <TouchableOpacity
      style={[
        { borderRadius: 99, height: 56, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
        { backgroundColor: isGhost ? 'transparent' : isSecondary ? theme.ringBackground : theme.primary },
        isGhost && { height: 44 }
      ]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={isGhost ? theme.primary : theme.white} />
      ) : (
        <Title style={[
          { fontSize: 17, fontWeight: '700', letterSpacing: 0.5 },
          { color: isGhost ? theme.primary : isSecondary ? theme.primary : theme.white },
          isGhost && { fontWeight: '600' }
        ]}>{title}</Title>
      )}
    </TouchableOpacity>
  );
}
