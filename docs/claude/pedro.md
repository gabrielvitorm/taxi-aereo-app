# Guide Claude — Pedro (Frota, Serviços e Relatórios)

## Escopo Restrito
Pedro trabalha SOMENTE nos seguintes arquivos:
- `src/screens/frota/HangarListScreen.tsx` (criar)
- `src/screens/frota/HangarFormScreen.tsx` (criar)
- `src/screens/frota/AviaoListScreen.tsx` (criar)
- `src/screens/frota/AviaoFormScreen.tsx` (criar)
- `src/screens/servicos/ServicoListScreen.tsx` (criar)
- `src/screens/relatorios/RelatorioScreen.tsx` (criar)
- `src/navigation/AppNavigator.tsx` (apenas substituir os imports/placeholders dos domínios frota, servicos e relatorios)

**NUNCA editar:** qualquer outro arquivo do projeto.

## Branch
`feature/pedro-domains` — criada a partir da `main` APÓS o PR do Gabriel estar mergeado.

## Pré-requisito
Antes de começar:
```bash
git log --oneline main | head -5
```
Deve mostrar commits do Gabriel. Se não mostrar, esperar o PR ser mergeado.

## DAOs Disponíveis (leitura, nunca editar)
- `src/database/dao/hangarDAO.ts` — inserirHangar, atualizarHangar, deletarHangar, buscarTodos, buscarComOcupacaoAtual
- `src/database/dao/aviaoDAO.ts` — inserirAviao, atualizarAviao, deletarAviao, buscarTodos, buscarPorHangar
- `src/database/dao/servicoDAO.ts` — buscarTodos, buscarMaisSolicitados
- `src/database/dao/clienteDAO.ts` — buscarTodosComContagem (Q1 do relatório)
- `src/database/dao/pilotoDAO.ts` — buscarTodosComCoordenador (Q2 do relatório)
- `src/database/dao/alocacaoDAO.ts` — consultaPilotoAtendentePorAlocacao (Q4 do relatório)
- `src/database/dao/hangarDAO.ts` — buscarComOcupacaoAtual (Q5 do relatório)

## Adaptações necessárias (JS → TS)
- `confirmDialog()` imperativo → estado + `<ConfirmDialog visible={...}>` componente
- Badge `variant="admin"` → `variant="administrativo"`
- Sem `fullWidth` no Button
- Props de navegação: `({ navigation, route }: any)`
- Após mutação: chamar `triggerRefresh()` do `useApp()`

## Notas especiais
- **RelatorioScreen:** usa `useFocusEffect` (não `refreshKey`). Ver padrão de exceção no CLAUDE.md.
- **Frota:** `HangarListScreen` navega para `AviaoList` passando `hangar_id` via `route.params`. `AviaoListScreen` recebe `hangarId` opcional como filtro inicial.

## Regra de commits
SEM "Co-Authored-By". Exemplo: `git commit -m "feat: adicionar telas de frota"`

## Referência de Implementação — Código Original JS

### HangarListScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';

export default function HangarListScreen({ navigation }) {
  const { refreshKey } = useApp();
  const [hangares, setHangares] = useState([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(() => {
    try {
      setHangares(hangarDAO.buscarComOcupacaoAtual());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.linkBtn}
          onPress={() => navigation.navigate('AviaoList')}
        >
          <Ionicons name="airplane-outline" size={16} color={colors.primary} />
          <Text style={styles.linkText}>Ver todos os aviões</Text>
        </TouchableOpacity>
      </View>

      {hangares.length === 0 ? (
        <EmptyState
          icon="business-outline"
          title="Nenhum hangar cadastrado"
          message="Toque no botão + para criar o primeiro hangar."
        />
      ) : (
        <FlatList
          data={hangares}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const percent = item.limite_ocupacao > 0
              ? Math.min(100, (item.ocupacao_atual / item.limite_ocupacao) * 100)
              : 0;
            const cor = percent >= 100 ? colors.danger : percent >= 70 ? colors.warning : colors.success;
            return (
              <Card onPress={() => navigation.navigate('HangarForm', { id: item.id })}>
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.localizacao}>{item.localizacao}</Text>
                    <Text style={styles.ocupacao}>
                      {item.ocupacao_atual} / {item.limite_ocupacao} aviões
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: cor }]} />
                </View>

                <TouchableOpacity
                  style={styles.viewAvioes}
                  onPress={() => navigation.navigate('AviaoList', { hangarId: item.id })}
                >
                  <Text style={styles.viewAvioesText}>Ver aviões deste hangar</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.primary} />
                </TouchableOpacity>
              </Card>
            );
          }}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('HangarForm', {})}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  headerActions: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  list: { padding: spacing.md, paddingBottom: 100 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  localizacao: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  ocupacao: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  progressTrack: {
    height: 8,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radius.full },
  viewAvioes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: spacing.sm,
  },
  viewAvioesText: { fontSize: 12, color: colors.primary, fontWeight: '500' },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
    shadowColor: '#000', shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 }, shadowRadius: 4,
  },
});
```

### HangarFormScreen.js
```javascript
import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text } from 'react-native';

