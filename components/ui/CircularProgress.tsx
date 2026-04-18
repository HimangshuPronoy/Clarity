import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedProps, withTiming } from 'react-native-reanimated';
import { AppTheme } from '../../constants/Colors';
import { Title, Body } from './Typography';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

import { useAppTheme } from '../../hooks/useAppTheme';

interface CircularProgressProps {
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  hideText?: boolean;
}

export function CircularProgress({
  progress,
  size = 120,
  strokeWidth = 12,
  color,
  label,
  hideText = false,
}: CircularProgressProps) {
  const theme = useAppTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 1500 });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference - animatedProgress.value * circumference;
    return {
      strokeDashoffset,
    };
  });

  const progressColor = color || theme.primary;

  return (
    <View style={[{ width: size, height: size }, styles.container]}>
      <Svg width={size} height={size}>
        <Circle
          stroke={theme.ringBackground}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <AnimatedCircle
          stroke={progressColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {!hideText && (
        <View style={[StyleSheet.absoluteFill, styles.centerContent]}>
          <Title style={{ fontSize: size * 0.22, color: theme.text, marginTop: 4 }}>
            {Math.round(progress * 100)}%
          </Title>
          {label && <Body style={{ fontSize: size * 0.1, color: theme.textMuted }}>{label}</Body>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
