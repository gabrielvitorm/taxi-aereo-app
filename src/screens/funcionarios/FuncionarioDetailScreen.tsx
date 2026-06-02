import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as funcionarioDAO from '../../database/dao/funcionarioDAO';
import * as pilotoDAO from '../../database/dao/pilotoDAO';
import * as administrativoDAO from '../../database/dao/administrativoDAO';
import * as carteiraDAO from '../../database/dao/carteiraDAO';
import { useApp } from '../../context/AppContext';
import { Funcionario, Piloto, Administrativo, Carteira } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';
import { formatarData } from '../../utils/formatters';

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon as any} size={16} color={colors.textSecondary} />
      <Text style={styles.infoLabel}>{label}:</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function FuncionarioDetailScreen({ route, navigation }: any) {
  const { matricula } = route.params;
  const { triggerRefresh, refreshKey } = useApp();
  const [func, setFunc] = useState<Funcionario | null>(null);
  const [extra, setExtra] = useState<Piloto | Administrativo | null>(null);
  const [carteira, setCarteira] = useState<Carteira | null>(null);
  const [subordinados, setSubordinados] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmando, setConfirmando] = useState(false);

  const carregar = useCallback(() => {
    try {
      const f = funcionarioDAO.buscarPorMatricula(matricula);
      if (!f) return;
      setFunc(f);
      if (f.tipo === 'piloto') {
        setExtra(pilotoDAO.buscarPorMatricula(matricula));
        setCarteira(carteiraDAO.buscarPorPiloto(matricula));
        setSubordinados(funcionarioDAO.buscarSubordinados(matricula));
      } else {
        setExtra(administrativoDAO.buscarPorMatricula(matricula));
      }
    } finally {
      setLoading(false);
    }
  }, [matricula]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const excluir = () => {
    try {
      funcionarioDAO.deletarFuncionario(matricula);
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', 'Não foi possível excluir. Pode haver alocações vinculadas.');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!func) return <View style={styles.center}><Text>Funcionário não encontrado.</Text></View>;

  const piloto = func.tipo === 'piloto' ? (extra as Piloto) : null;
  const admin = func.tipo === 'administrativo' ? (extra as Administrativo) : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
      <ConfirmDialog
        visible={confirmando}
        title="Excluir funcionário"
        message={`Tem certeza que deseja excluir ${func.nome}? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        destructive
        onConfirm={() => { setConfirmando(false); excluir(); }}
        onCancel={() => setConfirmando(false)}
      />

      <Card>
        <View style={styles.headerRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{func.nome.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.nome}>{func.nome}</Text>
            <Text style={styles.subtitle}>Matrícula: {func.matricula}</Text>
          </View>
          <Badge
            label={func.tipo === 'piloto' ? '🧑‍✈️ Piloto' : '🗂️ Admin'}
            variant={func.tipo === 'piloto' ? 'piloto' : 'administrativo'}
          />
        </View>
        <View style={styles.info}>
          {func.telefone ? <InfoRow icon="call-outline" label="Telefone" value={func.telefone} /> : null}
          {(func.rua || func.numero || func.bairro) ? (
            <InfoRow
              icon="location-outline"
              label="Endereço"
              value={`${func.rua || ''}${func.numero ? ', ' + func.numero : ''}${func.bairro ? ' — ' + func.bairro : ''}`}
            />
          ) : null}
        </View>
      </Card>

      {piloto ? (
        <Card>
          <Text style={styles.sectionTitle}>Informações do Piloto</Text>
          <InfoRow icon="time-outline" label="Horas de voo" value={`${piloto.horas_voo || 0} h`} />
          <InfoRow icon="school-outline" label="Formação" value={piloto.formacao || '-'} />
          <InfoRow icon="people-outline" label="Coordenador" value={piloto.coordenador_nome || 'Nenhum'} />
        </Card>
      ) : null}

      {func.tipo === 'piloto' ? (
        <Card onPress={() => navigation.navigate('Carteira', { matricula })}>
          <View style={styles.cardRowHeader}>
            <Text style={styles.sectionTitle}>Carteira de Habilitação</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
          {carteira ? (
            <>
              <InfoRow icon="card-outline" label="Número" value={carteira.numero} />
              <InfoRow icon="calendar-outline" label="Expedição" value={formatarData(carteira.data_expedicao || '')} />
              <InfoRow icon="business-outline" label="Órgão" value={carteira.orgao_expedidor || '-'} />
            </>
          ) : (
            <Text style={styles.empty}>Toque para cadastrar uma carteira.</Text>
          )}
        </Card>
      ) : null}

      {admin ? (
        <Card>
          <Text style={styles.sectionTitle}>Idiomas falados</Text>
          {admin.idiomas && admin.idiomas.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 8 }}>
              {admin.idiomas.map((i: string, idx: number) => <Badge key={idx} label={i} variant="administrativo" />)}
            </View>
          ) : <Text style={styles.empty}>Nenhum idioma cadastrado.</Text>}
        </Card>
      ) : null}

      {func.tipo === 'piloto' && subordinados.length > 0 ? (
        <Card>
          <Text style={styles.sectionTitle}>Pilotos coordenados ({subordinados.length})</Text>
          {subordinados.map((s) => (
            <View key={s.matricula} style={styles.subordinadoRow}>
              <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.subordinadoText}>{s.nome}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <Button title="Editar" icon="create-outline" variant="outline" onPress={() => navigation.navigate('FuncionarioForm', { matricula })} />
        <Button title="Excluir" icon="trash-outline" variant="danger" onPress={() => setConfirmando(true)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 24, fontWeight: '700' },
  nome: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  info: { marginTop: spacing.md, gap: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  infoValue: { fontSize: 13, color: colors.textPrimary, flex: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.sm },
  cardRowHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  subordinadoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  subordinadoText: { fontSize: 14, color: colors.textPrimary },
});
