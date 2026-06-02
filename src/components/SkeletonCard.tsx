import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';

interface SkeletonCardProps {
  height?: number;
  style?: ViewStyle;
}

function SkeletonBox({ width, height, style }: { width?: number | string; height?: number; style?: ViewStyle }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.box,
        { width: width as any, height: height ?? 14, opacity },
        style,
      ]}
    />
  );
}

export default function SkeletonCard({ height, style }: SkeletonCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.row}>
        <View style={{ flex: 1, gap: 8 }}>
          <SkeletonBox width="60%" height={16} />
          <SkeletonBox width="40%" height={12} />
        </View>
        <SkeletonBox width={60} height={24} style={{ borderRadius: radius.full }} />
      </View>
      <SkeletonBox width="30%" height={12} style={{ marginTop: 10 }} />
    </View>
  );
}

export function SkeletonList({ count = 6 }: { count?: number }) {
  return (
    <View style={{ padding: spacing.md }}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} style={{ marginBottom: spacing.md }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  box: { backgroundColor: colors.border, borderRadius: radius.sm },
});
