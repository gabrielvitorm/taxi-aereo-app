import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as funcionarioDAO from '../../database/dao/funcionarioDAO';
import { useApp } from '../../context/AppContext';
import { Funcionario } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/SkeletonCard';
import { getItem, setItem } from '../../utils/storage';
import { colors, spacing, radius } from '../../theme/colors';

type FiltroTipo = 'todos' | 'piloto' | 'administrativo';

const filtroOpcoes: { key: FiltroTipo; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'piloto', label: 'Pilotos' },
  { key: 'administrativo', label: 'Administrativos' },
];

const FILTRO_KEY = 'funcionarios_filtro';

export default function FuncionarioListScreen({ navigation }: any) {
  const { refreshKey } = useApp();
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<FiltroTipo>('todos');

  useEffect(() => {
    getItem<string>(FILTRO_KEY, 'todos').then((saved) => setFiltro(saved as FiltroTipo));
  }, []);

  const carregar = useCallback(() => {
    try {
      const data = funcionarioDAO.buscarTodos();
      setFuncionarios(data);
    } catch (e) {
      console.error('Erro ao carregar funcionários:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const handleFiltro = (novo: string) => {
    setFiltro(novo as FiltroTipo);
    setItem(FILTRO_KEY, novo);
  };

  const filtrados = funcionarios.filter((f) => {
    if (filtro === 'todos') return true;
    return f.tipo === filtro;
  });

  if (loading) return <View style={styles.container}><SkeletonList count={5} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        {filtroOpcoes.map((f) => (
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
        <EmptyState icon="people-outline" title="Nenhum funcionário cadastrado" message="Toque no botão + para adicionar." />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => item.matricula}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('FuncionarioDetail', { matricula: item.matricula })}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <Text style={styles.matricula}>Mat. {item.matricula}</Text>
                </View>
                <Badge
                  label={item.tipo === 'piloto' ? '🧑‍✈️ Piloto' : '🗂️ Admin'}
                  variant={item.tipo === 'piloto' ? 'piloto' : 'administrativo'}
                />
              </View>
              {item.telefone ? (
                <View style={styles.metaRow}>
                  <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.meta}>{item.telefone}</Text>
                </View>
              ) : null}
            </Card>
          )}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('FuncionarioForm', {})} activeOpacity={0.85}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  filtros: { flexDirection: 'row', padding: spacing.md, gap: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: radius.full, backgroundColor: colors.surfaceMuted },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF' },
  list: { padding: spacing.md, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  nome: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  matricula: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  meta: { fontSize: 12, color: colors.textSecondary },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 3 }, shadowRadius: 4 },
});
