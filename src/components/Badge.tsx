import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../theme/colors';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'piloto' | 'administrativo';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: colors.successLight, text: colors.success },
  warning: { bg: colors.warningLight, text: colors.warning },
  danger: { bg: colors.dangerLight, text: colors.danger },
  info: { bg: colors.infoLight, text: colors.info },
  neutral: { bg: colors.surfaceMuted, text: colors.textSecondary },
  piloto: { bg: colors.infoLight, text: colors.piloto },
  administrativo: { bg: '#EDE9FE', text: colors.administrativo },
};

export default function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const { bg, text } = variantStyles[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: radius.full, alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '600' },
});