import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';

import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing } from '../../theme/colors';

export default function HangarFormScreen({ route, navigation }) {
  const editando = route.params?.id;
  const { triggerRefresh } = useApp();

  const [localizacao, setLocalizacao] = useState('');
  const [limite, setLimite] = useState('');
  const [ocupacaoAtual, setOcupacaoAtual] = useState(0);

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
        hangarDAO.atualizarHangar({ id: editando, localizacao, limite_ocupacao: lim });
      } else {
        hangarDAO.inserirHangar({ localizacao, limite_ocupacao: lim });
      }
      triggerRefresh();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', e.message || 'Falha ao salvar.');
    }
  };

  const excluir = () => {
    if (!editando) return;
    if (ocupacaoAtual > 0) {
      Alert.alert('Não é possível excluir', `Este hangar tem ${ocupacaoAtual} aviões. Remova-os primeiro.`);
      return;
    }
    confirmDialog({
      title: 'Excluir hangar',
      message: 'Confirma a exclusão deste hangar?',
      destructive: true,
      onConfirm: () => {
        hangarDAO.deletarHangar(editando);
        triggerRefresh();
        navigation.goBack();
      },
    });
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
          <Button title={editando ? 'Atualizar' : 'Cadastrar'} onPress={salvar} fullWidth />
          {editando ? (
            <Button title="Excluir" variant="danger" onPress={excluir} fullWidth />
          ) : null}
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  title: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.md },
  info: { fontSize: 12, color: colors.textSecondary, marginTop: -spacing.sm, marginBottom: spacing.md },
});
```

### AviaoListScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as aviaoDAO from '../../database/dao/aviaoDAO';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';

export default function AviaoListScreen({ route, navigation }) {
  const { refreshKey } = useApp();
  const hangarIdFiltro = route.params?.hangarId;
  const [avioes, setAvioes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroHangar, setFiltroHangar] = useState(hangarIdFiltro || null);
  const [hangares, setHangares] = useState([]);

  const carregar = useCallback(() => {
    try {
      let lista;
      if (filtroHangar) {
        lista = aviaoDAO.buscarPorHangar(filtroHangar);
      } else {
        lista = aviaoDAO.buscarTodos();
      }
      setAvioes(lista);
      setHangares(hangarDAO.buscarTodos());
    } finally {
      setLoading(false);
    }
  }, [filtroHangar]);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.filtros}>
        <TouchableOpacity
          style={[styles.chip, !filtroHangar && styles.chipAtivo]}
          onPress={() => setFiltroHangar(null)}
        >
          <Text style={[styles.chipText, !filtroHangar && styles.chipTextAtivo]}>Todos</Text>
        </TouchableOpacity>
        {hangares.map((h) => (
          <TouchableOpacity
            key={h.id}
            style={[styles.chip, filtroHangar === h.id && styles.chipAtivo]}
            onPress={() => setFiltroHangar(h.id)}
          >
            <Text style={[styles.chipText, filtroHangar === h.id && styles.chipTextAtivo]}>
              {h.localizacao.substring(0, 25)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {avioes.length === 0 ? (
        <EmptyState
          icon="airplane-outline"
          title="Nenhum avião cadastrado"
          message="Cadastre um hangar primeiro, depois adicione aviões."
        />
      ) : (
        <FlatList
          data={avioes}
          keyExtractor={(item) => item.identificacao}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card onPress={() => navigation.navigate('AviaoForm', { identificacao: item.identificacao })}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.identificacao}>{item.identificacao}</Text>
                  <Text style={styles.modelo}>{item.modelo}</Text>
                </View>
                <Ionicons name="airplane" size={32} color={colors.primary} />
              </View>
              <View style={styles.metaRow}>
                <Badge label={`👥 ${item.cap_minima}-${item.cap_maxima} pax`} variant="info" />
                {item.hangar_localizacao ? (
                  <Badge label={`🏢 ${item.hangar_localizacao.substring(0, 25)}`} variant="neutral" />
                ) : null}
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AviaoForm', {})}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  filtros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
  },
  chipAtivo: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '500' },
  chipTextAtivo: { color: '#FFF' },
  list: { padding: spacing.md, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center' },
  identificacao: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  modelo: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
  },
});
```

