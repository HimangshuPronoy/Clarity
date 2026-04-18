import React from 'react';
import { Text, StyleSheet, TextStyle, StyleProp, TextProps } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';

interface TypographyProps extends TextProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}

export function LargeTitle({ children, style, ...props }: TypographyProps) {
  const theme = useAppTheme();
  return <Text style={[{ fontSize: 40, fontWeight: '800', color: theme.text, letterSpacing: -1 }, style]} {...props}>{children}</Text>;
}

export function Title({ children, style, ...props }: TypographyProps) {
  const theme = useAppTheme();
  return <Text style={[{ fontSize: 24, fontWeight: '700', color: theme.text, letterSpacing: -0.5 }, style]} {...props}>{children}</Text>;
}

export function Body({ children, style, ...props }: TypographyProps) {
  const theme = useAppTheme();
  return <Text style={[{ fontSize: 16, fontWeight: '400', color: theme.textMuted, lineHeight: 24 }, style]} {...props}>{children}</Text>;
}

export function Caption({ children, style, ...props }: TypographyProps) {
  const theme = useAppTheme();
  return <Text style={[{ fontSize: 14, fontWeight: '500', color: theme.primary }, style]} {...props}>{children}</Text>;
}
