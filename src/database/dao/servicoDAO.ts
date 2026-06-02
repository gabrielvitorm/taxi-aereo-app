import db from '../database';
import { Servico } from '../../types';

export const buscarTodos = (): Servico[] => {
  return db.getAllSync<Servico>('SELECT * FROM servico ORDER BY nome');
};

export const buscarMaisSolicitados = (): Servico[] => {
  return db.getAllSync<Servico>(`
    SELECT s.codigo, s.nome, COUNT(als.alocacao_id) AS total_usos
    FROM servico s LEFT JOIN alocacao_servico als ON s.codigo = als.servico_codigo
    GROUP BY s.codigo ORDER BY total_usos DESC
  `);
};

export const inserirServico = (params: { codigo: string; nome: string }): void => {
  db.runSync('INSERT INTO servico (codigo, nome) VALUES (?, ?)', [params.codigo, params.nome]);
};

export const atualizarServico = (params: { codigo: string; nome: string }): void => {
  db.runSync('UPDATE servico SET nome=? WHERE codigo=?', [params.nome, params.codigo]);
};

export const deletarServico = (codigo: string): void => {
  db.runSync('DELETE FROM servico WHERE codigo=?', [codigo]);
};

export const buscarPorCodigo = (codigo: string): Servico | null => {
  return db.getFirstSync<Servico>('SELECT * FROM servico WHERE codigo=?', [codigo]) ?? null;
};
