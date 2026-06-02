import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as clienteDAO from '../../database/dao/clienteDAO';
import * as dependenteDAO from '../../database/dao/dependenteDAO';
import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';
import { Cliente, Dependente, Alocacao } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';
import { formatarCpf } from '../../utils/cpfValidator';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

export default function ClienteDetailScreen({ route, navigation }: any) {
  const { cpf } = route.params;
  const { triggerRefresh, refreshKey } = useApp();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [dependentes, setDependentes] = useState<Dependente[]>([]);
  const [alocacoes, setAlocacoes] = useState<Alocacao[]>([]);
  const [loading, setLoading] = useState(true);

  // confirmação: excluir cliente
  const [confirmDelCliente, setConfirmDelCliente] = useState(false);
  // confirmação: excluir dependente
  const [confirmDelDep, setConfirmDelDep] = useState(false);
  const [depParaExcluir, setDepParaExcluir] = useState<{ id: number; nome: string } | null>(null);

  const carregar = useCallback(() => {
    try {
      setCliente(clienteDAO.buscarPorCpf(cpf));
      setDependentes(dependenteDAO.buscarPorCliente(cpf));
      setAlocacoes(alocacaoDAO.buscarPorCliente(cpf));
    } finally {
      setLoading(false);
    }
  }, [cpf]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const handleConfirmarExcluirCliente = () => {
    setConfirmDelCliente(false);
    try {
      clienteDAO.deletarCliente(cpf);
      triggerRefresh();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não é possível excluir. Existem alocações vinculadas.');
    }
  };

  const handleConfirmarExcluirDep = () => {
    setConfirmDelDep(false);
    if (!depParaExcluir) return;
    dependenteDAO.deletarDependente(depParaExcluir.id);
    setDepParaExcluir(null);
    carregar();
    triggerRefresh();
  };

  if (loading) return <LoadingSpinner />;
  if (!cliente) return <View style={styles.center}><Text>Cliente não encontrado.</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
      <Card>
        <Text style={styles.nome}>{cliente.nome}</Text>
        <Text style={styles.cpf}>{formatarCpf(cliente.cpf)}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
          <Button
            title="Editar"
            icon="create-outline"
            variant="outline"
            onPress={() => navigation.navigate('ClienteForm', { cpf })}
            style={{ flex: 1 }}
          />
          <Button
            title="Excluir"
            icon="trash-outline"
            variant="danger"
            onPress={() => setConfirmDelCliente(true)}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      <Card>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Dependentes ({dependentes.length})</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('DependenteForm', { clienteCpf: cpf })}
            style={styles.addBtn}
          >
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.addText}>Adicionar</Text>
          </TouchableOpacity>
        </View>

        {dependentes.length === 0 ? (
          <Text style={styles.empty}>Nenhum dependente cadastrado.</Text>
        ) : (
          dependentes.map((d) => (
            <View key={d.id} style={styles.depRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.depNome}>{d.nome}</Text>
                <Text style={styles.depMeta}>
                  {d.grau_parentesco || '-'} • {formatarData(d.data_nascimento || '')}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('DependenteForm', { clienteCpf: cpf, id: d.id })}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="create-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setDepParaExcluir({ id: d.id as number, nome: d.nome });
                  setConfirmDelDep(true);
                }}
                style={{ marginLeft: 12 }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Histórico de alocações ({alocacoes.length})</Text>
        {alocacoes.length === 0 ? (
          <Text style={styles.empty}>Nenhuma alocação registrada.</Text>
        ) : (
          alocacoes.map((a) => (
            <TouchableOpacity
              key={a.id}
              style={styles.alocRow}
              onPress={() =>
                navigation.navigate('AlocacoesTab', {
                  screen: 'AlocacaoDetail',
                  params: { id: a.id },
                })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.alocCidade}>✈️ {a.cidade_destino}</Text>
                <Text style={styles.alocMeta}>
                  {formatarData(a.data_partida)} às {a.hora_partida} • {a.aviao_modelo}
                </Text>
              </View>
              <Badge label={statusLabel(a.status)} variant={statusVariant(a.status)} />
            </TouchableOpacity>
          ))
        )}
      </Card>

      <ConfirmDialog
        visible={confirmDelCliente}
        title="Excluir cliente"
        message="Todos os dependentes vinculados serão excluídos automaticamente. Continuar?"
        destructive
        confirmText="Excluir"
        onConfirm={handleConfirmarExcluirCliente}
        onCancel={() => setConfirmDelCliente(false)}
      />

      <ConfirmDialog
        visible={confirmDelDep}
        title="Excluir dependente"
        message={depParaExcluir ? `Excluir ${depParaExcluir.nome}?` : ''}
        destructive
        onConfirm={handleConfirmarExcluirDep}
        onCancel={() => { setConfirmDelDep(false); setDepParaExcluir(null); }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  nome: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  cpf: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  addText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', paddingVertical: spacing.sm },
  depRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  depNome: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  depMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  alocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  alocCidade: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  alocMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
