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
    } finally {
      setLoading(false);
    }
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

      {/* Q1 — Dados pessoais dos clientes */}
      <ConsultaCard
        numero={1}
        titulo="Dados pessoais dos clientes"
        descricao="Lista de clientes com nome, CPF e quantidade de dependentes"
        sql={`SELECT c.cpf, c.nome, COUNT(d.id) AS qtd_dependentes\nFROM cliente c\nLEFT JOIN dependente d ON c.cpf = d.cliente_cpf\nGROUP BY c.cpf;`}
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
            <Badge label={`${c.qtd_dependentes ?? 0} dep.`} variant="info" />
          </View>
        ))}
      </ConsultaCard>

      {/* Q2 — Pilotos e coordenadores */}
      <ConsultaCard
        numero={2}
        titulo="Pilotos e seus coordenadores"
        descricao="Cada piloto e o coordenador a quem se reporta"
        sql={`SELECT f.nome AS piloto, COALESCE(fc.nome, 'Sem coordenador') AS coordenador,\n       p.horas_voo, p.formacao\nFROM piloto p\nJOIN funcionario f ON p.matricula = f.matricula\nLEFT JOIN piloto coord ON p.coordenador_matricula = coord.matricula\nLEFT JOIN funcionario fc ON coord.matricula = fc.matricula;`}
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
              <Text style={styles.itemMeta}>Coordenador: {p.coordenador} • {p.horas_voo || 0}h</Text>
            </View>
          </View>
        ))}
      </ConsultaCard>

      {/* Q3 — Serviços mais solicitados */}
      <ConsultaCard
        numero={3}
        titulo="Serviços mais solicitados"
        descricao="Ranking dos serviços por número de uso (desc)"
        sql={`SELECT s.codigo, s.nome, COUNT(als.alocacao_id) AS total_usos\nFROM servico s\nLEFT JOIN alocacao_servico als ON s.codigo = als.servico_codigo\nGROUP BY s.codigo\nORDER BY total_usos DESC;`}
        aberto={aberto.q3}
        onToggle={() => toggle('q3')}
        total={q3.length}
      >
        {q3.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q3.map((s, idx) => (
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

      {/* Q4 — Piloto e atendente por alocação */}
      <ConsultaCard
        numero={4}
        titulo="Piloto e atendente por alocação"
        descricao="Para cada alocação, quem foi o piloto e o atendente"
        sql={`SELECT al.id, al.cidade_destino, al.data_partida,\n       c.nome AS cliente, fp.nome AS piloto,\n       fa.nome AS atendente, av.modelo AS aviao\nFROM alocacao al\nJOIN cliente c ON al.cliente_cpf = c.cpf\nJOIN funcionario fp ON al.piloto_matricula = fp.matricula\nJOIN funcionario fa ON al.atendente_matricula = fa.matricula\nJOIN aviao av ON al.aviao_id = av.identificacao;`}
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
            <Text style={styles.itemMeta}>{formatarData(a.data_partida)} às {a.hora_partida} • {a.aviao}</Text>
            <Text style={styles.itemMeta}>Cliente: {a.cliente}</Text>
            <Text style={styles.itemMeta}>Piloto: {a.piloto} • Atendente: {a.atendente}</Text>
          </View>
        ))}
      </ConsultaCard>

      {/* Q5 — Hangares com ocupação */}
      <ConsultaCard
        numero={5}
        titulo="Aviões por hangar (ocupação)"
        descricao="Hangares com ocupação atual e vagas livres"
        sql={`SELECT h.id, h.localizacao, h.limite_ocupacao,\n       COUNT(av.identificacao) AS ocupacao_atual,\n       (h.limite_ocupacao - COUNT(av.identificacao)) AS vagas_livres\nFROM hangar h\nLEFT JOIN aviao av ON h.id = av.hangar_id\nGROUP BY h.id;`}
        aberto={aberto.q5}
        onToggle={() => toggle('q5')}
        total={q5.length}
      >
        {q5.length === 0 ? (
          <Text style={styles.empty}>Sem dados.</Text>
        ) : q5.map((h) => {
          const pct = h.limite_ocupacao > 0
            ? Math.min(100, ((h.ocupacao_atual ?? 0) / h.limite_ocupacao) * 100)
            : 0;
          const cor = pct >= 100 ? colors.danger : pct >= 70 ? colors.warning : colors.success;
          return (
            <View key={h.id} style={styles.hangarItem}>
              <Text style={styles.itemTitle}>{h.localizacao}</Text>
              <Text style={styles.itemMeta}>
                {h.ocupacao_atual}/{h.limite_ocupacao} aviões • {h.vagas_livres} vagas
              </Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%` as any, backgroundColor: cor }]} />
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

interface ConsultaCardProps {
  numero: number;
  titulo: string;
  descricao: string;
  sql: string;
  total: number;
  aberto: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function ConsultaCard({ numero, titulo, descricao, sql, total, aberto, onToggle, children }: ConsultaCardProps) {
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
  banner: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.infoLight,
    padding: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.md,
  },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  bannerSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  consultaHeader: { flexDirection: 'row', alignItems: 'center' },
  queryNumber: {
    width: 44, height: 44, borderRadius: radius.md,
    backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
  },
  queryNumberText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  consultaTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  consultaDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  totalBadge: {
    backgroundColor: colors.surfaceMuted, paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: radius.full, marginRight: spacing.sm,
  },
  totalText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  consultaBody: { marginTop: spacing.md },
  sqlBox: { backgroundColor: '#1E293B', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  sqlLabel: { fontSize: 10, fontWeight: '600', color: '#94A3B8', letterSpacing: 1, marginBottom: 6 },
  sqlText: { fontFamily: 'monospace', color: '#E2E8F0', fontSize: 11, lineHeight: 16 },
  resultsLabel: {
    fontSize: 11, fontWeight: '600', color: colors.textSecondary,
    letterSpacing: 0.8, marginBottom: spacing.sm,
  },
  rowItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  itemTitle: { fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  itemMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  empty: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: spacing.md },
  rank: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.primaryLight, justifyContent: 'center', alignItems: 'center',
  },
  rankText: { fontWeight: '700', color: colors.background, fontSize: 13 },
  alocItem: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  alocHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hangarItem: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  progressTrack: {
    height: 6, backgroundColor: colors.surfaceMuted,
    borderRadius: radius.full, marginTop: 6, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radius.full },
  footer: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: spacing.md },
});
