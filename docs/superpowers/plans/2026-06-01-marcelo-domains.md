# SkyTaxi-TS — Plano Marcelo (Alocações + Clientes)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar as telas dos domínios Alocações (List, Form 5-passos, Detail) e Clientes (List, Form, Detail, DependenteForm) no projeto `skytaxi-ts`, consumindo os DAOs e tipos já criados pelo Gabriel.

**Architecture:** Padrão List → Form → Detail por domínio. AlocacaoFormScreen é exceção: wizard de 5 passos (estado `passo: 1–5`). Após toda mutação, chamar `triggerRefresh()` do `useApp()`. Toda persistência via DAOs síncronos do expo-sqlite.

**Tech Stack:** React Native + TypeScript + expo-sqlite (DAOs já implementados), react-navigation, react-hook-form, @react-native-community/datetimepicker, @expo/vector-icons.

> **REGRA DE COMMITS:** Nunca execute `git commit`. Sempre use `git add <arquivo>` nos arquivos modificados e informe o dev para commitar manualmente.

> **PRÉ-REQUISITO:** Antes de começar, verificar que o PR do Gabriel está mergeado na `main`: `git log --oneline main | head -5` deve mostrar commits do Gabriel.

---

## Setup Inicial

- [ ] Confirmar que a `main` tem o trabalho do Gabriel:
```bash
git log --oneline main | head -5
```

- [ ] Criar a branch a partir da `main` atualizada:
```bash
git checkout main
git pull origin main
git checkout -b feature/marcelo-domains
```

- [ ] Ler o guide em `docs/claude/marcelo.md` e verificar o escopo antes de qualquer trabalho.

---

## Mapa de Arquivos

| Arquivo | Responsabilidade |
|---------|-----------------|
| `src/screens/alocacoes/AlocacaoListScreen.tsx` | Lista de alocações com status badges |
| `src/screens/alocacoes/AlocacaoFormScreen.tsx` | Wizard 5 passos: voo → avião → equipe → serviços → confirmação |
| `src/screens/alocacoes/AlocacaoDetailScreen.tsx` | Detalhes + ações (concluir/cancelar/deletar) |
| `src/screens/clientes/ClienteListScreen.tsx` | Lista de clientes |
| `src/screens/clientes/ClienteFormScreen.tsx` | Formulário CPF + nome com máscara |
| `src/screens/clientes/ClienteDetailScreen.tsx` | Detalhes do cliente + lista de dependentes |
| `src/screens/clientes/DependenteFormScreen.tsx` | Formulário de dependente com DateTimePicker |
| `src/navigation/AppNavigator.tsx` | Substituir placeholders de alocações e clientes por imports reais |

---

## Task 1: AlocacaoListScreen

**Files:**
- Create: `src/screens/alocacoes/AlocacaoListScreen.tsx`

> Referência: ler `docs/claude/marcelo.md` seção "Referência de Implementação" para o código original.

- [ ] Criar `src/screens/alocacoes/AlocacaoListScreen.tsx`:
```typescript
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import { useApp } from '../../context/AppContext';
import { Alocacao } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import Button from '../../components/Button';
import { colors, spacing } from '../../theme/colors';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

export default function AlocacaoListScreen({ navigation }: any) {
  const { refreshKey } = useApp();
  const [alocacoes, setAlocacoes] = useState<Alocacao[]>([]);

  useEffect(() => {
    setAlocacoes(alocacaoDAO.buscarTodas());
  }, [refreshKey]);

  const renderItem = ({ item }: { item: Alocacao }) => (
    <TouchableOpacity onPress={() => navigation.navigate('AlocacaoDetail', { id: item.id })}>
      <Card>
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.destino}>{item.cidade_destino}</Text>
            <Text style={styles.meta}>{formatarData(item.data_partida)} às {item.hora_partida}</Text>
            <Text style={styles.meta}>{item.cliente_nome} • {item.aviao_modelo}</Text>
          </View>
          <Badge label={statusLabel(item.status)} variant={statusVariant(item.status)} />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={alocacoes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="calendar-outline" title="Nenhuma alocação" message="Crie a primeira alocação." />}
      />
      <View style={styles.fab}>
        <Button title="Nova Alocação" onPress={() => navigation.navigate('AlocacaoForm')} icon="add" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  info: { flex: 1, marginRight: spacing.sm },
  destino: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  meta: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  fab: { position: 'absolute', bottom: spacing.lg, left: spacing.lg, right: spacing.lg },
});
```

