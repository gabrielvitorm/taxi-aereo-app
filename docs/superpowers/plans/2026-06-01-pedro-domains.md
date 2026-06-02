# SkyTaxi-TS — Plano Pedro (Frota + Serviços + Relatórios)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar as telas dos domínios Frota (HangarList/Form, AviaoList/Form), Serviços (ServicoList) e Relatórios (RelatorioScreen com 5 consultas SQL fixas) no projeto `skytaxi-ts`, consumindo os DAOs e tipos já criados pelo Gabriel.

**Architecture:** Frota segue navegação aninhada: HangarList → AviaoList (por hangar) → AviaoForm. ServicoList é somente leitura. RelatorioScreen usa `useFocusEffect` (não refreshKey) e exibe 5 consultas SQL fixas (Q1–Q5) em cards expansíveis.

**Tech Stack:** React Native + TypeScript + expo-sqlite (DAOs já implementados), react-navigation, react-hook-form, @expo/vector-icons.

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
git checkout -b feature/pedro-domains
```

- [ ] Ler o guide em `docs/claude/pedro.md` e verificar o escopo antes de qualquer trabalho.

---

## Mapa de Arquivos

| Arquivo | Responsabilidade |
|---------|-----------------|
| `src/screens/frota/HangarListScreen.tsx` | Lista de hangares com ocupação |
| `src/screens/frota/HangarFormScreen.tsx` | Formulário de hangar |
| `src/screens/frota/AviaoListScreen.tsx` | Lista de aviões do hangar selecionado |
| `src/screens/frota/AviaoFormScreen.tsx` | Formulário de avião |
| `src/screens/servicos/ServicoListScreen.tsx` | Lista somente leitura de serviços extras |
| `src/screens/relatorios/RelatorioScreen.tsx` | 5 consultas SQL fixas em cards expansíveis |
| `src/navigation/AppNavigator.tsx` | Substituir placeholders de frota, serviços e relatórios |

---

## Task 1: HangarListScreen e HangarFormScreen

**Files:**
- Create: `src/screens/frota/HangarListScreen.tsx`
- Create: `src/screens/frota/HangarFormScreen.tsx`

> Referência: ler `docs/claude/pedro.md` seção "Referência de Implementação" para o código original.

- [ ] Criar `src/screens/frota/HangarListScreen.tsx`:
```typescript
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import { Hangar } from '../../types';
import Card from '../../components/Card';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';

