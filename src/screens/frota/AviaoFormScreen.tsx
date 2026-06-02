import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';

import * as aviaoDAO from '../../database/dao/aviaoDAO';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import { Hangar } from '../../types';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing, radius } from '../../theme/colors';

export default function AviaoFormScreen({ route, navigation }: any) {
  const editando: string | undefined = route.params?.identificacao;
  const { triggerRefresh } = useApp();

  const [identificacao, setIdentificacao] = useState('');
  const [modelo, setModelo] = useState('');
  const [capMin, setCapMin] = useState('');
  const [capMax, setCapMax] = useState('');
  const [hangarId, setHangarId] = useState<number | null>(null);
  const [hangares, setHangares] = useState<Hangar[]>([]);
  const [confirmVisible, setConfirmVisible] = useState(false);

  useEffect(() => {
    setHangares(hangarDAO.buscarComOcupacaoAtual());

    if (editando) {
      const a = aviaoDAO.buscarPorIdentificacao(editando);
      if (a) {
        setIdentificacao(a.identificacao);
        setModelo(a.modelo);
        setCapMin(String(a.cap_minima ?? ''));
        setCapMax(String(a.cap_maxima ?? ''));
        setHangarId(a.hangar_id ?? null);
      }
    }
  }, [editando]);

  const salvar = () => {
    if (!identificacao.trim() || !modelo.trim()) {
      Alert.alert('Atenção', 'Identificação e modelo são obrigatórios.');
      return;
    }
    const cMin = parseInt(capMin, 10);
    const cMax = parseInt(capMax, 10);
    if (isNaN(cMin) || isNaN(cMax) || cMin <= 0 || cMax < cMin) {
      Alert.alert('Atenção', 'Capacidades inválidas. Máxima deve ser ≥ mínima.');
      return;
    }
    if (!hangarId) {
      Alert.alert('Atenção', 'Selecione um hangar.');
      return;
    }

    // Validação de limite do hangar (apenas em novo cadastro ou mudança de hangar)
    const h = hangares.find((x) => x.id === hangarId);
    if (h && !editando && (h.ocupacao_atual ?? 0) >= h.limite_ocupacao) {
      Alert.alert('Hangar lotado', `Este hangar já atingiu o limite de ${h.limite_ocupacao} aviões.`);
      return;
    }

    try {
      const dados = {
        identificacao: identificacao.trim(),
        modelo: modelo.trim(),
        cap_minima: cMin,
        cap_maxima: cMax,
        hangar_id: hangarId,
      };
      if (editando) {
        aviaoDAO.atualizarAviao(dados);
      } else {
        aviaoDAO.inserirAviao(dados);
      }
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', e.message || 'Falha ao salvar.');
    }
  };

  const excluir = () => {
    if (!editando) return;
    setConfirmVisible(true);
  };

  const confirmarExclusao = () => {
    setConfirmVisible(false);
    if (!editando) return;
    try {
      aviaoDAO.deletarAviao(editando);
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', 'Existe uma alocação para este avião.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Text style={styles.title}>{editando ? 'Editar avião' : 'Novo avião'}</Text>
        <Input
          label="Identificação *"
          value={identificacao}
          onChangeText={setIdentificacao}
          editable={!editando}
          autoCapitalize="characters"
          placeholder="Ex: PT-ABC"
        />
        <Input label="Modelo *" value={modelo} onChangeText={setModelo} placeholder="Cessna 172" />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Input
            label="Cap. mínima *"
            value={capMin}
            onChangeText={setCapMin}
            keyboardType="numeric"
            style={{ flex: 1 }}
          />
          <Input
            label="Cap. máxima *"
            value={capMax}
            onChangeText={setCapMax}
            keyboardType="numeric"
            style={{ flex: 1 }}
          />
        </View>

        <Text style={styles.sectionLabel}>HANGAR</Text>
        <View style={styles.hangarList}>
          {hangares.map((h) => {
            const lotado = (h.ocupacao_atual ?? 0) >= h.limite_ocupacao && hangarId !== h.id;
            return (
              <TouchableOpacity
                key={h.id}
                style={[
                  styles.hangarItem,
                  hangarId === h.id && styles.hangarItemAtivo,
                  lotado && styles.hangarItemDisabled,
                ]}
                onPress={() => !lotado && setHangarId(h.id ?? null)}
                disabled={lotado}
              >
                <Text style={[styles.hangarText, hangarId === h.id && styles.hangarTextAtivo]}>
                  {h.localizacao}
                </Text>
                <Text style={[styles.hangarMeta, hangarId === h.id && { color: '#FFF' }]}>
                  {h.ocupacao_atual ?? 0}/{h.limite_ocupacao} {lotado ? '(lotado)' : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Button title={editando ? 'Atualizar' : 'Cadastrar'} onPress={salvar} />
          {editando ? (
            <Button title="Excluir" variant="danger" onPress={excluir} />
          ) : null}
        </View>
      </Card>

      <ConfirmDialog
        visible={confirmVisible}
        title="Excluir avião"
        message="Confirma a exclusão deste avião?"
        destructive
        onConfirm={confirmarExclusao}
        onCancel={() => setConfirmVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  title: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.md },
  sectionLabel: {
    fontSize: 11, fontWeight: '600', color: colors.textSecondary,
    letterSpacing: 0.8, marginTop: spacing.md, marginBottom: spacing.sm,
  },
  hangarList: { gap: spacing.sm },
  hangarItem: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hangarItemAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  hangarItemDisabled: { opacity: 0.4 },
  hangarText: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  hangarTextAtivo: { color: '#FFF', fontWeight: '600' },
  hangarMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
