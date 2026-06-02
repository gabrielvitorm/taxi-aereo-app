import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';
import { Alocacao, Servico } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

function InfoRow({ icon, label, value }: { icon: string; label?: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon as any} size={16} color={colors.textSecondary} />
      {label ? <Text style={styles.infoLabel}>{label}:</Text> : null}
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function AlocacaoDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { triggerRefresh, refreshKey } = useApp();

  const [aloc, setAloc] = useState<Alocacao | null>(null);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [loading, setLoading] = useState(true);

  const [confirmConcluir, setConfirmConcluir] = useState(false);
  const [confirmCancelar, setConfirmCancelar] = useState(false);
  const [confirmExcluir, setConfirmExcluir] = useState(false);

  const carregar = useCallback(() => {
    try {
      setAloc(alocacaoDAO.buscarPorId(id));
      setServicos(alocacaoDAO.buscarServicosDeAlocacao(id));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const handleConcluir = () => {
    alocacaoDAO.concluirAlocacao(id);
    setConfirmConcluir(false);
    carregar();
    triggerRefresh();
  };

  const handleCancelar = () => {
    alocacaoDAO.cancelarAlocacao(id);
    setConfirmCancelar(false);
    carregar();
    triggerRefresh();
  };

  const handleExcluir = () => {
    setConfirmExcluir(false);
    try {
      alocacaoDAO.deletarAlocacao(id);
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', e.message);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!aloc) {
    return <View style={styles.center}><Text>Alocação não encontrada.</Text></View>;
  }

  const ativa = aloc.status === 'agendado';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
      <Card>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cidade}>✈️ {aloc.cidade_destino}</Text>
            <Text style={styles.dataHora}>
              {formatarData(aloc.data_partida)} às {aloc.hora_partida}
            </Text>
          </View>
          <Badge label={statusLabel(aloc.status)} variant={statusVariant(aloc.status)} />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Cliente</Text>
        <InfoRow icon="person-outline" value={aloc.cliente_nome ?? ''} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Aeronave</Text>
        <InfoRow icon="airplane-outline" label="Identificação" value={aloc.aviao_id} />
        <InfoRow icon="document-text-outline" label="Modelo" value={aloc.aviao_modelo ?? ''} />
        <InfoRow icon="people-outline" label="Capacidade" value={`${aloc.cap_minima}-${aloc.cap_maxima} pax`} />
        {aloc.hangar_localizacao ? (
          <InfoRow icon="business-outline" label="Hangar" value={aloc.hangar_localizacao} />
        ) : null}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Equipe</Text>
        <InfoRow icon="airplane-outline" label="Piloto" value={aloc.piloto_nome ?? ''} />
        <InfoRow icon="briefcase-outline" label="Atendente" value={aloc.atendente_nome ?? ''} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Serviços extras ({servicos.length})</Text>
        {servicos.length === 0 ? (
          <Text style={styles.empty}>Nenhum serviço extra contratado.</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 6 }}>
            {servicos.map((s) => (
              <Badge key={s.codigo} label={s.nome} variant="info" />
            ))}
          </View>
        )}
      </Card>

      <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
        {ativa && (
          <>
            <Button
              title="Marcar como concluído"
              icon="checkmark-circle"
              onPress={() => setConfirmConcluir(true)}
            />
            <Button
              title="Cancelar voo"
              icon="close-circle"
              variant="outline"
              onPress={() => setConfirmCancelar(true)}
            />
          </>
        )}
        <Button
          title="Excluir permanentemente"
          icon="trash-outline"
          variant="danger"
          onPress={() => setConfirmExcluir(true)}
        />
      </View>

      <ConfirmDialog
        visible={confirmConcluir}
        title="Concluir voo"
        message="Marcar este voo como concluído?"
        confirmText="Concluir"
        onConfirm={handleConcluir}
        onCancel={() => setConfirmConcluir(false)}
      />

      <ConfirmDialog
        visible={confirmCancelar}
        title="Cancelar alocação"
        message="Esta ação marcará a alocação como cancelada. Continuar?"
        confirmText="Cancelar voo"
        destructive
        onConfirm={handleCancelar}
        onCancel={() => setConfirmCancelar(false)}
      />

      <ConfirmDialog
        visible={confirmExcluir}
        title="Excluir alocação"
        message="Remover permanentemente do banco?"
        confirmText="Excluir"
        destructive
        onConfirm={handleExcluir}
        onCancel={() => setConfirmExcluir(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  cidade: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  dataHora: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  infoLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  infoValue: { fontSize: 13, color: colors.textPrimary, flex: 1 },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
});
