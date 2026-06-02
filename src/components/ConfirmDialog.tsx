import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, radius } from '../theme/colors';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export default function ConfirmDialog({ visible, title, message, confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onCancel, destructive }: ConfirmDialogProps) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.btn, styles.cancel]} onPress={onCancel}>
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, destructive ? styles.destructive : styles.confirm]} onPress={onConfirm}>
              <Text style={styles.confirmText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  box: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, width: '80%' },
  title: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
  message: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.sm },
  btn: { flex: 1, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center' },
  cancel: { backgroundColor: colors.surfaceMuted },
  confirm: { backgroundColor: colors.primary },
  destructive: { backgroundColor: colors.danger },
  cancelText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  confirmText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});
