import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import Animated, { 
  useSharedValue, useAnimatedStyle, useAnimatedProps,
  withRepeat, withSequence, withTiming, withDelay, withSpring,
  Easing, interpolate, SharedValue, FadeIn,
} from 'react-native-reanimated';
import Svg, { Path, Line, Circle as SvgCircle } from 'react-native-svg';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Caption } from './Typography';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ═══════════════════════════════════════════════════
// 1. THOUGHT CONSTELLATION
//    Shows scattered mind-dots that glow brighter
//    as you log more thoughts. Represents the "chaos"
//    phase before synthesis creates connections.
// ═══════════════════════════════════════════════════

interface ConstellationNode {
  x: number;
  y: number;
  size: number;
  delay: number;
}

function AnimatedDot({ node, active }: { node: ConstellationNode; active: boolean }) {
  const scale = useSharedValue(0);
  const glow = useSharedValue(0.2);
  const theme = useAppTheme();

  useEffect(() => {
    scale.value = withDelay(node.delay, withSpring(1, { damping: 12, stiffness: 100 }));
    if (active) {
      glow.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1500 + node.delay, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.3, { duration: 1500 + node.delay, easing: Easing.inOut(Easing.ease) })
        ), -1, true
      );
    }
  }, [active]);

  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: glow.value,
  }));

  return (
    <Animated.View style={[{
      position: 'absolute',
      left: node.x - node.size / 2,
      top: node.y - node.size / 2,
      width: node.size,
      height: node.size,
      borderRadius: node.size / 2,
      backgroundColor: theme.primary,
    }, dotStyle]} />
  );
}

export function ThoughtConstellation({ count, containerWidth }: { count: number; containerWidth?: number }) {
  const theme = useAppTheme();
  const w = containerWidth || SCREEN_WIDTH - 48;
  const h = 120;
  const maxDots = 12;
  const visibleDots = Math.min(count, maxDots);

  // Generate deterministic positions based on index
  const nodes: ConstellationNode[] = useMemo(() => {
    const result: ConstellationNode[] = [];
    for (let i = 0; i < maxDots; i++) {
      const angle = (i / maxDots) * Math.PI * 2 + 0.5;
      const radiusX = w * 0.35 * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.7)));
      const radiusY = h * 0.35 * (0.4 + 0.6 * Math.abs(Math.cos(i * 2.3)));
      result.push({
        x: w / 2 + Math.cos(angle) * radiusX,
        y: h / 2 + Math.sin(angle) * radiusY,
        size: 6 + (i % 3) * 3,
        delay: i * 80,
      });
    }
    return result;
  }, [w, h]);

  return (
    <View style={[constellationStyles.container, { width: w, height: h }]}>
      {/* Connection lines between adjacent dots (faint) */}
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        {nodes.slice(0, visibleDots).map((node, i) => {
          if (i === 0) return null;
          const prev = nodes[i - 1];
          return (
            <Line
              key={i}
              x1={prev.x} y1={prev.y}
              x2={node.x} y2={node.y}
              stroke={theme.primary}
              strokeWidth={1}
              opacity={0.08}
              strokeDasharray="4,4"
            />
          );
        })}
      </Svg>
      {/* Dots */}
      {nodes.slice(0, visibleDots).map((node, i) => (
        <AnimatedDot key={i} node={node} active={i < visibleDots} />
      ))}
      {/* "Ghost" dots for empty slots */}
      {nodes.slice(visibleDots).map((node, i) => (
        <View key={`ghost-${i}`} style={{
          position: 'absolute',
          left: node.x - 3, top: node.y - 3,
          width: 6, height: 6, borderRadius: 3,
          backgroundColor: theme.border,
          opacity: 0.4,
        }} />
      ))}
    </View>
  );
}

const constellationStyles = StyleSheet.create({
  container: { position: 'relative' },
});


// ═══════════════════════════════════════════════════
// 2. WEEKLY ACTIVITY GRID
//    7-day strip showing which days had thought
//    activity. Like a mini GitHub contribution graph
//    but for your mind.
// ═══════════════════════════════════════════════════

interface DayActivity {
  label: string;
  count: number;
  isToday: boolean;
}

export function WeeklyActivityGrid({ rawThoughts }: { rawThoughts: { createdAt: string }[] }) {
  const theme = useAppTheme();
  const today = new Date();
  const days: DayActivity[] = [];
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(dayStart.getTime() + 86400000);
    
    const count = rawThoughts.filter(t => {
      const ts = new Date(t.createdAt).getTime();
      return ts >= dayStart.getTime() && ts < dayEnd.getTime();
    }).length;

    days.push({
      label: dayLabels[d.getDay()],
      count,
      isToday: i === 0,
    });
  }

  return (
    <View style={gridStyles.container}>
      {days.map((day, i) => {
        const intensity = Math.min(day.count / 3, 1); // 3 thoughts = max intensity
        const bgOpacity = day.count === 0 ? 0 : 0.15 + intensity * 0.85;
        return (
          <View key={i} style={{ alignItems: 'center', flex: 1 }}>
            <Animated.View 
              entering={FadeIn.delay(i * 60)}
              style={[
                { aspectRatio: 1, width: '100%', borderRadius: 12, backgroundColor: theme.ringBackground, justifyContent: 'center', alignItems: 'center' },
                day.isToday && { borderWidth: 2, borderColor: theme.primary },
                day.count > 0 && { backgroundColor: `rgba(0, 0, 0, ${bgOpacity})` },
                day.count > 0 && theme.primary === '#FFFFFF' && { backgroundColor: `rgba(255, 255, 255, ${bgOpacity})` } // invert opacity for dark mode dots
              ]}
            >
              {day.count > 0 && (
                <Text style={[{ fontSize: 14, fontWeight: '800', color: theme.text }, intensity > 0.5 && { color: theme.background }]}>{day.count}</Text>
              )}
            </Animated.View>
            <Caption style={[{ fontSize: 11, color: theme.textMuted, marginTop: 4, fontWeight: '600' }, day.isToday && { color: theme.text, fontWeight: '800' }]}>{day.label}</Caption>
          </View>
        );
      })}
    </View>
  );
}