- [ ] Stage:
```bash
git add src/screens/alocacoes/AlocacaoListScreen.tsx
```
Dev commita: `git commit -m "feat: add AlocacaoListScreen"`

---

## Task 2: AlocacaoFormScreen (Wizard 5 Passos)

**Files:**
- Create: `src/screens/alocacoes/AlocacaoFormScreen.tsx`

> Esta é a tela mais complexa do projeto. É um wizard de 5 passos com estado `passo: 1–5`.
> Referência: ler `docs/claude/marcelo.md` seção "Referência de Implementação" para o código original completo.

- [ ] Criar `src/screens/alocacoes/AlocacaoFormScreen.tsx` com a estrutura completa do wizard:

```typescript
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
import { formatarData, dataParaISO, horaParaString } from '../../utils/formatters';

export default function AlocacaoFormScreen({ navigation }: any) {
  const { triggerRefresh } = useApp();
  const [passo, setPasso] = useState(1);

  const [clienteCpf, setClienteCpf] = useState<string | null>(null);
  const [cidade, setCidade] = useState('');
  const [data, setData] = useState(new Date());
  const [hora, setHora] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const [aviaoId, setAviaoId] = useState<string | null>(null);
  const [atendenteMatricula, setAtendenteMatricula] = useState<string | null>(null);
  const [pilotoMatricula, setPilotoMatricula] = useState<string | null>(null);
  const [servicosSelecionados, setServicosSelecionados] = useState<string[]>([]);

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

  useEffect(() => {
    if (passo === 2) {
      setAvioesDisp(aviaoDAO.buscarDisponiveis(dataParaISO(data), horaParaString(hora)));
    }
  }, [passo, data, hora]);

  const toggleServico = (codigo: string) => {
    setServicosSelecionados((prev) =>
      prev.includes(codigo) ? prev.filter((c) => c !== codigo) : [...prev, codigo]
    );
  };

  const podeAvancar = (): boolean => {
    if (passo === 1) return !!(clienteCpf && cidade.trim());
    if (passo === 2) return !!aviaoId;
    if (passo === 3) return !!(atendenteMatricula && pilotoMatricula);
    return true;
  };

  const avancar = () => {
    if (!podeAvancar()) { Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.'); return; }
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
      Alert.alert('Sucesso', 'Alocação criada!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Stepper */}
      <View style={styles.stepper}>
        {[1, 2, 3, 4, 5].map((n) => (
          <View key={n} style={styles.stepWrap}>
            <View style={[styles.stepDot, passo >= n && styles.stepDotAtivo]}>
              {passo > n
                ? <Ionicons name="checkmark" size={14} color="#FFF" />
                : <Text style={[styles.stepNum, passo >= n && { color: '#FFF' }]}>{n}</Text>}
            </View>
            {n < 5 && <View style={[styles.stepLine, passo > n && styles.stepLineAtivo]} />}
          </View>
        ))}
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}>
        {/* PASSO 1 */}
        {passo === 1 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 1: Dados do voo</Text>
            <Text style={styles.label}>Cliente *</Text>
            {clientes.length === 0 ? (
              <Text style={styles.empty}>Nenhum cliente cadastrado.</Text>
            ) : (
              <View style={styles.chipsList}>
                {clientes.map((c) => (
                  <TouchableOpacity
                    key={c.cpf}
                    style={[styles.chip, clienteCpf === c.cpf && styles.chipAtivo]}
                    onPress={() => setClienteCpf(c.cpf)}
                  >
                    <Text style={[styles.chipText, clienteCpf === c.cpf && styles.chipTextAtivo]}>{c.nome}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <Input label="Cidade destino *" value={cidade} onChangeText={setCidade} placeholder="Ex: São Paulo" style={{ marginTop: spacing.md }} />
            <Text style={styles.label}>Data de partida *</Text>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDate(true)}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary} />
              <Text style={styles.dateText}>{formatarData(dataParaISO(data))}</Text>
            </TouchableOpacity>
            {showDate && (
              <DateTimePicker value={data} mode="date" display="default"
                onChange={(_, selected) => { setShowDate(false); if (selected) setData(selected); }} />
            )}
            <Text style={styles.label}>Hora de partida *</Text>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTime(true)}>
              <Ionicons name="time-outline" size={18} color={colors.primary} />
              <Text style={styles.dateText}>{horaParaString(hora)}</Text>
            </TouchableOpacity>
            {showTime && (
              <DateTimePicker value={hora} mode="time" display="default"
                onChange={(_, selected) => { setShowTime(false); if (selected) setHora(selected); }} />
            )}
          </Card>
        )}

        {/* PASSO 2 */}
        {passo === 2 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 2: Selecione a aeronave</Text>
            <Text style={styles.subtitle}>Aviões disponíveis em {formatarData(dataParaISO(data))} às {horaParaString(hora)}</Text>
            {avioesDisp.length === 0 ? (
              <EmptyState icon="airplane-outline" title="Sem aviões disponíveis" message="Escolha outra data/hora." />
            ) : (
              <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
                {avioesDisp.map((av) => (
                  <TouchableOpacity
                    key={av.identificacao}
                    style={[styles.optionCard, aviaoId === av.identificacao && styles.optionCardAtivo]}
                    onPress={() => setAviaoId(av.identificacao)}
                  >
                    <Ionicons name="airplane" size={28} color={aviaoId === av.identificacao ? '#FFF' : colors.primary} />
                    <View style={{ flex: 1, marginLeft: spacing.md }}>
                      <Text style={[styles.optTitle, aviaoId === av.identificacao && { color: '#FFF' }]}>
                        {av.identificacao} — {av.modelo}
                      </Text>
                      <Text style={[styles.optMeta, aviaoId === av.identificacao && { color: '#FFF' }]}>
                        Cap: {av.cap_minima}-{av.cap_maxima} passageiros
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Card>
        )}

        {/* PASSO 3 */}
        {passo === 3 && (
          <>
            <Card>
              <Text style={styles.passoTitle}>Passo 3: Equipe</Text>
              <Text style={styles.label}>Atendente *</Text>
              <View style={styles.chipsList}>
                {administrativos.map((a) => (
                  <TouchableOpacity key={a.matricula}
                    style={[styles.chip, atendenteMatricula === a.matricula && styles.chipAtivo]}
                    onPress={() => setAtendenteMatricula(a.matricula)}>
                    <Text style={[styles.chipText, atendenteMatricula === a.matricula && styles.chipTextAtivo]}>{a.nome}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
            <Card>
              <Text style={styles.label}>Piloto *</Text>
              <View style={styles.chipsList}>
                {pilotos.map((p) => (
                  <TouchableOpacity key={p.matricula}
                    style={[styles.chip, pilotoMatricula === p.matricula && styles.chipAtivo]}
                    onPress={() => setPilotoMatricula(p.matricula)}>
                    <Text style={[styles.chipText, pilotoMatricula === p.matricula && styles.chipTextAtivo]}>{p.nome}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          </>
        )}

        {/* PASSO 4 */}
        {passo === 4 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 4: Serviços extras</Text>
            <Text style={styles.subtitle}>Opcional</Text>
            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              {servicos.map((s) => {
                const ativo = servicosSelecionados.includes(s.codigo);
                return (
                  <TouchableOpacity key={s.codigo}
                    style={[styles.serviceItem, ativo && styles.serviceItemAtivo]}
                    onPress={() => toggleServico(s.codigo)}>
                    <Ionicons name={ativo ? 'checkbox' : 'square-outline'} size={22} color={ativo ? colors.primary : colors.textMuted} />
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

        {/* PASSO 5 */}
        {passo === 5 && (
          <Card>
            <Text style={styles.passoTitle}>Passo 5: Confirmação</Text>
            <Text style={styles.subtitle}>Revise antes de salvar</Text>
            {[
              { icon: 'person', label: 'Cliente', value: clienteSelecionado?.nome },
              { icon: 'location', label: 'Destino', value: cidade },
              { icon: 'calendar', label: 'Data', value: formatarData(dataParaISO(data)) },
              { icon: 'time', label: 'Hora', value: horaParaString(hora) },
              { icon: 'airplane', label: 'Avião', value: `${aviaoSelecionado?.identificacao} — ${aviaoSelecionado?.modelo}` },
              { icon: 'people', label: 'Piloto', value: pilotoSelecionado?.nome },
              { icon: 'briefcase', label: 'Atendente', value: atendenteSelecionado?.nome },
              {
                icon: 'star', label: 'Serviços',
                value: servicosSelecionados.length === 0 ? 'Nenhum'
                  : servicos.filter((s) => servicosSelecionados.includes(s.codigo)).map((s) => s.nome).join(', ')
              },
            ].map(({ icon, label, value }) => (
              <View key={label} style={styles.resumoRow}>
                <Ionicons name={icon as any} size={16} color={colors.primary} />
                <Text style={styles.resumoLabel}>{label}:</Text>
                <Text style={styles.resumoValue}>{value || '-'}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>

      <View style={styles.navBar}>
        <Button title={passo === 1 ? 'Cancelar' : 'Voltar'} variant="outline" onPress={voltar} style={{ flex: 1 }} />
        {passo < 5
          ? <Button title="Avançar" onPress={avancar} style={{ flex: 1 }} icon="arrow-forward" />
          : <Button title="Salvar alocação" onPress={salvar} loading={salvando} style={{ flex: 1 }} icon="checkmark" />}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  stepWrap: { flexDirection: 'row', alignItems: 'center' },
  stepDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.surfaceMuted, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: colors.border },
  stepDotAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepNum: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  stepLine: { width: 30, height: 2, backgroundColor: colors.border },
  stepLineAtivo: { backgroundColor: colors.primary },
  passoTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.xs },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginBottom: spacing.sm },
  label: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginTop: spacing.md, marginBottom: 8 },
  chipsList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surfaceMuted },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF', fontWeight: '600' },
  dateBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceMuted, marginBottom: spacing.sm },
  dateText: { fontSize: 15, color: colors.textPrimary, fontWeight: '500' },
  optionCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  optionCardAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  optTitle: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  optMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  serviceItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
  serviceItemAtivo: { backgroundColor: colors.infoLight },
  serviceName: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  serviceCode: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  resumoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginVertical: 6 },
  resumoLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  resumoValue: { fontSize: 13, color: colors.textPrimary, flex: 1 },
  navBar: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
```

