import db from '../database';
import { Alocacao, CriarAlocacaoParams, Servico } from '../../types';

export const criarAlocacao = (params: CriarAlocacaoParams): number => {
  db.execSync('BEGIN');
  try {
    const result = db.runSync(
      `INSERT INTO alocacao (cidade_destino, data_partida, hora_partida, status, cliente_cpf, aviao_id, atendente_matricula, piloto_matricula)
       VALUES (?, ?, ?, 'agendado', ?, ?, ?, ?)`,
      [params.cidade_destino, params.data_partida, params.hora_partida, params.cliente_cpf, params.aviao_id, params.atendente_matricula, params.piloto_matricula]
    );
    const id = result.lastInsertRowId;
    params.servicos.forEach((codigo) => {
      db.runSync('INSERT INTO alocacao_servico (alocacao_id, servico_codigo) VALUES (?, ?)', [id, codigo]);
    });
    db.execSync('COMMIT');
    return id;
  } catch (e) {
    db.execSync('ROLLBACK');
    throw e;
  }
};

export const buscarTodas = (): Alocacao[] => {
  return db.getAllSync<Alocacao>(`
    SELECT al.*, c.nome AS cliente_nome, fp.nome AS piloto_nome, fa.nome AS atendente_nome, av.modelo AS aviao_modelo
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    ORDER BY al.data_partida DESC, al.hora_partida DESC
  `);
};

export const buscarPorId = (id: number): Alocacao | null => {
  return db.getFirstSync<Alocacao>(`
    SELECT al.*, c.nome AS cliente_nome, fp.nome AS piloto_nome, fa.nome AS atendente_nome,
           av.modelo AS aviao_modelo, av.cap_minima, av.cap_maxima, h.localizacao AS hangar_localizacao
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    LEFT JOIN hangar h ON av.hangar_id = h.id
    WHERE al.id = ?
  `, [id]) ?? null;
};

export const buscarPorCliente = (clienteCpf: string): Alocacao[] => {
  return db.getAllSync<Alocacao>(`
    SELECT al.*, av.modelo AS aviao_modelo FROM alocacao al
    JOIN aviao av ON al.aviao_id = av.identificacao WHERE al.cliente_cpf=? ORDER BY al.data_partida DESC
  `, [clienteCpf]);
};

export const buscarServicosDeAlocacao = (alocacaoId: number): Servico[] => {
  return db.getAllSync<Servico>(`
    SELECT s.codigo, s.nome FROM alocacao_servico als
    INNER JOIN servico s ON als.servico_codigo = s.codigo WHERE als.alocacao_id=? ORDER BY s.nome
  `, [alocacaoId]);
};

export const cancelarAlocacao = (id: number): void => {
  db.runSync("UPDATE alocacao SET status='cancelado' WHERE id=?", [id]);
};

export const concluirAlocacao = (id: number): void => {
  db.runSync("UPDATE alocacao SET status='concluido' WHERE id=?", [id]);
};

export const deletarAlocacao = (id: number): void => {
  db.runSync('DELETE FROM alocacao WHERE id=?', [id]);
};

export const consultaPilotoAtendentePorAlocacao = (): any[] => {
  return db.getAllSync(`
    SELECT al.id, al.cidade_destino, al.data_partida, al.hora_partida, al.status,
           c.nome AS cliente, fp.nome AS piloto, fa.nome AS atendente, av.modelo AS aviao
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao ORDER BY al.data_partida DESC
  `);
};
