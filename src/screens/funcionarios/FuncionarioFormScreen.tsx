import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import * as funcionarioDAO from '../../database/dao/funcionarioDAO';
import * as pilotoDAO from '../../database/dao/pilotoDAO';
import * as administrativoDAO from '../../database/dao/administrativoDAO';
import * as carteiraDAO from '../../database/dao/carteiraDAO';
import { useApp } from '../../context/AppContext';
import { Funcionario } from '../../types';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { colors, spacing, radius } from '../../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function FuncionarioFormScreen({ route, navigation }: any) {
  const editando: string | undefined = route.params?.matricula;
  const { triggerRefresh } = useApp();

  const [matricula, setMatricula] = useState('');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [tipo, setTipo] = useState<'piloto' | 'administrativo'>('piloto');

  const [horasVoo, setHorasVoo] = useState('');
  const [formacao, setFormacao] = useState('');
  const [coordenadorMatricula, setCoordenadorMatricula] = useState('');
  const [pilotosDisponiveis, setPilotosDisponiveis] = useState<Funcionario[]>([]);

  const [carteiraNumero, setCarteiraNumero] = useState('');
  const [carteiraData, setCarteiraData] = useState('');
  const [carteiraOrgao, setCarteiraOrgao] = useState('');

  const [idiomas, setIdiomas] = useState<string[]>([]);
  const [novoIdioma, setNovoIdioma] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);

  // Carregar pilotos disponíveis para coordenador
  useEffect(() => {
    try {
      const pilotos = funcionarioDAO.buscarPilotos();
      // Se estiver editando, excluir o próprio da lista
      const filtrados = editando ? pilotos.filter((p) => p.matricula !== editando) : pilotos;
      setPilotosDisponiveis(filtrados);
    } catch (e) {
      console.error('Erro ao carregar pilotos:', e);
    }
  }, [editando]);

  // Carregar dados para modo edição
  useEffect(() => {
    if (!editando) return;
    try {
      const f = funcionarioDAO.buscarPorMatricula(editando);
      if (!f) return;
      setMatricula(f.matricula);
      setNome(f.nome);
      setTelefone(f.telefone || '');
      setRua(f.rua || '');
      setNumero(f.numero || '');
      setBairro(f.bairro || '');
      setTipo(f.tipo);

      if (f.tipo === 'piloto') {
        const p = pilotoDAO.buscarPorMatricula(editando);
        if (p) {
          setHorasVoo(String(p.horas_voo || ''));
          setFormacao(p.formacao || '');
          setCoordenadorMatricula(p.coordenador_matricula || '');
        }
        const c = carteiraDAO.buscarPorPiloto(editando);
        if (c) {
          setCarteiraNumero(c.numero);
          setCarteiraData(c.data_expedicao || '');
          setCarteiraOrgao(c.orgao_expedidor || '');
        }
      } else {
        const a = administrativoDAO.buscarPorMatricula(editando);
        if (a) {
          setIdiomas(a.idiomas || []);
        }
      }
    } catch (e) {
      console.error('Erro ao carregar funcionário para edição:', e);
    }
  }, [editando]);

  const adicionarIdioma = () => {
    const trimmed = novoIdioma.trim();
    if (!trimmed) return;
    if (idiomas.includes(trimmed)) {
      Alert.alert('Aviso', 'Idioma já adicionado.');
      return;
    }
    setIdiomas([...idiomas, trimmed]);
    setNovoIdioma('');
  };

  const removerIdioma = (idioma: string) => {
    setIdiomas(idiomas.filter((i) => i !== idioma));
  };

  const validar = (): boolean => {
    const erros: Record<string, string> = {};
    if (!matricula.trim()) erros.matricula = 'Matrícula é obrigatória.';
    if (!nome.trim()) erros.nome = 'Nome é obrigatório.';
    setErrors(erros);
    return Object.keys(erros).length === 0;
  };

  const salvar = () => {
    if (!validar()) return;
    setSalvando(true);
    try {
      if (editando) {
        // Atualizar
        funcionarioDAO.atualizarFuncionario({
          matricula,
          nome,
          telefone: telefone || undefined,
          rua: rua || undefined,
          numero: numero || undefined,
          bairro: bairro || undefined,
          tipo,
        });
        if (tipo === 'piloto') {
          pilotoDAO.atualizarPiloto({
            matricula,
            horas_voo: horasVoo ? Number(horasVoo) : 0,
            formacao: formacao || undefined,
            coordenador_matricula: coordenadorMatricula || undefined,
          });
          const existente = carteiraDAO.buscarPorPiloto(matricula);
          if (carteiraNumero) {
            if (existente) {
              carteiraDAO.atualizarCarteira({
                piloto_matricula: matricula,
                numero: carteiraNumero,
                data_expedicao: carteiraData || undefined,
                orgao_expedidor: carteiraOrgao || undefined,
              });
            } else {
              carteiraDAO.inserirCarteira({
                piloto_matricula: matricula,
                numero: carteiraNumero,
                data_expedicao: carteiraData || undefined,
                orgao_expedidor: carteiraOrgao || undefined,
              });
            }
          }
        } else {
          administrativoDAO.atualizarAdministrativo({ matricula, idiomas });
        }
      } else {
        // Inserir
        funcionarioDAO.inserirFuncionario({
          matricula,
          nome,
          telefone: telefone || undefined,
          rua: rua || undefined,
          numero: numero || undefined,
          bairro: bairro || undefined,
          tipo,
        });
        if (tipo === 'piloto') {
          pilotoDAO.inserirPiloto({
            matricula,
            horas_voo: horasVoo ? Number(horasVoo) : 0,
            formacao: formacao || undefined,
            coordenador_matricula: coordenadorMatricula || undefined,
          });
          if (carteiraNumero) {
            carteiraDAO.inserirCarteira({
              piloto_matricula: matricula,
              numero: carteiraNumero,
              data_expedicao: carteiraData || undefined,
              orgao_expedidor: carteiraOrgao || undefined,
            });
          }
        } else {
          administrativoDAO.inserirAdministrativo({ matricula, idiomas });
        }
      }
      triggerRefresh();
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Erro', e?.message || 'Não foi possível salvar o funcionário.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Tipo de funcionário */}
        {!editando && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tipo de funcionário</Text>
            <View style={styles.tipoRow}>
              <TouchableOpacity
                style={[styles.tipoBtn, tipo === 'piloto' && styles.tipoBtnAtivo]}
                onPress={() => setTipo('piloto')}
              >
                <Ionicons name="airplane-outline" size={20} color={tipo === 'piloto' ? '#FFF' : colors.textSecondary} />
                <Text style={[styles.tipoBtnText, tipo === 'piloto' && styles.tipoBtnTextAtivo]}>Piloto</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tipoBtn, tipo === 'administrativo' && styles.tipoBtnAtivo]}
                onPress={() => setTipo('administrativo')}
              >
                <Ionicons name="briefcase-outline" size={20} color={tipo === 'administrativo' ? '#FFF' : colors.textSecondary} />
                <Text style={[styles.tipoBtnText, tipo === 'administrativo' && styles.tipoBtnTextAtivo]}>Administrativo</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Dados pessoais */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados pessoais</Text>
          <Input
            label="Matrícula *"
            value={matricula}
            onChangeText={setMatricula}
            placeholder="Ex: P001"
            editable={!editando}
            error={errors.matricula}
            autoCapitalize="characters"
          />
          <Input
            label="Nome completo *"
            value={nome}
            onChangeText={setNome}
            placeholder="Nome do funcionário"
            error={errors.nome}
          />
          <Input
            label="Telefone"
            value={telefone}
            onChangeText={setTelefone}
            placeholder="(99) 99999-9999"
            keyboardType="phone-pad"
          />
        </View>

        {/* Endereço */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          <Input
            label="Rua"
            value={rua}
            onChangeText={setRua}
            placeholder="Nome da rua"
          />
          <View style={styles.row}>
            <Input
              label="Número"
              value={numero}
              onChangeText={setNumero}
              placeholder="Nº"
              style={{ flex: 1, marginRight: spacing.sm }}
              keyboardType="numeric"
            />
            <Input
              label="Bairro"
              value={bairro}
              onChangeText={setBairro}
              placeholder="Bairro"
              style={{ flex: 2 }}
            />
          </View>
        </View>

        {/* Campos específicos para Piloto */}
        {tipo === 'piloto' && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Informações do piloto</Text>
              <Input
                label="Horas de voo"
                value={horasVoo}
                onChangeText={setHorasVoo}
                placeholder="0"
                keyboardType="numeric"
              />
              <Input
                label="Formação"
                value={formacao}
                onChangeText={setFormacao}
                placeholder="Ex: ANAC ATP"
              />
              <Text style={styles.label}>Coordenador (opcional)</Text>
              <View style={styles.coordenadorList}>
                <TouchableOpacity
                  style={[styles.coordenadorItem, !coordenadorMatricula && styles.coordenadorItemAtivo]}
                  onPress={() => setCoordenadorMatricula('')}
                >
                  <Text style={[styles.coordenadorItemText, !coordenadorMatricula && styles.coordenadorItemTextAtivo]}>
                    Nenhum
                  </Text>
                </TouchableOpacity>
                {pilotosDisponiveis.map((p) => (
                  <TouchableOpacity
                    key={p.matricula}
                    style={[styles.coordenadorItem, coordenadorMatricula === p.matricula && styles.coordenadorItemAtivo]}
                    onPress={() => setCoordenadorMatricula(p.matricula)}
                  >
                    <Text style={[styles.coordenadorItemText, coordenadorMatricula === p.matricula && styles.coordenadorItemTextAtivo]}>
                      {p.nome}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Carteira de habilitação</Text>
              <Input
                label="Número da carteira"
                value={carteiraNumero}
                onChangeText={setCarteiraNumero}
                placeholder="Ex: ANAC-12345"
                autoCapitalize="characters"
              />
              <Input
                label="Data de expedição (AAAA-MM-DD)"
                value={carteiraData}
                onChangeText={setCarteiraData}
                placeholder="Ex: 2020-06-15"
              />
              <Input
                label="Órgão expedidor"
                value={carteiraOrgao}
                onChangeText={setCarteiraOrgao}
                placeholder="Ex: ANAC"
              />
            </View>
          </>
        )}

        {/* Campos específicos para Administrativo */}
        {tipo === 'administrativo' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Idiomas</Text>
            <View style={styles.idiomaInputRow}>
              <Input
                label=""
                value={novoIdioma}
                onChangeText={setNovoIdioma}
                placeholder="Ex: Inglês"
                style={{ flex: 1, marginBottom: 0 }}
                onSubmitEditing={adicionarIdioma}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.addIdiomaBtn} onPress={adicionarIdioma}>
                <Ionicons name="add" size={22} color="#FFF" />
              </TouchableOpacity>
            </View>
            {idiomas.length > 0 ? (
              <View style={styles.idiomasList}>
                {idiomas.map((idioma) => (
                  <View key={idioma} style={styles.idiomaChip}>
                    <Badge label={idioma} variant="administrativo" />
                    <TouchableOpacity onPress={() => removerIdioma(idioma)} style={styles.idiomaRemoveBtn}>
                      <Ionicons name="close-circle" size={18} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>Nenhum idioma adicionado.</Text>
            )}
          </View>
        )}

        <Button
          title={salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar funcionário'}
          onPress={salvar}
          loading={salvando}
          style={{ marginTop: spacing.md }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  content: { padding: spacing.lg, paddingBottom: 40 },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginBottom: spacing.sm },
  tipoRow: { flexDirection: 'row', gap: spacing.sm },
  tipoBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: 12, borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted, borderWidth: 1.5, borderColor: colors.border,
  },
  tipoBtnAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  tipoBtnText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  tipoBtnTextAtivo: { color: '#FFF' },
  row: { flexDirection: 'row' },
  coordenadorList: { gap: spacing.xs, marginTop: spacing.xs },
  coordenadorItem: {
    paddingHorizontal: spacing.md, paddingVertical: 8,
    borderRadius: radius.md, backgroundColor: colors.surfaceMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  coordenadorItemAtivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  coordenadorItemText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  coordenadorItemTextAtivo: { color: '#FFF' },
  idiomaInputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  addIdiomaBtn: {
    width: 44, height: 44, borderRadius: radius.md,
    backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
  },
  idiomasList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  idiomaChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  idiomaRemoveBtn: { padding: 2 },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
});
