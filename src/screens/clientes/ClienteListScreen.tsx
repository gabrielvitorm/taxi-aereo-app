import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as clienteDAO from '../../database/dao/clienteDAO';
import { useApp } from '../../context/AppContext';
import { Cliente } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarCpf } from '../../utils/cpfValidator';

export default function ClienteListScreen({ navigation }: any) {
  const { refreshKey } = useApp();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');

  const carregar = useCallback(() => {
    try {
      setClientes(clienteDAO.buscarTodosComContagem());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const filtrados = clientes.filter((c) =>
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    c.cpf.includes(busca.replace(/\D/g, ''))
  );

  if (loading) return <LoadingSpinner />;

  const iniciais = (nome: string) => {
    const partes = nome.trim().split(' ');
    return (partes[0]?.[0] || '') + (partes[partes.length - 1]?.[0] || '');
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.input}
          placeholder="Buscar por nome ou CPF..."
          placeholderTextColor={colors.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      {filtrados.length === 0 ? (
        <EmptyState
          icon="person-outline"
          title={busca ? 'Nenhum resultado' : 'Nenhum cliente cadastrado'}
          message={busca ? 'Tente outro termo.' : 'Toque no + para adicionar.'}
        />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => item.cpf}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('ClienteDetail', { cpf: item.cpf })}>
              <View style={styles.row}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{iniciais(item.nome).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <Text style={styles.cpf}>{formatarCpf(item.cpf)}</Text>
                </View>
                <View style={styles.depBadge}>
                  <Ionicons name="people" size={14} color={colors.primary} />
                  <Text style={styles.depText}>{item.qtd_dependentes ?? 0}</Text>
                </View>
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('ClienteForm', {})}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  input: { flex: 1, fontSize: 14, color: colors.textPrimary, paddingVertical: 6 },
  list: { padding: spacing.md, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  nome: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  cpf: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  depBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.infoLight,
    borderRadius: radius.full,
  },
  depText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 }, shadowRadius: 4,
  },
});