export default function HangarListScreen({ navigation }: any) {
  const { refreshKey, triggerRefresh } = useApp();
  const [hangares, setHangares] = useState<Hangar[]>([]);
  const [deletarId, setDeletarId] = useState<number | null>(null);

  useEffect(() => {
    setHangares(hangarDAO.buscarComOcupacaoAtual());
  }, [refreshKey]);

  const confirmarDelete = () => {
    if (deletarId !== null) {
      try {
        hangarDAO.deletarHangar(deletarId);
        triggerRefresh();
      } catch {
        Alert.alert('Erro', 'Não foi possível excluir. Verifique se há aviões neste hangar.');
      }
    }
    setDeletarId(null);
  };

  const renderItem = ({ item }: { item: Hangar }) => {
    const pct = item.limite_ocupacao > 0 ? (item.ocupacao_atual! / item.limite_ocupacao) * 100 : 0;
    const cor = pct >= 100 ? colors.danger : pct >= 70 ? colors.warning : colors.success;
    return (
      <Card>
        <TouchableOpacity onPress={() => navigation.navigate('AviaoList', { hangarId: item.id, hangarLocalizacao: item.localizacao })}>
          <Text style={styles.localizacao}>{item.localizacao}</Text>
          <Text style={styles.ocupacao}>{item.ocupacao_atual}/{item.limite_ocupacao} aviões • {item.vagas_livres} vagas</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(100, pct)}%` as any, backgroundColor: cor }]} />
          </View>
        </TouchableOpacity>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => navigation.navigate('HangarForm', { id: item.id })}>
            <Ionicons name="pencil-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDeletarId(item.id!)}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={hangares}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="business-outline" title="Nenhum hangar" message="Adicione um hangar." />}
      />
      <View style={styles.fab}>
        <Button title="Novo Hangar" onPress={() => navigation.navigate('HangarForm', {})} icon="add" />
      </View>
      <ConfirmDialog
        visible={deletarId !== null}
        title="Excluir hangar?"
        message="Aviões deste hangar serão desassociados."
        onConfirm={confirmarDelete}
        onCancel={() => setDeletarId(null)}
        destructive
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  localizacao: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  ocupacao: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  progressTrack: { height: 6, backgroundColor: colors.surfaceMuted, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.md, marginTop: spacing.sm },
  fab: { position: 'absolute', bottom: spacing.lg, left: spacing.lg, right: spacing.lg },
});
```

- [ ] Criar `src/screens/frota/HangarFormScreen.tsx`:
```typescript
import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing } from '../../theme/colors';

interface HangarFormData { localizacao: string; limite_ocupacao: string; }

export default function HangarFormScreen({ navigation, route }: any) {
  const { triggerRefresh } = useApp();
  const { id } = route.params as { id?: number };
  const { control, handleSubmit, setValue, formState: { errors } } = useForm<HangarFormData>();

  useEffect(() => {
    if (id) {
      const h = hangarDAO.buscarPorId(id);
      if (h) { setValue('localizacao', h.localizacao); setValue('limite_ocupacao', String(h.limite_ocupacao)); }
    }
  }, [id]);

  const onSubmit = (data: HangarFormData) => {
    const limite = parseInt(data.limite_ocupacao);
    if (isNaN(limite) || limite < 1) { Alert.alert('Erro', 'Limite de ocupação inválido.'); return; }
    try {
      if (id) hangarDAO.atualizarHangar(id, { localizacao: data.localizacao, limite_ocupacao: limite });
      else hangarDAO.inserirHangar({ localizacao: data.localizacao, limite_ocupacao: limite });
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) { Alert.alert('Erro', e.message); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Controller control={control} name="localizacao" rules={{ required: 'Localização obrigatória' }}
          render={({ field: { onChange, value } }) => (
            <Input label="Localização *" value={value} onChangeText={onChange} placeholder="Ex: Setor A" error={errors.localizacao?.message} />
          )} />
        <Controller control={control} name="limite_ocupacao" rules={{ required: 'Limite obrigatório' }}
          render={({ field: { onChange, value } }) => (
            <Input label="Limite de ocupação *" value={value} onChangeText={onChange} keyboardType="numeric" placeholder="Ex: 5" error={errors.limite_ocupacao?.message} />
          )} />
        <Button title={id ? 'Salvar alterações' : 'Criar hangar'} onPress={handleSubmit(onSubmit)} style={{ marginTop: spacing.md }} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
});
```

- [ ] Stage:
```bash
git add src/screens/frota/HangarListScreen.tsx src/screens/frota/HangarFormScreen.tsx
```
Dev commita: `git commit -m "feat: add HangarListScreen and HangarFormScreen"`

---

## Task 2: AviaoListScreen e AviaoFormScreen

**Files:**
- Create: `src/screens/frota/AviaoListScreen.tsx`
- Create: `src/screens/frota/AviaoFormScreen.tsx`

> Referência: ler `docs/claude/pedro.md` seção "Referência de Implementação" para o código original.

- [ ] Criar `src/screens/frota/AviaoListScreen.tsx`:
```typescript
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as aviaoDAO from '../../database/dao/aviaoDAO';
import { useApp } from '../../context/AppContext';
import { Aviao } from '../../types';
import Card from '../../components/Card';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';

export default function AviaoListScreen({ navigation, route }: any) {
  const { refreshKey, triggerRefresh } = useApp();
  const { hangarId, hangarLocalizacao } = route.params as { hangarId: number; hangarLocalizacao: string };
  const [avioes, setAvioes] = useState<Aviao[]>([]);
  const [deletarId, setDeletarId] = useState<string | null>(null);

  useEffect(() => {
    setAvioes(aviaoDAO.buscarPorHangar(hangarId));
  }, [refreshKey, hangarId]);

  const confirmarDelete = () => {
    if (deletarId) {
      try { aviaoDAO.deletarAviao(deletarId); triggerRefresh(); }
      catch { Alert.alert('Erro', 'Não foi possível excluir. Verifique se o avião está em alocações.'); }
    }
    setDeletarId(null);
  };

  const renderItem = ({ item }: { item: Aviao }) => (
    <Card>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.id}>{item.identificacao}</Text>
          <Text style={styles.modelo}>{item.modelo}</Text>
          <Text style={styles.cap}>Cap: {item.cap_minima}–{item.cap_maxima} passageiros</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => navigation.navigate('AviaoForm', { identificacao: item.identificacao, hangarId })}>
            <Ionicons name="pencil-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDeletarId(item.identificacao)}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={avioes}
        keyExtractor={(item) => item.identificacao}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }}
        ListHeaderComponent={<Text style={styles.header}>{hangarLocalizacao}</Text>}
        ListEmptyComponent={<EmptyState icon="airplane-outline" title="Nenhum avião" message="Adicione aviões a este hangar." />}
      />
      <View style={styles.fab}>
        <Button title="Novo Avião" onPress={() => navigation.navigate('AviaoForm', { hangarId })} icon="add" />
      </View>
      <ConfirmDialog
        visible={deletarId !== null}
        title="Excluir avião?"
        message="Esta ação não pode ser desfeita."
        onConfirm={confirmarDelete}
        onCancel={() => setDeletarId(null)}
        destructive
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  header: { fontSize: 13, color: colors.textSecondary, marginBottom: spacing.sm, fontWeight: '500' },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  info: { flex: 1 },
  id: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  modelo: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  cap: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  actions: { flexDirection: 'row', gap: spacing.md },
  fab: { position: 'absolute', bottom: spacing.lg, left: spacing.lg, right: spacing.lg },
});
```

- [ ] Criar `src/screens/frota/AviaoFormScreen.tsx`:
```typescript
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import * as aviaoDAO from '../../database/dao/aviaoDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { colors, spacing } from '../../theme/colors';

interface AviaoFormData {
  identificacao: string;
  modelo: string;
  cap_minima: string;
  cap_maxima: string;
}

export default function AviaoFormScreen({ navigation, route }: any) {
  const { triggerRefresh } = useApp();
  const { identificacao, hangarId } = route.params as { identificacao?: string; hangarId: number };
  const { control, handleSubmit, setValue, formState: { errors } } = useForm<AviaoFormData>();

  useEffect(() => {
    if (identificacao) {
      const av = aviaoDAO.buscarPorIdentificacao(identificacao);
      if (av) {
        setValue('identificacao', av.identificacao);
        setValue('modelo', av.modelo);
        setValue('cap_minima', String(av.cap_minima || ''));
        setValue('cap_maxima', String(av.cap_maxima || ''));
      }
    }
  }, [identificacao]);

  const onSubmit = (data: AviaoFormData) => {
    try {
      const params = {
        identificacao: data.identificacao.trim().toUpperCase(),
        modelo: data.modelo.trim(),
        cap_minima: parseInt(data.cap_minima) || undefined,
        cap_maxima: parseInt(data.cap_maxima) || undefined,
        hangar_id: hangarId,
      };
      if (identificacao) aviaoDAO.atualizarAviao(params);
      else aviaoDAO.inserirAviao(params);
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) { Alert.alert('Erro', e.message); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Card>
        <Controller control={control} name="identificacao" rules={{ required: 'Identificação obrigatória' }}
          render={({ field: { onChange, value } }) => (
            <Input label="Identificação *" value={value} onChangeText={onChange}
              placeholder="Ex: PP-ABC" editable={!identificacao} error={errors.identificacao?.message} />
          )} />
        <Controller control={control} name="modelo" rules={{ required: 'Modelo obrigatório' }}
          render={({ field: { onChange, value } }) => (
            <Input label="Modelo *" value={value} onChangeText={onChange} placeholder="Ex: Cessna 172" error={errors.modelo?.message} />
          )} />
        <Controller control={control} name="cap_minima"
          render={({ field: { onChange, value } }) => (
            <Input label="Capacidade mínima" value={value} onChangeText={onChange} keyboardType="numeric" placeholder="Ex: 2" />
          )} />
        <Controller control={control} name="cap_maxima"
          render={({ field: { onChange, value } }) => (
            <Input label="Capacidade máxima" value={value} onChangeText={onChange} keyboardType="numeric" placeholder="Ex: 6" />
          )} />
        <Button title={identificacao ? 'Salvar alterações' : 'Cadastrar avião'} onPress={handleSubmit(onSubmit)} style={{ marginTop: spacing.md }} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: colors.surfaceAlt } });
```

- [ ] Stage:
```bash
git add src/screens/frota/AviaoListScreen.tsx src/screens/frota/AviaoFormScreen.tsx
```
Dev commita: `git commit -m "feat: add AviaoListScreen and AviaoFormScreen"`

---

## Task 3: ServicoListScreen

**Files:**
- Create: `src/screens/servicos/ServicoListScreen.tsx`

- [ ] Criar `src/screens/servicos/ServicoListScreen.tsx` (somente leitura, sem CRUD):
```typescript
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as servicoDAO from '../../database/dao/servicoDAO';
import { useApp } from '../../context/AppContext';
import { Servico } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { colors, spacing } from '../../theme/colors';

export default function ServicoListScreen({ navigation }: any) {
  const { refreshKey } = useApp();
  const [servicos, setServicos] = useState<Servico[]>([]);

  useEffect(() => {
    setServicos(servicoDAO.buscarTodos());
  }, [refreshKey]);

  const renderItem = ({ item }: { item: Servico }) => (
    <Card>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Ionicons name="star" size={22} color={colors.primary} />
        </View>
        <View style={styles.info}>
          <Text style={styles.nome}>{item.nome}</Text>
          <Text style={styles.codigo}>{item.codigo}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={servicos}
        keyExtractor={(item) => item.codigo}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.lg }}
        ListEmptyComponent={<EmptyState icon="star-outline" title="Nenhum serviço" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.infoLight, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  info: { flex: 1 },
  nome: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  codigo: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
```

- [ ] Stage:
```bash
git add src/screens/servicos/ServicoListScreen.tsx
```
Dev commita: `git commit -m "feat: add ServicoListScreen"`

---

## Task 4: RelatorioScreen (5 Consultas SQL Fixas)

**Files:**
- Create: `src/screens/relatorios/RelatorioScreen.tsx`

> RelatorioScreen usa `useFocusEffect` (não refreshKey). Exibe 5 consultas fixas (Q1–Q5) em cards expansíveis com SQL visível e resultados.
> Referência: ler `docs/claude/pedro.md` seção "Referência de Implementação" para o código original.

- [ ] Criar `src/screens/relatorios/RelatorioScreen.tsx`:
```typescript
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as clienteDAO from '../../database/dao/clienteDAO';
import * as pilotoDAO from '../../database/dao/pilotoDAO';
import * as servicoDAO from '../../database/dao/servicoDAO';
import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { Cliente, Hangar, Servico } from '../../types';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarCpf } from '../../utils/cpfValidator';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

interface AbertosState { q1: boolean; q2: boolean; q3: boolean; q4: boolean; q5: boolean; }

export default function RelatorioScreen() {
  const [loading, setLoading] = useState(true);
  const [aberto, setAberto] = useState<AbertosState>({ q1: true, q2: false, q3: false, q4: false, q5: false });
  const [q1, setQ1] = useState<Cliente[]>([]);
  const [q2, setQ2] = useState<any[]>([]);
  const [q3, setQ3] = useState<Servico[]>([]);
  const [q4, setQ4] = useState<any[]>([]);
  const [q5, setQ5] = useState<Hangar[]>([]);

  const carregar = useCallback(() => {
    try {
      setQ1(clienteDAO.buscarTodosComContagem());
      setQ2(pilotoDAO.buscarTodosComCoordenador());
      setQ3(servicoDAO.buscarMaisSolicitados());
      setQ4(alocacaoDAO.consultaPilotoAtendentePorAlocacao());
      setQ5(hangarDAO.buscarComOcupacaoAtual());
    } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  const toggle = (k: keyof AbertosState) => setAberto({ ...aberto, [k]: !aberto[k] });

  if (loading) return <LoadingSpinner message="Executando consultas..." />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
      <View style={styles.banner}>
        <Ionicons name="stats-chart" size={28} color={colors.primary} />
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={styles.bannerTitle}>Consultas Gerenciais</Text>
          <Text style={styles.bannerSubtitle}>5 consultas SQL obrigatórias do sistema</Text>
        </View>
      </View>

      {/* Q1 */}
      <ConsultaCard numero={1} titulo="Dados pessoais dos clientes"
        descricao="Lista de clientes com nome, CPF e quantidade de dependentes"
        sql={`SELECT c.cpf, c.nome, COUNT(d.id) AS qtd_dependentes\nFROM cliente c\nLEFT JOIN dependente d ON c.cpf = d.cliente_cpf\nGROUP BY c.cpf;`}
        aberto={aberto.q1} onToggle={() => toggle('q1')} total={q1.length}>
        {q1.map((c) => (
          <View key={c.cpf} style={styles.rowItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{c.nome}</Text>
              <Text style={styles.itemMeta}>{formatarCpf(c.cpf)}</Text>
            </View>
            <Badge label={`${c.qtd_dependentes ?? 0} dep.`} variant="info" />
          </View>
        ))}
      </ConsultaCard>

      {/* Q2 */}
      <ConsultaCard numero={2} titulo="Pilotos e seus coordenadores"
        descricao="Cada piloto e o coordenador a quem se reporta"
        sql={`SELECT f.nome AS piloto, COALESCE(fc.nome, 'Sem coordenador') AS coordenador,\n       p.horas_voo, p.formacao\nFROM piloto p\nJOIN funcionario f ON p.matricula = f.matricula\nLEFT JOIN piloto coord ON p.coordenador_matricula = coord.matricula\nLEFT JOIN funcionario fc ON coord.matricula = fc.matricula;`}
        aberto={aberto.q2} onToggle={() => toggle('q2')} total={q2.length}>
        {q2.map((p) => (
          <View key={p.matricula} style={styles.rowItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{p.piloto}</Text>
              <Text style={styles.itemMeta}>Coordenador: {p.coordenador} • {p.horas_voo || 0}h</Text>
            </View>
          </View>
        ))}
      </ConsultaCard>

      {/* Q3 */}
      <ConsultaCard numero={3} titulo="Serviços mais solicitados"
        descricao="Ranking dos serviços por número de uso (desc)"
        sql={`SELECT s.codigo, s.nome, COUNT(als.alocacao_id) AS total_usos\nFROM servico s\nLEFT JOIN alocacao_servico als ON s.codigo = als.servico_codigo\nGROUP BY s.codigo\nORDER BY total_usos DESC;`}
        aberto={aberto.q3} onToggle={() => toggle('q3')} total={q3.length}>
        {q3.map((s, idx) => (
          <View key={s.codigo} style={styles.rowItem}>
            <View style={styles.rank}><Text style={styles.rankText}>{idx + 1}</Text></View>
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Text style={styles.itemTitle}>{s.nome}</Text>
              <Text style={styles.itemMeta}>{s.codigo}</Text>
            </View>
            <Badge label={`${s.total_usos ?? 0}`} variant="success" />
          </View>
        ))}
      </ConsultaCard>

      {/* Q4 */}
      <ConsultaCard numero={4} titulo="Piloto e atendente por alocação"
        descricao="Para cada alocação, quem foi o piloto e o atendente"
        sql={`SELECT al.id, al.cidade_destino, al.data_partida,\n       c.nome AS cliente, fp.nome AS piloto,\n       fa.nome AS atendente, av.modelo AS aviao\nFROM alocacao al\nJOIN cliente c ON al.cliente_cpf = c.cpf\nJOIN funcionario fp ON al.piloto_matricula = fp.matricula\nJOIN funcionario fa ON al.atendente_matricula = fa.matricula\nJOIN aviao av ON al.aviao_id = av.identificacao;`}
        aberto={aberto.q4} onToggle={() => toggle('q4')} total={q4.length}>
        {q4.map((a) => (
          <View key={a.id} style={styles.alocItem}>
            <View style={styles.alocHeader}>
              <Text style={styles.itemTitle}>{a.cidade_destino}</Text>
              <Badge label={statusLabel(a.status)} variant={statusVariant(a.status)} />
            </View>
            <Text style={styles.itemMeta}>{formatarData(a.data_partida)} às {a.hora_partida} • {a.aviao}</Text>
            <Text style={styles.itemMeta}>Cliente: {a.cliente}</Text>
            <Text style={styles.itemMeta}>Piloto: {a.piloto} • Atendente: {a.atendente}</Text>
          </View>
        ))}
      </ConsultaCard>

      {/* Q5 */}
      <ConsultaCard numero={5} titulo="Aviões por hangar (ocupação)"
        descricao="Hangares com ocupação atual e vagas livres"
        sql={`SELECT h.id, h.localizacao, h.limite_ocupacao,\n       COUNT(av.identificacao) AS ocupacao_atual,\n       (h.limite_ocupacao - COUNT(av.identificacao)) AS vagas_livres\nFROM hangar h\nLEFT JOIN aviao av ON h.id = av.hangar_id\nGROUP BY h.id;`}
        aberto={aberto.q5} onToggle={() => toggle('q5')} total={q5.length}>
        {q5.map((h) => {
          const pct = h.limite_ocupacao > 0 ? Math.min(100, ((h.ocupacao_atual ?? 0) / h.limite_ocupacao) * 100) : 0;
          const cor = pct >= 100 ? colors.danger : pct >= 70 ? colors.warning : colors.success;
          return (
            <View key={h.id} style={styles.hangarItem}>
              <Text style={styles.itemTitle}>{h.localizacao}</Text>
              <Text style={styles.itemMeta}>{h.ocupacao_atual}/{h.limite_ocupacao} aviões • {h.vagas_livres} vagas</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: cor }]} />
              </View>
            </View>
          );
        })}
      </ConsultaCard>
    </ScrollView>
  );
}

interface ConsultaCardProps {
  numero: number; titulo: string; descricao: string; sql: string;
  total: number; aberto: boolean; onToggle: () => void; children: React.ReactNode;
}

function ConsultaCard({ numero, titulo, descricao, sql, total, aberto, onToggle, children }: ConsultaCardProps) {
  return (
    <Card>
      <TouchableOpacity onPress={onToggle} style={styles.consultaHeader}>
        <View style={styles.queryNumber}><Text style={styles.queryNumberText}>Q{numero}</Text></View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={styles.consultaTitle}>{titulo}</Text>
          <Text style={styles.consultaDesc}>{descricao}</Text>
        </View>
        <View style={styles.totalBadge}><Text style={styles.totalText}>{total}</Text></View>
        <Ionicons name={aberto ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textSecondary} />
      </TouchableOpacity>
      {aberto && (
        <View style={styles.consultaBody}>
          <View style={styles.sqlBox}>
            <Text style={styles.sqlLabel}>SQL</Text>
            <Text style={styles.sqlText}>{sql}</Text>
          </View>
          <Text style={styles.resultsLabel}>Resultado ({total} registros)</Text>
          {children}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.infoLight, padding: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.md },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  bannerSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  consultaHeader: { flexDirection: 'row', alignItems: 'center' },
  queryNumber: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  queryNumberText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  consultaTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  consultaDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  totalBadge: { backgroundColor: colors.surfaceMuted, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full, marginRight: spacing.sm },
  totalText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  consultaBody: { marginTop: spacing.md },
  sqlBox: { backgroundColor: '#1E293B', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  sqlLabel: { fontSize: 10, fontWeight: '600', color: '#94A3B8', letterSpacing: 1, marginBottom: 6 },
  sqlText: { fontFamily: 'monospace', color: '#E2E8F0', fontSize: 11, lineHeight: 16 },
  resultsLabel: { fontSize: 11, fontWeight: '600', color: colors.textSecondary, letterSpacing: 0.8, marginBottom: spacing.sm },
  rowItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemTitle: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  itemMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  rank: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  rankText: { fontWeight: '700', color: colors.background, fontSize: 13 },
  alocItem: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  alocHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hangarItem: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  progressTrack: { height: 6, backgroundColor: colors.surfaceMuted, borderRadius: radius.full, marginTop: 6, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.full },
});
```

- [ ] Stage:
```bash
git add src/screens/relatorios/RelatorioScreen.tsx
```
Dev commita: `git commit -m "feat: add RelatorioScreen with 5 fixed SQL queries (Q1-Q5)"`

---

## Task 5: Atualizar AppNavigator e PR

**Files:**
- Modify: `src/navigation/AppNavigator.tsx`

- [ ] Abrir `src/navigation/AppNavigator.tsx` e substituir as linhas de placeholder de frota, serviços e relatórios pelos imports reais. Localizar o bloco de comentário `// Placeholders — Pedro substituirá` e substituir por:

```typescript
// Frota (Pedro)
import HangarListScreen from '../screens/frota/HangarListScreen';
import HangarFormScreen from '../screens/frota/HangarFormScreen';
import AviaoListScreen from '../screens/frota/AviaoListScreen';
import AviaoFormScreen from '../screens/frota/AviaoFormScreen';

// Serviços e Relatórios (Pedro)
import ServicoListScreen from '../screens/servicos/ServicoListScreen';
import RelatorioScreen from '../screens/relatorios/RelatorioScreen';
```

Remover as constantes de placeholder inline para esses domínios.

- [ ] Verificar que o app roda sem erros TypeScript:
```bash
npx tsc --noEmit
npm start
```

- [ ] Testar o fluxo completo:
  - Criar hangar → navegar para lista de aviões → criar avião
  - Verificar ServicoList (somente leitura)
  - Verificar RelatorioScreen: expandir/recolher cada consulta Q1–Q5

- [ ] Stage:
```bash
git add src/navigation/AppNavigator.tsx
```
Dev commita: `git commit -m "feat: wire frota, servicos and relatorios screens into navigator"`

- [ ] Push e abrir PR:
```bash
git push origin feature/pedro-domains
```
Título do PR: `feat: frota, serviços e relatórios - HangarList/Form, AviaoList/Form, ServicoList, RelatorioScreen`