- [ ] Stage:
```bash
git add src/screens/alocacoes/AlocacaoFormScreen.tsx
```
Dev commita: `git commit -m "feat: add AlocacaoFormScreen (5-step wizard)"`

---

## Task 3: AlocacaoDetailScreen

**Files:**
- Create: `src/screens/alocacoes/AlocacaoDetailScreen.tsx`

- [ ] Criar `src/screens/alocacoes/AlocacaoDetailScreen.tsx`:
```typescript
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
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

export default function AlocacaoDetailScreen({ navigation, route }: any) {
  const { triggerRefresh } = useApp();
  const { id } = route.params as { id: number };
  const [alocacao, setAlocacao] = useState<Alocacao | null>(null);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'cancelar' | 'concluir' | 'deletar' | null>(null);

  useFocusEffect(useCallback(() => {
    const al = alocacaoDAO.buscarPorId(id);
    setAlocacao(al);
    if (al) setServicos(alocacaoDAO.buscarServicosDeAlocacao(id));
    setLoading(false);
  }, [id]));

  const handleAction = (action: 'cancelar' | 'concluir' | 'deletar') => {
    setConfirmAction(action);
    setConfirmVisible(true);
  };

  const confirmar = () => {
    setConfirmVisible(false);
    if (confirmAction === 'cancelar') { alocacaoDAO.cancelarAlocacao(id); triggerRefresh(); navigation.goBack(); }
    if (confirmAction === 'concluir') { alocacaoDAO.concluirAlocacao(id); triggerRefresh(); navigation.goBack(); }
    if (confirmAction === 'deletar') { alocacaoDAO.deletarAlocacao(id); triggerRefresh(); navigation.goBack(); }
  };

  if (loading || !alocacao) return <LoadingSpinner />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.destino}>{alocacao.cidade_destino}</Text>
          <Badge label={statusLabel(alocacao.status)} variant={statusVariant(alocacao.status)} />
        </View>
        {[
          ['Cliente', alocacao.cliente_nome],
          ['Data', formatarData(alocacao.data_partida)],
          ['Hora', alocacao.hora_partida],
          ['Avião', `${alocacao.aviao_id} — ${alocacao.aviao_modelo}`],
          ['Piloto', alocacao.piloto_nome],
          ['Atendente', alocacao.atendente_nome],
        ].map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value || '-'}</Text>
          </View>
        ))}
        {servicos.length > 0 && (
          <>
            <Text style={styles.label}>Serviços extras</Text>
            {servicos.map((s) => <Text key={s.codigo} style={styles.servico}>• {s.nome}</Text>)}
          </>
        )}
      </Card>

      {alocacao.status === 'agendado' && (
        <View style={styles.actions}>
          <Button title="Concluir" onPress={() => handleAction('concluir')} style={{ flex: 1 }} icon="checkmark-circle" />
          <Button title="Cancelar" variant="outline" onPress={() => handleAction('cancelar')} style={{ flex: 1 }} />
        </View>
      )}
      <Button title="Excluir Alocação" variant="danger" onPress={() => handleAction('deletar')} style={{ marginTop: spacing.sm }} />

      <ConfirmDialog
        visible={confirmVisible}
        title={confirmAction === 'deletar' ? 'Excluir?' : confirmAction === 'cancelar' ? 'Cancelar voo?' : 'Concluir voo?'}
        message={confirmAction === 'deletar' ? 'Esta ação não pode ser desfeita.' : 'Confirmar?'}
        onConfirm={confirmar}
        onCancel={() => setConfirmVisible(false)}
        destructive={confirmAction === 'deletar' || confirmAction === 'cancelar'}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  destino: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { fontSize: 13, color: colors.textSecondary, fontWeight: '500', marginTop: spacing.sm },
  value: { fontSize: 13, color: colors.textPrimary },
  servico: { fontSize: 13, color: colors.textPrimary, marginTop: 4 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
```

