import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';

import * as dependenteDAO from '../../database/dao/dependenteDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing, radius } from '../../theme/colors';

const PARENTESCOS = ['Cônjuge', 'Filho(a)', 'Pai', 'Mãe', 'Irmão(ã)', 'Outro'];

export default function DependenteFormScreen({ route, navigation }: any) {
  const { clienteCpf, id } = (route.params || {}) as { clienteCpf?: string; id?: number };
  const editando = !!id;
  const { triggerRefresh } = useApp();

  const [nome, setNome] = useState('');
  const [dataNasc, setDataNasc] = useState('');
  const [parentesco, setParentesco] = useState('Filho(a)');
  const [errors, setErrors] = useState<{ nome?: string; dataNasc?: string }>({});

  useEffect(() => {
    if (editando && id) {
      const d = dependenteDAO.buscarPorId(id);
      if (d) {
        setNome(d.nome);
        setDataNasc(d.data_nascimento || '');
        setParentesco(d.grau_parentesco || 'Filho(a)');
      }
    }
  }, [id, editando]);

  const salvar = () => {
    const e: { nome?: string; dataNasc?: string } = {};
    if (!nome.trim()) e.nome = 'Nome obrigatório';
    if (dataNasc && !/^\d{4}-\d{2}-\d{2}$/.test(dataNasc)) {
      e.dataNasc = 'Use o formato YYYY-MM-DD';
    }
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    try {
      if (editando && id) {
        dependenteDAO.atualizarDependente({
          id,
          nome: nome.trim(),
          data_nascimento: dataNasc || undefined,
          grau_parentesco: parentesco,
        });
      } else {
        dependenteDAO.inserirDependente({
          nome: nome.trim(),
          data_nascimento: dataNasc || undefined,
          grau_parentesco: parentesco,
          cliente_cpf: clienteCpf!,
        });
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
        <Text style={styles.title}>{editando ? 'Editar dependente' : 'Novo dependente'}</Text>

        <Input
          label="Nome *"
          value={nome}
          onChangeText={setNome}
          error={errors.nome}
          autoCapitalize="words"
        />

        <Input
          label="Data de nascimento (YYYY-MM-DD)"
          value={dataNasc}
          onChangeText={setDataNasc}
          placeholder="2015-03-22"
          error={errors.dataNasc}
        />

        <Text style={styles.label}>Grau de parentesco</Text>
        <View style={styles.chipRow}>
          {PARENTESCOS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.chip, parentesco === p && styles.chipAtivo]}
              onPress={() => setParentesco(p)}
            >
              <Text style={[styles.chipText, parentesco === p && styles.chipTextAtivo]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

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
  label: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF', fontWeight: '600' },
});
