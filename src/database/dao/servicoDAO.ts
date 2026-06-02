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
