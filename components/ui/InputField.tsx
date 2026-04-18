import React from 'react';
import { TextInput, StyleSheet, View, TextInputProps } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';

interface InputFieldProps extends TextInputProps {
  containerStyle?: any;
}

export function InputField({ containerStyle, style, ...props }: InputFieldProps) {
  const theme = useAppTheme();
  
  return (
    <View style={[{ backgroundColor: theme.surfaceDisabled, borderRadius: 14, overflow: 'hidden' }, containerStyle]}>
      <TextInput
        style={[{ paddingHorizontal: 16, paddingVertical: 14, fontSize: 17, color: theme.text, minHeight: 52, fontWeight: '400', textAlignVertical: 'top' }, style]}
        placeholderTextColor={theme.textMuted}
        selectionColor={theme.primary}
        {...props}
      />
    </View>
  );
}
