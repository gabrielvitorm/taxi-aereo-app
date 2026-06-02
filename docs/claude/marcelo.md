# Guide Claude — Marcelo (Alocações e Clientes)

## Escopo Restrito
Marcelo trabalha SOMENTE nos seguintes arquivos:
- `src/screens/alocacoes/AlocacaoListScreen.tsx` (criar)
- `src/screens/alocacoes/AlocacaoFormScreen.tsx` (criar)
- `src/screens/alocacoes/AlocacaoDetailScreen.tsx` (criar)
- `src/screens/clientes/ClienteListScreen.tsx` (criar)
- `src/screens/clientes/ClienteFormScreen.tsx` (criar)
- `src/screens/clientes/ClienteDetailScreen.tsx` (criar)
- `src/screens/clientes/DependenteFormScreen.tsx` (criar)
- `src/navigation/AppNavigator.tsx` (apenas substituir os imports/placeholders dos domínios alocacoes e clientes)

**NUNCA editar:** qualquer outro arquivo do projeto.

## Branch
`feature/marcelo-domains` — criada a partir da `main` APÓS o PR do Gabriel estar mergeado.

## Pré-requisito
Antes de começar:
```bash
git log --oneline main | head -5
```
Deve mostrar commits do Gabriel. Se não mostrar, esperar o PR ser mergeado.

## DAOs Disponíveis (leitura, nunca editar)
- `src/database/dao/alocacaoDAO.ts` — criarAlocacao, buscarTodas, buscarPorId, cancelarAlocacao, concluirAlocacao, deletarAlocacao, buscarServicosDeAlocacao
- `src/database/dao/clienteDAO.ts` — inserirCliente, atualizarCliente, deletarCliente, buscarTodos, buscarTodosComContagem, buscarPorCpf
- `src/database/dao/dependenteDAO.ts` — inserirDependente, deletarDependente, buscarPorCliente
- `src/database/dao/aviaoDAO.ts` — buscarDisponiveis(data, hora)
- `src/database/dao/funcionarioDAO.ts` — buscarPilotos, buscarAdministrativos
- `src/database/dao/servicoDAO.ts` — buscarTodos

## Adaptações necessárias (JS → TS)
- `confirmDialog()` imperativo → estado + `<ConfirmDialog visible={...}>` componente
- Badge `variant="admin"` → `variant="administrativo"`
- Sem `fullWidth` no Button
- Props de navegação: `({ navigation, route }: any)`
- AlocacaoFormScreen: wizard de 5 passos com estado `passo: 1–5`
- Após mutação: chamar `triggerRefresh()` do `useApp()`

## Regra de commits
SEM "Co-Authored-By". Exemplo: `git commit -m "feat: adicionar telas de alocações"`

## Referência de Implementação — Código Original JS

### AlocacaoListScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