- [ ] Stage:
```bash
git add src/screens/alocacoes/AlocacaoDetailScreen.tsx
```
Dev commita: `git commit -m "feat: add AlocacaoDetailScreen"`

---

## Task 4: Telas de Clientes

**Files:**
- Create: `src/screens/clientes/ClienteListScreen.tsx`
- Create: `src/screens/clientes/ClienteFormScreen.tsx`
- Create: `src/screens/clientes/ClienteDetailScreen.tsx`
- Create: `src/screens/clientes/DependenteFormScreen.tsx`

> Referência: ler `docs/claude/marcelo.md` seção "Referência de Implementação" para o código original de cada tela.

- [ ] Criar `src/screens/clientes/ClienteListScreen.tsx` seguindo o padrão da AlocacaoListScreen:
  - `useState<Cliente[]>([])` para a lista
  - `useEffect` com `refreshKey` do `useApp()`
  - `FlatList` com `Card` por item, navegação para `ClienteDetail`
  - Botão "Novo Cliente" que navega para `ClienteForm`
  - `EmptyState` quando lista vazia

- [ ] Criar `src/screens/clientes/ClienteFormScreen.tsx` com react-hook-form + máscara de CPF:
  ```typescript
  import MaskInput from 'react-native-mask-input';
  // Máscara de CPF:
  const CPF_MASK = [/\d/, /\d/, /\d/, '.', /\d/, /\d/, /\d/, '.', /\d/, /\d/, /\d/, '-', /\d/, /\d/];
  
  interface ClienteFormData { cpf: string; nome: string; }
  const { control, handleSubmit, formState: { errors } } = useForm<ClienteFormData>();
  ```
  - Validar CPF com `validarCpf` de `src/utils/cpfValidator.ts`
  - Se edição (`route.params?.cpf`), pré-popular o form e usar `atualizarCliente`
  - Se criação, usar `inserirCliente`
  - Chamar `triggerRefresh()` e `navigation.goBack()` após salvar

