import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import * as clienteDAO from '../../database/dao/clienteDAO';
import * as aviaoDAO from '../../database/dao/aviaoDAO';
import * as funcionarioDAO from '../../database/dao/funcionarioDAO';
import * as servicoDAO from '../../database/dao/servicoDAO';
import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';
import { Cliente, Aviao, Funcionario, Servico } from '../../types';

import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarData, formatarHora, dataParaISO, horaParaString } from '../../utils/formatters';

function ResumoLinha({ icon, label, value }: { icon: string; label: string; value?: string }) {
  return (
    <View style={styles.resumoRow}>
      <Ionicons name={icon as any} size={16} color={colors.primary} />
      <Text style={styles.resumoLabel}>{label}:</Text>
      <Text style={styles.resumoValue}>{value || '-'}</Text>
    </View>
  );
}

export default function AlocacaoFormScreen({ navigation }: any) {
  const { triggerRefresh } = useApp();
  const [passo, setPasso] = useState(1);

  // Passo 1: dados do voo
  const [clienteCpf, setClienteCpf] = useState<string | null>(null);
  const [cidade, setCidade] = useState('');
  const [data, setData] = useState(new Date());
  const [hora, setHora] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  // Passo 2: avião
  const [aviaoId, setAviaoId] = useState<string | null>(null);

  // Passo 3: equipe
  const [atendenteMatricula, setAtendenteMatricula] = useState<string | null>(null);
  const [pilotoMatricula, setPilotoMatricula] = useState<string | null>(null);

  // Passo 4: serviços
  const [servicosSelecionados, setServicosSelecionados] = useState<string[]>([]);

  // Listas auxiliares
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [avioesDisp, setAvioesDisp] = useState<Aviao[]>([]);
  const [administrativos, setAdministrativos] = useState<Funcionario[]>([]);
  const [pilotos, setPilotos] = useState<Funcionario[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);

  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    setClientes(clienteDAO.buscarTodos());
    setAdministrativos(funcionarioDAO.buscarAdministrativos());
    setPilotos(funcionarioDAO.buscarPilotos());
    setServicos(servicoDAO.buscarTodos());
  }, []);

  // Recarrega aviões disponíveis quando entra no passo 2
  useEffect(() => {
    if (passo === 2) {
      const dataISO = dataParaISO(data);
      const horaStr = horaParaString(hora);
      setAvioesDisp(aviaoDAO.buscarDisponiveis(dataISO, horaStr));
    }
  }, [passo, data, hora]);

  const toggleServico = (codigo: string) => {
    setServicosSelecionados((prev) =>
      prev.includes(codigo) ? prev.filter((c) => c !== codigo) : [...prev, codigo]
    );
  };

  const podeAvancar = () => {
    if (passo === 1) return clienteCpf && cidade.trim() && data && hora;
    if (passo === 2) return !!aviaoId;
    if (passo === 3) return atendenteMatricula && pilotoMatricula;
    return true;
  };

  const avancar = () => {
    if (!podeAvancar()) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
      return;
    }
    setPasso(passo + 1);
  };

  const voltar = () => {
    if (passo === 1) navigation.goBack();
    else setPasso(passo - 1);
  };

  const salvar = () => {
    setSalvando(true);
    try {
      alocacaoDAO.criarAlocacao({
        cidade_destino: cidade.trim(),
        data_partida: dataParaISO(data),
        hora_partida: horaParaString(hora),
        cliente_cpf: clienteCpf!,
        aviao_id: aviaoId!,
        atendente_matricula: atendenteMatricula!,
        piloto_matricula: pilotoMatricula!,
        servicos: servicosSelecionados,
      });
      triggerRefresh();
      Alert.alert('Sucesso', 'Alocação criada com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert('Erro', e.message || 'Falha ao criar alocação.');
    } finally {
      setSalvando(false);
    }
  };

  const clienteSelecionado = clientes.find((c) => c.cpf === clienteCpf);
  const aviaoSelecionado = avioesDisp.find((a) => a.identificacao === aviaoId);
  const pilotoSelecionado = pilotos.find((p) => p.matricula === pilotoMatricula);
  const atendenteSelecionado = administrativos.find((a) => a.matricula === atendenteMatricula);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Stepper */}
      <View style={styles.stepper}>
        {[1, 2, 3, 4, 5].map((n) => (
          <View key={n} style={styles.stepWrap}>
            <View style={[styles.stepDot, passo >= n && styles.stepDotAtivo]}>
              {passo > n
                ? <Ionicons name="checkmark" size={14} color="#FFF" />
                : <Text style={[styles.stepNum, passo >= n && { color: '#FFF' }]}>{n}</Text>}
            </View>
            {n < 5 ? <View style={[styles.stepLine, passo > n && styles.stepLineAtivo]} /> : null}
          </View>
        ))}
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}>
        {/* PASSO 1 — Dados do voo */}
        {passo === 1 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 1: Dados do voo</Text>

            <Text style={styles.label}>Cliente *</Text>
            {clientes.length === 0 ? (
              <Text style={styles.empty}>Nenhum cliente cadastrado. Cadastre um cliente primeiro.</Text>
            ) : (
              <View style={styles.chipsList}>
                {clientes.map((c) => (
                  <TouchableOpacity
                    key={c.cpf}
                    style={[styles.chip, clienteCpf === c.cpf && styles.chipAtivo]}
                    onPress={() => setClienteCpf(c.cpf)}
                  >
                    <Text style={[styles.chipText, clienteCpf === c.cpf && styles.chipTextAtivo]}>
                      {c.nome}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Input
              label="Cidade destino *"
              value={cidade}
              onChangeText={setCidade}
              placeholder="Ex: São Paulo"
              style={{ marginTop: spacing.md }}
            />

            <Text style={styles.label}>Data de partida *</Text>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDate(true)}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary} />
              <Text style={styles.dateText}>{formatarData(dataParaISO(data))}</Text>
            </TouchableOpacity>
            {showDate && (
              <DateTimePicker
                value={data}
                mode="date"
                display="default"
                onChange={(_, selected) => {
                  setShowDate(false);
                  if (selected) setData(selected);
                }}
              />
            )}

            <Text style={styles.label}>Hora de partida *</Text>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTime(true)}>
              <Ionicons name="time-outline" size={18} color={colors.primary} />
              <Text style={styles.dateText}>{horaParaString(hora)}</Text>
            </TouchableOpacity>
            {showTime && (
              <DateTimePicker
                value={hora}
                mode="time"
                display="default"
                onChange={(_, selected) => {
                  setShowTime(false);
                  if (selected) setHora(selected);
                }}
              />
            )}
          </Card>
        )}

        {/* PASSO 2 — Aeronave */}
        {passo === 2 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 2: Selecione a aeronave</Text>
            <Text style={styles.subtitle}>
              Aviões disponíveis em {formatarData(dataParaISO(data))} às {horaParaString(hora)}
            </Text>

            {avioesDisp.length === 0 ? (
              <EmptyState
                icon="airplane-outline"
                title="Sem aviões disponíveis"
                message="Não há aviões livres nesse horário. Volte e escolha outra data/hora."
              />
            ) : (
              <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
                {avioesDisp.map((av) => (
                  <TouchableOpacity
                    key={av.identificacao}
                    style={[styles.optionCard, aviaoId === av.identificacao && styles.optionCardAtivo]}
                    onPress={() => setAviaoId(av.identificacao)}
                  >
                    <Ionicons
                      name="airplane"
                      size={28}
                      color={aviaoId === av.identificacao ? '#FFF' : colors.primary}
                    />
                    <View style={{ flex: 1, marginLeft: spacing.md }}>
                      <Text style={[styles.optTitle, aviaoId === av.identificacao && { color: '#FFF' }]}>
                        {av.identificacao} — {av.modelo}
                      </Text>
                      <Text style={[styles.optMeta, aviaoId === av.identificacao && { color: '#FFF' }]}>
                        Capacidade: {av.cap_minima}-{av.cap_maxima} passageiros
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Card>
        )}

        {/* PASSO 3 — Equipe */}
        {passo === 3 && (
          <>
            <Card>
              <Text style={styles.passoTitle}>Passo 3: Equipe</Text>
              <Text style={styles.label}>Atendente responsável *</Text>
              {administrativos.length === 0 ? (
                <Text style={styles.empty}>Nenhum administrativo cadastrado.</Text>
              ) : (
                <View style={styles.chipsList}>
                  {administrativos.map((a) => (
                    <TouchableOpacity
                      key={a.matricula}
                      style={[styles.chip, atendenteMatricula === a.matricula && styles.chipAtivo]}
                      onPress={() => setAtendenteMatricula(a.matricula)}
                    >
                      <Text style={[styles.chipText, atendenteMatricula === a.matricula && styles.chipTextAtivo]}>
                        {a.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Card>

            <Card>
              <Text style={styles.label}>Piloto designado *</Text>
              {pilotos.length === 0 ? (
                <Text style={styles.empty}>Nenhum piloto cadastrado.</Text>
              ) : (
                <View style={styles.chipsList}>
                  {pilotos.map((p) => (
                    <TouchableOpacity
                      key={p.matricula}
                      style={[styles.chip, pilotoMatricula === p.matricula && styles.chipAtivo]}
                      onPress={() => setPilotoMatricula(p.matricula)}
                    >
                      <Text style={[styles.chipText, pilotoMatricula === p.matricula && styles.chipTextAtivo]}>
                        {p.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </Card>
          </>
        )}

        {/* PASSO 4 — Serviços */}
        {passo === 4 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 4: Serviços extras</Text>
            <Text style={styles.subtitle}>Selecione os serviços (opcional)</Text>
            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              {servicos.map((s) => {
                const ativo = servicosSelecionados.includes(s.codigo);
                return (
                  <TouchableOpacity
                    key={s.codigo}
                    style={[styles.serviceItem, ativo && styles.serviceItemAtivo]}
                    onPress={() => toggleServico(s.codigo)}
                  >
                    <Ionicons
                      name={ativo ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={ativo ? colors.primary : colors.textMuted}
                    />
                    <View style={{ flex: 1, marginLeft: spacing.sm }}>
                      <Text style={styles.serviceName}>{s.nome}</Text>
                      <Text style={styles.serviceCode}>{s.codigo}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        )}

        {/* PASSO 5 — Confirmação */}
        {passo === 5 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 5: Confirmação</Text>
            <Text style={styles.subtitle}>Revise antes de salvar</Text>

            <ResumoLinha icon="person" label="Cliente" value={clienteSelecionado?.nome} />
            <ResumoLinha icon="location" label="Destino" value={cidade} />
            <ResumoLinha icon="calendar" label="Data" value={formatarData(dataParaISO(data))} />
            <ResumoLinha icon="time" label="Hora" value={horaParaString(hora)} />
            <ResumoLinha icon="airplane" label="Avião" value={`${aviaoSelecionado?.identificacao} — ${aviaoSelecionado?.modelo}`} />
            <ResumoLinha icon="people" label="Piloto" value={pilotoSelecionado?.nome} />
            <ResumoLinha icon="briefcase" label="Atendente" value={atendenteSelecionado?.nome} />
            <ResumoLinha
              icon="star"
              label="Serviços"
              value={
                servicosSelecionados.length === 0
                  ? 'Nenhum'
                  : servicos
                      .filter((s) => servicosSelecionados.includes(s.codigo))
                      .map((s) => s.nome)
                      .join(', ')
              }
            />
          </Card>
        )}
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.navBar}>
        <Button
          title={passo === 1 ? 'Cancelar' : 'Voltar'}
          variant="outline"
          onPress={voltar}
          style={{ flex: 1 }}
        />
        {passo < 5 ? (
          <Button title="Avançar" onPress={avancar} style={{ flex: 1 }} icon="arrow-forward" />
        ) : (
          <Button
            title="Salvar alocação"
            onPress={salvar}
            loading={salvando}
            style={{ flex: 1 }}
            icon="checkmark"
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepWrap: { flexDirection: 'row', alignItems: 'center' },
  stepDot: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.surfaceMuted,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: colors.border,
  },
  stepDotAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepNum: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  stepLine: { width: 30, height: 2, backgroundColor: colors.border },
  stepLineAtivo: { backgroundColor: colors.primary },
  passoTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.xs },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: spacing.sm },
  label: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginTop: spacing.md, marginBottom: 8 },
  chipsList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: radius.full, backgroundColor: colors.surfaceMuted,
  },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF', fontWeight: '600' },
  dateBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    marginBottom: spacing.sm,
  },
  dateText: { fontSize: 15, color: colors.textPrimary, fontWeight: '500' },
  optionCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  optionCardAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  optTitle: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  optMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  serviceItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  serviceItemAtivo: { backgroundColor: colors.infoLight },
  serviceName: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  serviceCode: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  resumoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginVertical: 6 },
  resumoLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  resumoValue: { fontSize: 13, color: colors.textPrimary, flex: 1 },
  navBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