const gridStyles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  dayCol: { alignItems: 'center', flex: 1 },
  dayCell: {
    aspectRatio: 1,
    width: '100%',
    borderRadius: 12,
    backgroundColor: AppTheme.ringBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayCell: {
    borderWidth: 2,
    borderColor: AppTheme.primary,
  },
  dayCount: { fontSize: 14, fontWeight: '800', color: AppTheme.text },
  dayLabel: { fontSize: 11, color: AppTheme.textMuted, marginTop: 4, fontWeight: '600' },
  todayLabel: { color: AppTheme.text, fontWeight: '800' },
});


// ═══════════════════════════════════════════════════
// 3. MIND WAVE
//    An animated SVG wave that represents the state
//    of your mind. Calm when empty, more turbulent
//    as thoughts accumulate. Purely ambient/visual.
// ═══════════════════════════════════════════════════

export function MindWave({ intensity = 0.3, customColor }: { intensity?: number; customColor?: string }) {
  const theme = useAppTheme();
  const color = customColor || theme.primary;
  const phase = useSharedValue(0);
  
  useEffect(() => {
    phase.value = withRepeat(
      withTiming(Math.PI * 2, { duration: 4000, easing: Easing.linear }),
      -1, false
    );
  }, []);

  // Static wave path since animated svg paths are complex in RN
  const amplitude = 8 + intensity * 16;
  const w = SCREEN_WIDTH - 40;
  const h = 40;
  const mid = h / 2;
  
  // Generate a smooth wave path
  const points = 50;
  let pathD = `M 0 ${mid}`;
  for (let i = 0; i <= points; i++) {
    const x = (i / points) * w;
    const y = mid + Math.sin((i / points) * Math.PI * 3) * amplitude;
    pathD += ` L ${x} ${y}`;
  }

  return (
    <View style={waveStyles.container}>
      <Svg width={w} height={h}>
        <Path d={pathD} stroke={color} strokeWidth={2} fill="none" opacity={0.15} />
        {/* Second wave, offset */}
        <Path 
          d={Array.from({ length: points + 1 }).reduce<string>((acc, _, i) => {
            const x = (i / points) * w;
            const y = mid + Math.sin((i / points) * Math.PI * 3 + 1) * amplitude * 0.6;
            return acc + ` L ${x} ${y}`;
          }, `M 0 ${mid}`)}
          stroke={color} strokeWidth={1.5} fill="none" opacity={0.08}
        />
      </Svg>
    </View>
  );
}

const waveStyles = StyleSheet.create({
  container: { marginVertical: 4, overflow: 'hidden' },
});


// ═══════════════════════════════════════════════════
// 4. CLARITY METER  
//    A horizontal bar that shows how "close" you are
//    to a synthesis. Fills up with each thought logged.
//    More fitting than a circular ring for this app.
// ═══════════════════════════════════════════════════

export function ClarityMeter({ count, goal = 7 }: { count: number; goal?: number }) {
  const theme = useAppTheme();
  const progress = useSharedValue(0);
  const fill = Math.min(count / goal, 1);

  useEffect(() => {
    progress.value = withSpring(fill, { damping: 15, stiffness: 80 });
  }, [count]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  const labels = ['chaos', '', '', 'forming', '', '', 'clarity'];

  return (
    <View style={{ marginVertical: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Caption style={{ fontSize: 12, color: theme.textMuted }}>🌪️ Chaos</Caption>
        <Caption style={{ fontSize: 12, color: theme.textMuted }}>💎 Clarity</Caption>
      </View>
      <View style={{ height: 8, backgroundColor: theme.ringBackground, borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: theme.primary, borderRadius: 4 }, fillStyle]} />
        {/* Marker dots */}
        {[1, 2, 3, 4, 5, 6].map(i => (
          <View key={i} style={[{ position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.5)' }, { left: `${(i / goal) * 100}%` as any }]} />
        ))}
      </View>
      <View style={{ alignItems: 'center', marginTop: 6 }}>
        <Caption style={{ fontSize: 12, color: theme.textMuted }}>{count} / {goal} thoughts</Caption>
      </View>
    </View>
  );
}



// Styles merged inline to use dynamic theme.