- [ ] Criar `src/screens/clientes/ClienteDetailScreen.tsx`:
  - Exibir dados do cliente
  - Listar dependentes com `dependenteDAO.buscarPorCliente(cpf)`
  - Botão "Adicionar Dependente" → navega para `DependenteForm`
  - Botão de editar → navega para `ClienteForm` com `route.params: { cpf }`
  - Botão de excluir com `ConfirmDialog`

- [ ] Criar `src/screens/clientes/DependenteFormScreen.tsx`:
  ```typescript
  interface DependenteFormData { nome: string; grau_parentesco?: string; data_nascimento?: string; }
  ```
  - DateTimePicker para `data_nascimento`
  - `route.params.clienteCpf` para saber a qual cliente pertence
  - `dependenteDAO.inserirDependente(...)` ao salvar
  - Chamar `triggerRefresh()` e `navigation.goBack()`

- [ ] Stage:
```bash
git add src/screens/clientes/
```
Dev commita: `git commit -m "feat: add clientes screens (List, Form, Detail, DependenteForm)"`

---

## Task 5: Atualizar AppNavigator e PR

**Files:**
- Modify: `src/navigation/AppNavigator.tsx`

- [ ] Abrir `src/navigation/AppNavigator.tsx` e substituir as linhas de placeholder de alocações e clientes pelos imports reais. Localizar o bloco de comentário `// Placeholders — Marcelo substituirá` e substituir por:

