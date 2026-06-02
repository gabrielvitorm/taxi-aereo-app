import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as carteiraDAO from '../../database/dao/carteiraDAO';
import { useApp } from '../../context/AppContext';
import { Carteira } from '../../types';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';
import { formatarData } from '../../utils/formatters';

export default function CarteiraScreen({ route, navigation }: any) {
  const { matricula } = route.params;
  const { triggerRefresh, refreshKey } = useApp();

  const [carteira, setCarteira] = useState<Carteira | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmando, setConfirmando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const [numero, setNumero] = useState('');
  const [dataExpedicao, setDataExpedicao] = useState('');
  const [orgaoExpedidor, setOrgaoExpedidor] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const carregar = useCallback(() => {
    try {
      const c = carteiraDAO.buscarPorPiloto(matricula);
      setCarteira(c);
      if (c) {
        setNumero(c.numero);
        setDataExpedicao(c.data_expedicao || '');
        setOrgaoExpedidor(c.orgao_expedidor || '');
      }
    } catch (e) {
      console.error('Erro ao carregar carteira:', e);
    } finally {
      setLoading(false);
    }
  }, [matricula]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const validar = (): boolean => {
    const erros: Record<string, string> = {};
    if (!numero.trim()) erros.numero = 'Número da carteira é obrigatório.';
    setErrors(erros);
    return Object.keys(erros).length === 0;
  };

  const salvar = () => {
    if (!validar()) return;
    setSalvando(true);
    try {
      if (carteira) {
        carteiraDAO.atualizarCarteira({
          piloto_matricula: matricula,
          numero,
          data_expedicao: dataExpedicao || undefined,
          orgao_expedidor: orgaoExpedidor || undefined,
        });
      } else {
        carteiraDAO.inserirCarteira({
          piloto_matricula: matricula,
          numero,
          data_expedicao: dataExpedicao || undefined,
          orgao_expedidor: orgaoExpedidor || undefined,
        });
      }
      triggerRefresh();
      Alert.alert('Sucesso', 'Carteira salva com sucesso.');
      carregar();
    } catch (e: any) {
      Alert.alert('Erro', e?.message || 'Não foi possível salvar a carteira.');
    } finally {
      setSalvando(false);
    }
  };

  const excluir = () => {
    try {
      carteiraDAO.deletarPorPiloto(matricula);
      triggerRefresh();
      setCarteira(null);
      setNumero('');
      setDataExpedicao('');
      setOrgaoExpedidor('');
    } catch (e: any) {
      Alert.alert('Erro', 'Não foi possível excluir a carteira.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ConfirmDialog
          visible={confirmando}
          title="Excluir carteira"
          message="Tem certeza que deseja excluir a carteira de habilitação? Esta ação não pode ser desfeita."
          confirmText="Excluir"
          destructive
          onConfirm={() => { setConfirmando(false); excluir(); }}
          onCancel={() => setConfirmando(false)}
        />

        {carteira && (
          <Card>
            <Text style={styles.sectionTitle}>Carteira atual</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Número:</Text>
              <Text style={styles.infoValue}>{carteira.numero}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Expedição:</Text>
              <Text style={styles.infoValue}>{formatarData(carteira.data_expedicao || '')}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Órgão:</Text>
              <Text style={styles.infoValue}>{carteira.orgao_expedidor || '-'}</Text>
            </View>
          </Card>
        )}

        <Card>
          <Text style={styles.sectionTitle}>{carteira ? 'Editar carteira' : 'Cadastrar carteira'}</Text>
          <Input
            label="Número da carteira *"
            value={numero}
            onChangeText={setNumero}
            placeholder="Ex: ANAC-12345"
            editable={!carteira}
            error={errors.numero}
            autoCapitalize="characters"
          />
          <Input
            label="Data de expedição (AAAA-MM-DD)"
            value={dataExpedicao}
            onChangeText={setDataExpedicao}
            placeholder="Ex: 2020-06-15"
          />
          <Input
            label="Órgão expedidor"
            value={orgaoExpedidor}
            onChangeText={setOrgaoExpedidor}
            placeholder="Ex: ANAC"
          />
          <Button
            title={salvando ? 'Salvando...' : carteira ? 'Salvar alterações' : 'Cadastrar carteira'}
            onPress={salvar}
            loading={salvando}
            style={{ marginTop: spacing.sm }}
          />
        </Card>

        {carteira && (
          <Button
            title="Excluir carteira"
            icon="trash-outline"
            variant="danger"
            onPress={() => setConfirmando(true)}
            style={{ marginTop: spacing.sm }}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg, paddingBottom: 40 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.md },
  infoRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  infoLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  infoValue: { fontSize: 13, color: colors.textPrimary, flex: 1 },
});