export default function AlocacaoListScreen({ navigation }) {
  const { refreshKey } = useApp();
  const [alocacoes, setAlocacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos'); // todos | agendado | concluido | cancelado

  const carregar = useCallback(() => {
    try {
      setAlocacoes(alocacaoDAO.buscarTodas());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const filtrados = alocacoes.filter((a) => {
    if (filtro === 'todos') return true;
    return a.status === filtro;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        {[
          { key: 'todos', label: 'Todas' },
          { key: 'agendado', label: '🟡 Agendadas' },
          { key: 'concluido', label: '✅ Concluídas' },
          { key: 'cancelado', label: '❌ Canceladas' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, filtro === f.key && styles.chipAtivo]}
            onPress={() => setFiltro(f.key)}
          >
            <Text style={[styles.chipText, filtro === f.key && styles.chipTextAtivo]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtrados.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title={filtro === 'todos' ? 'Nenhuma alocação' : 'Nada neste filtro'}
          message="Toque no + para criar uma nova alocação de voo."
        />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('AlocacaoDetail', { id: item.id })}>
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cidade}>✈️ {item.cidade_destino}</Text>
                  <Text style={styles.dataHora}>
                    {formatarData(item.data_partida)} às {item.hora_partida}
                  </Text>
                </View>
                <Badge label={statusLabel(item.status)} variant={statusVariant(item.status)} />
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <Ionicons name="person" size={14} color={colors.textSecondary} />
                <Text style={styles.infoText}>{item.cliente_nome}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="airplane" size={14} color={colors.textSecondary} />
                <Text style={styles.infoText}>{item.aviao_modelo}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="people" size={14} color={colors.textSecondary} />
                <Text style={styles.infoText}>
                  Piloto: {item.piloto_nome} • Atend.: {item.atendente_nome}
                </Text>
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AlocacaoForm')}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  filtros: {
    flexDirection: 'row', flexWrap: 'wrap',
    padding: spacing.md, gap: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  chip: {
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: radius.full, backgroundColor: colors.surfaceMuted,
  },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF' },
  list: { padding: spacing.md, paddingBottom: 100 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  cidade: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  dataHora: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  divider: {
    height: 1, backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  infoText: { fontSize: 12, color: colors.textSecondary, flex: 1 },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 }, shadowRadius: 4,
  },
});
```

### AlocacaoFormScreen.js
```javascript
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

import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarData, formatarHora, dataParaISO, horaParaString } from '../../utils/formatters';

export default function AlocacaoFormScreen({ navigation }) {
  const { triggerRefresh } = useApp();
  const [passo, setPasso] = useState(1);

  // Passo 1: dados do voo
  const [clienteCpf, setClienteCpf] = useState(null);
  const [cidade, setCidade] = useState('');
  const [data, setData] = useState(new Date());
  const [hora, setHora] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  // Passo 2: avião
  const [aviaoId, setAviaoId] = useState(null);

  // Passo 3: equipe
  const [atendenteMatricula, setAtendenteMatricula] = useState(null);
  const [pilotoMatricula, setPilotoMatricula] = useState(null);

  // Passo 4: serviços
  const [servicosSelecionados, setServicosSelecionados] = useState([]);

  // Listas auxiliares
  const [clientes, setClientes] = useState([]);
  const [avioesDisp, setAvioesDisp] = useState([]);
  const [administrativos, setAdministrativos] = useState([]);
  const [pilotos, setPilotos] = useState([]);
  const [servicos, setServicos] = useState([]);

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

  const toggleServico = (codigo) => {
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
        cliente_cpf: clienteCpf,
        aviao_id: aviaoId,
        atendente_matricula: atendenteMatricula,
        piloto_matricula: pilotoMatricula,
        servicos: servicosSelecionados,
      });
      triggerRefresh();
      Alert.alert('Sucesso', 'Alocação criada com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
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

function ResumoLinha({ icon, label, value }) {
  return (
    <View style={styles.resumoRow}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <Text style={styles.resumoLabel}>{label}:</Text>
      <Text style={styles.resumoValue}>{value || '-'}</Text>
    </View>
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
```

### AlocacaoDetailScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';

import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

export default function AlocacaoDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { triggerRefresh, refreshKey } = useApp();

  const [aloc, setAloc] = useState(null);
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(() => {
    try {
      setAloc(alocacaoDAO.buscarPorId(id));
      setServicos(alocacaoDAO.buscarServicosDeAlocacao(id));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const concluir = () => {
    confirmDialog({
      title: 'Concluir voo',
      message: 'Marcar este voo como concluído?',
      confirmText: 'Concluir',
      onConfirm: () => {
        alocacaoDAO.concluirAlocacao(id);
        carregar();
        triggerRefresh();
      },
    });
  };

  const cancelar = () => {
    confirmDialog({
      title: 'Cancelar alocação',
      message: 'Esta ação marcará a alocação como cancelada. Continuar?',
      destructive: true,
      confirmText: 'Cancelar voo',
      onConfirm: () => {
        alocacaoDAO.cancelarAlocacao(id);
        carregar();
        triggerRefresh();
      },
    });
  };

  const excluir = () => {
    confirmDialog({
      title: 'Excluir alocação',
      message: 'Remover permanentemente do banco?',
      destructive: true,
      confirmText: 'Excluir',
      onConfirm: () => {
        try {
          alocacaoDAO.deletarAlocacao(id);
          triggerRefresh();
          navigation.goBack();
        } catch (e) {
          Alert.alert('Erro', e.message);
        }
      },
    });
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
        <InfoRow icon="person-outline" value={aloc.cliente_nome} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Aeronave</Text>
        <InfoRow icon="airplane-outline" label="Identificação" value={aloc.aviao_id} />
        <InfoRow icon="document-text-outline" label="Modelo" value={aloc.aviao_modelo} />
        <InfoRow icon="people-outline" label="Capacidade" value={`${aloc.cap_minima}-${aloc.cap_maxima} pax`} />
        {aloc.hangar_localizacao ? (
          <InfoRow icon="business-outline" label="Hangar" value={aloc.hangar_localizacao} />
        ) : null}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Equipe</Text>
        <InfoRow icon="airplane-outline" label="Piloto" value={aloc.piloto_nome} />
        <InfoRow icon="briefcase-outline" label="Atendente" value={aloc.atendente_nome} />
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
            <Button title="Marcar como concluído" icon="checkmark-circle" onPress={concluir} fullWidth />
            <Button title="Cancelar voo" icon="close-circle" variant="outline" onPress={cancelar} fullWidth />
          </>
        )}
        <Button title="Excluir permanentemente" icon="trash-outline" variant="danger" onPress={excluir} fullWidth />
      </View>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={16} color={colors.textSecondary} />
      {label ? <Text style={styles.infoLabel}>{label}:</Text> : null}
      <Text style={styles.infoValue}>{value}</Text>
    </View>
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
```

### ClienteListScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as clienteDAO from '../../database/dao/clienteDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarCpf } from '../../utils/cpfValidator';

export default function ClienteListScreen({ navigation }) {
  const { refreshKey } = useApp();
  const [clientes, setClientes] = useState([]);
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

  const iniciais = (nome) => {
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
                  <Text style={styles.depText}>{item.qtd_dependentes}</Text>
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
  },
});
```

### ClienteFormScreen.js
```javascript
import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text } from 'react-native';
import MaskInput, { Masks } from 'react-native-mask-input';

import * as clienteDAO from '../../database/dao/clienteDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing, radius } from '../../theme/colors';
import { validarCPF, limparCpf } from '../../utils/cpfValidator';

export default function ClienteFormScreen({ route, navigation }) {
  const editando = route.params?.cpf;
  const { triggerRefresh } = useApp();

  const [cpf, setCpf] = useState('');
  const [nome, setNome] = useState('');
  const [errors, setErrors] = useState({});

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
    const e = {};
    if (!nome.trim()) e.nome = 'Nome obrigatório';
    if (!editando) {
      if (!validarCPF(cpfLimpo)) e.cpf = 'CPF inválido';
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
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao salvar.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Text style={styles.title}>{editando ? 'Editar cliente' : 'Novo cliente'}</Text>

        <Text style={styles.label}>CPF *</Text>
        <MaskInput
          style={[styles.maskInput, errors.cpf && styles.inputError]}
          value={cpf}
          onChangeText={(masked) => setCpf(masked)}
          mask={Masks.BRL_CPF}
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
          fullWidth
          style={{ marginTop: spacing.md }}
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
```

### ClienteDetailScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as clienteDAO from '../../database/dao/clienteDAO';
import * as dependenteDAO from '../../database/dao/dependenteDAO';
import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';

import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';
import { formatarCpf } from '../../utils/cpfValidator';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

export default function ClienteDetailScreen({ route, navigation }) {
  const { cpf } = route.params;
  const { triggerRefresh, refreshKey } = useApp();

  const [cliente, setCliente] = useState(null);
  const [dependentes, setDependentes] = useState([]);
  const [alocacoes, setAlocacoes] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const excluirCliente = () => {
    confirmDialog({
      title: 'Excluir cliente',
      message: 'Todos os dependentes vinculados serão excluídos automaticamente. Continuar?',
      destructive: true,
      confirmText: 'Excluir',
      onConfirm: () => {
        try {
          clienteDAO.deletarCliente(cpf);
          triggerRefresh();
          navigation.goBack();
        } catch (e) {
          Alert.alert('Erro', 'Não é possível excluir. Existem alocações vinculadas.');
        }
      },
    });
  };

  const excluirDependente = (id, nome) => {
    confirmDialog({
      title: 'Excluir dependente',
      message: `Excluir ${nome}?`,
      destructive: true,
      onConfirm: () => {
        dependenteDAO.deletarDependente(id);
        carregar();
        triggerRefresh();
      },
    });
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
            onPress={excluirCliente}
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
                  {d.grau_parentesco || '-'} • {formatarData(d.data_nascimento)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('DependenteForm', { clienteCpf: cpf, id: d.id })}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="create-outline" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => excluirDependente(d.id, d.nome)}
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
              onPress={() => navigation.navigate('AlocacoesTab', {
                screen: 'AlocacaoDetail',
                params: { id: a.id },
              })}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  nome: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  cpf: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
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
```

### DependenteFormScreen.js
```javascript
import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';

import * as dependenteDAO from '../../database/dao/dependenteDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing, radius } from '../../theme/colors';

const PARENTESCOS = ['Cônjuge', 'Filho(a)', 'Pai', 'Mãe', 'Irmão(ã)', 'Outro'];

export default function DependenteFormScreen({ route, navigation }) {
  const { clienteCpf, id } = route.params || {};
  const editando = !!id;
  const { triggerRefresh } = useApp();

  const [nome, setNome] = useState('');
  const [dataNasc, setDataNasc] = useState('');
  const [parentesco, setParentesco] = useState('Filho(a)');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editando) {
      const d = dependenteDAO.buscarPorId(id);
      if (d) {
        setNome(d.nome);
        setDataNasc(d.data_nascimento || '');
        setParentesco(d.grau_parentesco || 'Filho(a)');
      }
    }
  }, [id, editando]);

  const salvar = () => {
    const e = {};
    if (!nome.trim()) e.nome = 'Nome obrigatório';
    if (dataNasc && !/^\d{4}-\d{2}-\d{2}$/.test(dataNasc)) {
      e.dataNasc = 'Use o formato YYYY-MM-DD';
    }
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    try {
      if (editando) {
        dependenteDAO.atualizarDependente({
          id,
          nome: nome.trim(),
          data_nascimento: dataNasc,
          grau_parentesco: parentesco,
        });
      } else {
        dependenteDAO.inserirDependente({
          nome: nome.trim(),
          data_nascimento: dataNasc,
          grau_parentesco: parentesco,
          cliente_cpf: clienteCpf,
        });
      }
      triggerRefresh();
      navigation.goBack();
    } catch (err) {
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
          fullWidth
          style={{ marginTop: spacing.md }}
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
```