### AviaoFormScreen.js
```javascript
import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';

import * as aviaoDAO from '../../database/dao/aviaoDAO';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';

import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing, radius } from '../../theme/colors';

export default function AviaoFormScreen({ route, navigation }) {
  const editando = route.params?.identificacao;
  const { triggerRefresh } = useApp();

  const [identificacao, setIdentificacao] = useState('');
  const [modelo, setModelo] = useState('');
  const [capMin, setCapMin] = useState('');
  const [capMax, setCapMax] = useState('');
  const [hangarId, setHangarId] = useState(null);
  const [hangares, setHangares] = useState([]);

  useEffect(() => {
    setHangares(hangarDAO.buscarComOcupacaoAtual());

    if (editando) {
      const a = aviaoDAO.buscarPorIdentificacao(editando);
      if (a) {
        setIdentificacao(a.identificacao);
        setModelo(a.modelo);
        setCapMin(String(a.cap_minima || ''));
        setCapMax(String(a.cap_maxima || ''));
        setHangarId(a.hangar_id);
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
    if (h && !editando && h.ocupacao_atual >= h.limite_ocupacao) {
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
    } catch (e) {
      Alert.alert('Erro', e.message || 'Falha ao salvar.');
    }
  };

  const excluir = () => {
    if (!editando) return;
    confirmDialog({
      title: 'Excluir avião',
      message: 'Confirma a exclusão deste avião?',
      destructive: true,
      onConfirm: () => {
        try {
          aviaoDAO.deletarAviao(editando);
          triggerRefresh();
          navigation.goBack();
        } catch (e) {
          Alert.alert('Erro', 'Existe uma alocação para este avião.');
        }
      },
    });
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
            const lotado = h.ocupacao_atual >= h.limite_ocupacao && hangarId !== h.id;
            return (
              <TouchableOpacity
                key={h.id}
                style={[
                  styles.hangarItem,
                  hangarId === h.id && styles.hangarItemAtivo,
                  lotado && styles.hangarItemDisabled,
                ]}
                onPress={() => !lotado && setHangarId(h.id)}
                disabled={lotado}
              >
                <Text style={[styles.hangarText, hangarId === h.id && styles.hangarTextAtivo]}>
                  {h.localizacao}
                </Text>
                <Text style={[styles.hangarMeta, hangarId === h.id && { color: '#FFF' }]}>
                  {h.ocupacao_atual}/{h.limite_ocupacao} {lotado ? '(lotado)' : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
          <Button title={editando ? 'Atualizar' : 'Cadastrar'} onPress={salvar} fullWidth />
          {editando ? (
            <Button title="Excluir" variant="danger" onPress={excluir} fullWidth />
          ) : null}
        </View>
      </Card>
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
```

### ServicoListScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Modal,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as servicoDAO from '../../database/dao/servicoDAO';
import { useApp } from '../../context/AppContext';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Input from '../../components/Input';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { confirmDialog } from '../../components/ConfirmDialog';
import { colors, spacing, radius } from '../../theme/colors';

