import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text } from 'react-native';

import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';

export default function HangarFormScreen({ route, navigation }: any) {
  const editando: number | undefined = route.params?.id;
  const { triggerRefresh } = useApp();

  const [localizacao, setLocalizacao] = useState('');
  const [limite, setLimite] = useState('');
  const [ocupacaoAtual, setOcupacaoAtual] = useState(0);
  const [confirmVisible, setConfirmVisible] = useState(false);

  useEffect(() => {
    if (!editando) return;
    const h = hangarDAO.buscarPorId(editando);
    if (h) {
      setLocalizacao(h.localizacao);
      setLimite(String(h.limite_ocupacao));
      setOcupacaoAtual(hangarDAO.contarAvioesDoHangar(editando));
    }
  }, [editando]);

  const salvar = () => {
    const lim = parseInt(limite, 10);
    if (!localizacao.trim()) {
      Alert.alert('Atenção', 'Informe a localização.');
      return;
    }
    if (isNaN(lim) || lim <= 0) {
      Alert.alert('Atenção', 'Limite de ocupação deve ser um número positivo.');
      return;
    }
    if (editando && lim < ocupacaoAtual) {
      Alert.alert('Atenção', `O hangar já possui ${ocupacaoAtual} aviões. Limite mínimo permitido: ${ocupacaoAtual}.`);
      return;
    }

    try {
      if (editando) {
        hangarDAO.atualizarHangar(editando, { localizacao, limite_ocupacao: lim });
      } else {
        hangarDAO.inserirHangar({ localizacao, limite_ocupacao: lim });
      }
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', e.message || 'Falha ao salvar.');
    }
  };

  const excluir = () => {
    if (!editando) return;
    if (ocupacaoAtual > 0) {
      Alert.alert('Não é possível excluir', `Este hangar tem ${ocupacaoAtual} aviões. Remova-os primeiro.`);
      return;
    }
    setConfirmVisible(true);
  };

  const confirmarExclusao = () => {
    setConfirmVisible(false);
    if (!editando) return;
    try {
      hangarDAO.deletarHangar(editando);
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', e.message || 'Falha ao excluir.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Text style={styles.title}>{editando ? 'Editar hangar' : 'Novo hangar'}</Text>
        <Input
          label="Localização *"
          value={localizacao}
          onChangeText={setLocalizacao}
          placeholder="Ex: Aeroporto - Setor C"
        />
        <Input
          label="Limite de ocupação (aviões) *"
          value={limite}
          onChangeText={setLimite}
          keyboardType="numeric"
        />
        {editando ? (
          <Text style={styles.info}>Ocupação atual: {ocupacaoAtual} aviões</Text>
        ) : null}

        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Button title={editando ? 'Atualizar' : 'Cadastrar'} onPress={salvar} />
          {editando ? (
            <Button title="Excluir" variant="danger" onPress={excluir} />
          ) : null}
        </View>
      </Card>

      <ConfirmDialog
        visible={confirmVisible}
        title="Excluir hangar"
        message="Confirma a exclusão deste hangar?"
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
  info: { fontSize: 12, color: colors.textSecondary, marginTop: -spacing.sm, marginBottom: spacing.lg },
});
