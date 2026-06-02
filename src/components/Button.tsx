import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme/colors';

type ButtonVariant = 'primary' | 'outline' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
}

export default function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  return (
    <TouchableOpacity
      style={[styles.btn, isPrimary && styles.primary, isDanger && styles.danger, variant === 'outline' && styles.outline, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary || isDanger ? '#FFF' : colors.primary} size="small" />
      ) : (
        <>
          {icon && <Ionicons name={icon as any} size={16} color={isPrimary || isDanger ? '#FFF' : colors.primary} style={{ marginRight: 6 }} />}
          <Text style={[styles.text, (isPrimary || isDanger) && styles.textLight, variant === 'outline' && styles.textPrimary]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: radius.md },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
  disabled: { opacity: 0.5 },
  text: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  textLight: { color: '#FFF' },
  textPrimary: { color: colors.primary },
});
