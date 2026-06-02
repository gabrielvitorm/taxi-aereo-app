import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text } from 'react-native';
import MaskInput from 'react-native-mask-input';

import * as clienteDAO from '../../database/dao/clienteDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing, radius } from '../../theme/colors';
import { validarCpf, limparCpf } from '../../utils/cpfValidator';

const CPF_MASK = [/\d/, /\d/, /\d/, '.', /\d/, /\d/, /\d/, '.', /\d/, /\d/, /\d/, '-', /\d/, /\d/];

export default function ClienteFormScreen({ route, navigation }: any) {
  const editando = route.params?.cpf as string | undefined;
  const { triggerRefresh } = useApp();

  const [cpf, setCpf] = useState('');
  const [nome, setNome] = useState('');
  const [errors, setErrors] = useState<{ cpf?: string; nome?: string }>({});

  useEffect(() => {
    if (editando) {
      const c = clienteDAO.buscarPorCpf(editando);
      if (c) {
        setCpf(c.cpf);
        setNome(c.nome);
      }
    }
  }, [editando]);

  const salvar = () => {
    const cpfLimpo = limparCpf(cpf);
    const e: { cpf?: string; nome?: string } = {};
    if (!nome.trim()) e.nome = 'Nome obrigatório';
    if (!editando) {
      if (!validarCpf(cpfLimpo)) e.cpf = 'CPF inválido';
      else if (clienteDAO.buscarPorCpf(cpfLimpo)) e.cpf = 'CPF já cadastrado';
    }
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    try {
      if (editando) {
        clienteDAO.atualizarCliente({ cpf: editando, nome: nome.trim() });
      } else {
        clienteDAO.inserirCliente({ cpf: cpfLimpo, nome: nome.trim() });
      }
      triggerRefresh();
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Erro', err.message || 'Falha ao salvar.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Text style={styles.title}>{editando ? 'Editar cliente' : 'Novo cliente'}</Text>

        <Text style={styles.label}>CPF *</Text>
        <MaskInput
          style={[styles.maskInput, errors.cpf ? styles.inputError : undefined]}
          value={cpf}
          onChangeText={(masked) => setCpf(masked)}
          mask={CPF_MASK}
          editable={!editando}
          keyboardType="numeric"
          placeholder="000.000.000-00"
          placeholderTextColor={colors.textMuted}
        />
        {errors.cpf ? <Text style={styles.errorText}>{errors.cpf}</Text> : null}

        <View style={{ height: spacing.md }} />

        <Input
          label="Nome completo *"
          value={nome}
          onChangeText={setNome}
          error={errors.nome}
          autoCapitalize="words"
        />

        <Button
          title={editando ? 'Atualizar' : 'Cadastrar'}
          onPress={salvar}
          style={{ marginTop: spacing.md, width: '100%' }}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  title: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginBottom: 6 },
  maskInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
    minHeight: 44,
  },
  inputError: { borderColor: colors.danger },
  errorText: { fontSize: 12, color: colors.danger, marginTop: 4 },
});