export default function ServicoListScreen({ navigation }) {
  const { refreshKey, triggerRefresh } = useApp();
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(null);
  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');

  const carregar = useCallback(() => {
    try {
      setServicos(servicoDAO.buscarMaisSolicitados());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const abrirNovo = () => {
    setEditando(null);
    setCodigo('');
    setNome('');
    setModalVisible(true);
  };

  const abrirEdicao = (s) => {
    setEditando(s);
    setCodigo(s.codigo);
    setNome(s.nome);
    setModalVisible(true);
  };

  const salvar = () => {
    if (!codigo.trim() || !nome.trim()) {
      Alert.alert('Atenção', 'Código e nome são obrigatórios.');
      return;
    }
    try {
      if (editando) {
        servicoDAO.atualizarServico({ codigo: editando.codigo, nome: nome.trim() });
      } else {
        if (servicoDAO.buscarPorCodigo(codigo.trim())) {
          Alert.alert('Atenção', 'Já existe um serviço com este código.');
          return;
        }
        servicoDAO.inserirServico({ codigo: codigo.trim(), nome: nome.trim() });
      }
      setModalVisible(false);
      carregar();
      triggerRefresh();
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  };

  const excluir = (s) => {
    confirmDialog({
      title: 'Excluir serviço',
      message: `Excluir "${s.nome}"?`,
      destructive: true,
      onConfirm: () => {
        try {
          servicoDAO.deletarServico(s.codigo);
          carregar();
          triggerRefresh();
        } catch (e) {
          Alert.alert('Erro', 'Pode haver alocações vinculadas a este serviço.');
        }
      },
    });
  };

  // Rota para relatórios
  const irParaRelatorios = () => navigation.navigate('Relatorio');

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.linkBtn} onPress={irParaRelatorios}>
          <Ionicons name="stats-chart-outline" size={16} color={colors.primary} />
          <Text style={styles.linkText}>Ver relatórios e consultas</Text>
        </TouchableOpacity>
      </View>

      {servicos.length === 0 ? (
        <EmptyState
          icon="cube-outline"
          title="Nenhum serviço cadastrado"
          message="Toque no + para cadastrar um serviço extra."
        />
      ) : (
        <FlatList
          data={servicos}
          keyExtractor={(item) => item.codigo}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <Text style={styles.codigo}>Código: {item.codigo}</Text>
                </View>
                <Badge label={`${item.total_usos} usos`} variant="info" />
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => abrirEdicao(item)} style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                  <Text style={styles.actionText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => excluir(item)} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  <Text style={[styles.actionText, { color: colors.danger }]}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </Card>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={abrirNovo}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      {/* Modal de criar/editar */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editando ? 'Editar serviço' : 'Novo serviço'}
            </Text>
            <Input
              label="Código *"
              value={codigo}
              onChangeText={setCodigo}
              editable={!editando}
              autoCapitalize="characters"
              placeholder="Ex: S006"
            />
            <Input label="Nome *" value={nome} onChangeText={setNome} />
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
              <Button
                title="Cancelar"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1 }}
              />
              <Button title="Salvar" onPress={salvar} style={{ flex: 1 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  headerActions: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  list: { padding: spacing.md, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center' },
  nome: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  codigo: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  actions: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.lg,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 13, color: colors.primary, fontWeight: '500' },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
});
```

### RelatorioScreen.js
```javascript
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import * as clienteDAO from '../../database/dao/clienteDAO';
import * as pilotoDAO from '../../database/dao/pilotoDAO';
import * as servicoDAO from '../../database/dao/servicoDAO';
import * as alocacaoDAO from '../../database/dao/alocacaoDAO';
import * as hangarDAO from '../../database/dao/hangarDAO';
import { useApp } from '../../context/AppContext';

import Card from '../../components/Card';
import Badge from '../../components/Badge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { colors, spacing, radius } from '../../theme/colors';
import { formatarCpf } from '../../utils/cpfValidator';
import { formatarData, statusLabel, statusVariant } from '../../utils/formatters';

export default function RelatorioScreen() {
  const { refreshKey } = useApp();
  const [loading, setLoading] = useState(true);
  const [aberto, setAberto] = useState({ q1: true, q2: false, q3: false, q4: false, q5: false });

  const [q1, setQ1] = useState([]);
  const [q2, setQ2] = useState([]);
  const [q3, setQ3] = useState([]);
  const [q4, setQ4] = useState([]);
  const [q5, setQ5] = useState([]);

  const carregar = useCallback(() => {
    try {
      setQ1(clienteDAO.buscarTodosComContagem());
      setQ2(pilotoDAO.buscarTodosComCoordenador());
      setQ3(servicoDAO.buscarMaisSolicitados());
      setQ4(alocacaoDAO.consultaPilotoAtendentePorAlocacao());
      setQ5(hangarDAO.buscarComOcupacaoAtual());
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar, refreshKey]));

  const toggle = (k) => setAberto({ ...aberto, [k]: !aberto[k] });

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

      {/* Q1 — Dados pessoais dos clientes */}
      <ConsultaCard
        numero={1}
        titulo="Dados pessoais dos clientes"
        descricao="Lista de clientes com nome, CPF e quantidade de dependentes"
        sql={`SELECT c.cpf, c.nome, COUNT(d.id) AS qtd_dependentes
FROM cliente c
LEFT JOIN dependente d ON c.cpf = d.cliente_cpf
GROUP BY c.cpf;`}
        aberto={aberto.q1}
        onToggle={() => toggle('q1')}
        total={q1.length}
      >
        {q1.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q1.map((c) => (
          <View key={c.cpf} style={styles.rowItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{c.nome}</Text>
              <Text style={styles.itemMeta}>{formatarCpf(c.cpf)}</Text>
            </View>
            <Badge label={`${c.qtd_dependentes} dep.`} variant="info" />
          </View>
        ))}
      </ConsultaCard>

      {/* Q2 — Pilotos e coordenadores */}
      <ConsultaCard
        numero={2}
        titulo="Pilotos e seus coordenadores"
        descricao="Cada piloto e o coordenador a quem se reporta"
        sql={`SELECT f.nome AS piloto, COALESCE(fc.nome, 'Sem coordenador') AS coordenador,
       p.horas_voo, p.formacao
FROM piloto p
JOIN funcionario f ON p.matricula = f.matricula
LEFT JOIN piloto coord ON p.coordenador_matricula = coord.matricula
LEFT JOIN funcionario fc ON coord.matricula = fc.matricula;`}
        aberto={aberto.q2}
        onToggle={() => toggle('q2')}
        total={q2.length}
      >
        {q2.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q2.map((p) => (
          <View key={p.matricula} style={styles.rowItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{p.piloto}</Text>
              <Text style={styles.itemMeta}>
                Coordenador: {p.coordenador} • {p.horas_voo || 0}h
              </Text>
            </View>
          </View>
        ))}
      </ConsultaCard>

      {/* Q3 — Serviços mais solicitados */}
      <ConsultaCard
        numero={3}
        titulo="Serviços mais solicitados"
        descricao="Ranking dos serviços por número de uso (desc)"
        sql={`SELECT s.codigo, s.nome, COUNT(als.alocacao_id) AS total_usos
FROM servico s
LEFT JOIN alocacao_servico als ON s.codigo = als.servico_codigo
GROUP BY s.codigo
ORDER BY total_usos DESC;`}
        aberto={aberto.q3}
        onToggle={() => toggle('q3')}
        total={q3.length}
      >
        {q3.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q3.map((s, idx) => (
          <View key={s.codigo} style={styles.rowItem}>
            <View style={styles.rank}>
              <Text style={styles.rankText}>{idx + 1}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Text style={styles.itemTitle}>{s.nome}</Text>
              <Text style={styles.itemMeta}>{s.codigo}</Text>
            </View>
            <Badge label={`${s.total_usos}`} variant="success" />
          </View>
        ))}
      </ConsultaCard>

      {/* Q4 — Piloto e atendente por alocação */}
      <ConsultaCard
        numero={4}
        titulo="Piloto e atendente por alocação"
        descricao="Para cada alocação, quem foi o piloto e o atendente"
        sql={`SELECT al.id, al.cidade_destino, al.data_partida, al.hora_partida,
       c.nome AS cliente, fp.nome AS piloto,
       fa.nome AS atendente, av.modelo AS aviao
FROM alocacao al
JOIN cliente c ON al.cliente_cpf = c.cpf
JOIN funcionario fp ON al.piloto_matricula = fp.matricula
JOIN funcionario fa ON al.atendente_matricula = fa.matricula
JOIN aviao av ON al.aviao_id = av.identificacao;`}
        aberto={aberto.q4}
        onToggle={() => toggle('q4')}
        total={q4.length}
      >
        {q4.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q4.map((a) => (
          <View key={a.id} style={styles.alocItem}>
            <View style={styles.alocHeader}>
              <Text style={styles.itemTitle}>✈️ {a.cidade_destino}</Text>
              <Badge label={statusLabel(a.status)} variant={statusVariant(a.status)} />
            </View>
            <Text style={styles.itemMeta}>
              {formatarData(a.data_partida)} às {a.hora_partida} • {a.aviao}
            </Text>
            <Text style={styles.itemMeta}>👤 {a.cliente}</Text>
            <Text style={styles.itemMeta}>🧑‍✈️ Piloto: {a.piloto}</Text>
            <Text style={styles.itemMeta}>🗂️ Atendente: {a.atendente}</Text>
          </View>
        ))}
      </ConsultaCard>

      {/* Q5 — Hangares com ocupação */}
      <ConsultaCard
        numero={5}
        titulo="Aviões por hangar (ocupação)"
        descricao="Hangares com ocupação atual e vagas livres"
        sql={`SELECT h.id, h.localizacao, h.limite_ocupacao,
       COUNT(av.identificacao) AS ocupacao_atual,
       (h.limite_ocupacao - COUNT(av.identificacao)) AS vagas_livres
FROM hangar h
LEFT JOIN aviao av ON h.id = av.hangar_id
GROUP BY h.id;`}
        aberto={aberto.q5}
        onToggle={() => toggle('q5')}
        total={q5.length}
      >
        {q5.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q5.map((h) => {
          const pct = h.limite_ocupacao > 0
            ? Math.min(100, (h.ocupacao_atual / h.limite_ocupacao) * 100)
            : 0;
          const cor = pct >= 100 ? colors.danger : pct >= 70 ? colors.warning : colors.success;
          return (
            <View key={h.id} style={styles.hangarItem}>
              <Text style={styles.itemTitle}>{h.localizacao}</Text>
              <Text style={styles.itemMeta}>
                {h.ocupacao_atual}/{h.limite_ocupacao} aviões • {h.vagas_livres} vagas
              </Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: cor }]} />
              </View>
            </View>
          );
        })}
      </ConsultaCard>

      <Text style={styles.footer}>
        💡 Toque em cada consulta para expandir/recolher.
      </Text>
    </ScrollView>
  );
}

function ConsultaCard({ numero, titulo, descricao, sql, total, aberto, onToggle, children }) {
  return (
    <Card>
      <TouchableOpacity onPress={onToggle} style={styles.consultaHeader}>
        <View style={styles.queryNumber}>
          <Text style={styles.queryNumberText}>Q{numero}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={styles.consultaTitle}>{titulo}</Text>
          <Text style={styles.consultaDesc}>{descricao}</Text>
        </View>
        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{total}</Text>
        </View>
        <Ionicons
          name={aberto ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textSecondary}
        />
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.infoLight,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  bannerSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  consultaHeader: { flexDirection: 'row', alignItems: 'center' },
  queryNumber: {
    width: 44, height: 44, borderRadius: radius.md,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  queryNumberText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  consultaTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  consultaDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  totalBadge: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: radius.full,
    marginRight: spacing.sm,
  },
  totalText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  consultaBody: { marginTop: spacing.md },
  sqlBox: {
    backgroundColor: '#1E293B',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  sqlLabel: {
    fontSize: 10, fontWeight: '600',
    color: '#94A3B8', letterSpacing: 1, marginBottom: 6,
  },
  sqlText: {
    fontFamily: 'monospace',
    color: '#E2E8F0',
    fontSize: 11,
    lineHeight: 16,
  },
  resultsLabel: {
    fontSize: 11, fontWeight: '600',
    color: colors.textSecondary, letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemTitle: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  itemMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: spacing.md },
  rank: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  rankText: { fontWeight: '700', color: colors.background, fontSize: 13 },
  alocItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  alocHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hangarItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full,
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radius.full },
  footer: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
```
