import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import { Hangar } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/SkeletonCard';
import { colors, spacing, radius } from '../../theme/colors';

export default function HangarListScreen({ navigation, route }: any) {
  const { refreshKey } = useApp();
  const [hangares, setHangares] = useState<Hangar[]>([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(() => {
    try {
      setHangares(hangarDAO.buscarComOcupacaoAtual());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  if (loading) return <SkeletonList />;

  return (
    <View style={styles.container}>
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.linkBtn}
          onPress={() => navigation.navigate('AviaoList')}
        >
          <Ionicons name="airplane-outline" size={16} color={colors.primary} />
          <Text style={styles.linkText}>Ver todos os aviões</Text>
        </TouchableOpacity>
      </View>

      {hangares.length === 0 ? (
        <EmptyState
          icon="business-outline"
          title="Nenhum hangar cadastrado"
          message="Toque no botão + para criar o primeiro hangar."
        />
      ) : (
        <FlatList
          data={hangares}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const ocupacaoAtual = item.ocupacao_atual ?? 0;
            const percent = item.limite_ocupacao > 0
              ? Math.min(100, (ocupacaoAtual / item.limite_ocupacao) * 100)
              : 0;
            const cor = percent >= 100 ? colors.danger : percent >= 70 ? colors.warning : colors.success;
            return (
              <Card onPress={() => navigation.navigate('HangarForm', { id: item.id })}>
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.localizacao}>{item.localizacao}</Text>
                    <Text style={styles.ocupacao}>
                      {ocupacaoAtual} / {item.limite_ocupacao} aviões
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: cor }]} />
                </View>

                <TouchableOpacity
                  style={styles.viewAvioes}
                  onPress={() => navigation.navigate('AviaoList', { hangarId: item.id })}
                >
                  <Text style={styles.viewAvioesText}>Ver aviões deste hangar</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.primary} />
                </TouchableOpacity>
              </Card>
            );
          }}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('HangarForm', {})}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  headerActions: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  list: { padding: spacing.md, paddingBottom: 100 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  localizacao: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  ocupacao: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  progressTrack: {
    height: 8,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radius.full },
  viewAvioes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: spacing.sm,
  },
  viewAvioesText: { fontSize: 12, color: colors.primary, fontWeight: '500' },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 }, shadowRadius: 6,
  },
});