```typescript
// Alocações (Marcelo)
import AlocacaoListScreen from '../screens/alocacoes/AlocacaoListScreen';
import AlocacaoFormScreen from '../screens/alocacoes/AlocacaoFormScreen';
import AlocacaoDetailScreen from '../screens/alocacoes/AlocacaoDetailScreen';

// Clientes (Marcelo)
import ClienteListScreen from '../screens/clientes/ClienteListScreen';
import ClienteFormScreen from '../screens/clientes/ClienteFormScreen';
import ClienteDetailScreen from '../screens/clientes/ClienteDetailScreen';
import DependenteFormScreen from '../screens/clientes/DependenteFormScreen';
```

Remover as constantes de placeholder inline para esses domínios.

- [ ] Verificar que o app roda sem erros TypeScript:
```bash
npx tsc --noEmit
npm start
```

- [ ] Testar o fluxo completo:
  - Criar cliente → criar dependente → ver detalhes
  - Criar alocação (wizard 5 passos) → ver detalhes → concluir/cancelar

- [ ] Stage:
```bash
git add src/navigation/AppNavigator.tsx
```
Dev commita: `git commit -m "feat: wire alocacoes and clientes screens into navigator"`

- [ ] Push e abrir PR:
```bash
git push origin feature/marcelo-domains
```
Título do PR: `feat: alocações e clientes - List, Form, Detail, DependenteForm`
