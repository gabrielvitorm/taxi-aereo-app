import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';
import { Alocacao } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/SkeletonCard';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';
import { getItem, setItem } from '../../utils/storage';

const FILTRO_KEY = 'alocacoes_filtro';

export default function AlocacaoListScreen({ navigation }: any) {
  const { refreshKey } = useApp();
  const [alocacoes, setAlocacoes] = useState<Alocacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');

  useEffect(() => {
    getItem<string>(FILTRO_KEY, 'todos').then(setFiltro);
  }, []);

  const carregar = useCallback(() => {
    try {
      setAlocacoes(alocacaoDAO.buscarTodas());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const handleFiltro = (novo: string) => {
    setFiltro(novo);
    setItem(FILTRO_KEY, novo);
  };

  const filtrados = alocacoes.filter((a) => filtro === 'todos' || a.status === filtro);

  if (loading) return <SkeletonList />;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        {[
          { key: 'todos', label: 'Todas' },
          { key: 'agendado', label: '🟡 Agendadas' },
          { key: 'concluido', label: '✅ Concluídas' },
          { key: 'cancelado', label: '❌ Canceladas' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, filtro === f.key && styles.chipAtivo]}
            onPress={() => handleFiltro(f.key)}
          >
            <Text style={[styles.chipText, filtro === f.key && styles.chipTextAtivo]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtrados.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title={filtro === 'todos' ? 'Nenhuma alocação' : 'Nada neste filtro'}
          message="Toque no + para criar uma nova alocação de voo."
        />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('AlocacaoDetail', { id: item.id })}>
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cidade}>✈️ {item.cidade_destino}</Text>
                  <Text style={styles.dataHora}>
                    {formatarData(item.data_partida)} às {item.hora_partida}
                  </Text>
                </View>
                <Badge label={statusLabel(item.status)} variant={statusVariant(item.status)} />
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <Ionicons name="person" size={14} color={colors.textSecondary} />
                <Text style={styles.infoText}>{item.cliente_nome}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="airplane" size={14} color={colors.textSecondary} />
                <Text style={styles.infoText}>{item.aviao_modelo}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="people" size={14} color={colors.textSecondary} />
                <Text style={styles.infoText}>
                  Piloto: {item.piloto_nome} • Atend.: {item.atendente_nome}
                </Text>
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AlocacaoForm')}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  filtros: {
    flexDirection: 'row', flexWrap: 'wrap',
    padding: spacing.md, gap: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  chip: {
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: radius.full, backgroundColor: colors.surfaceMuted,
  },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF' },
  list: { padding: spacing.md, paddingBottom: 100 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  cidade: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  dataHora: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  divider: {
    height: 1, backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  infoText: { fontSize: 12, color: colors.textSecondary, flex: 1 },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 }, shadowRadius: 4,
  },
});
