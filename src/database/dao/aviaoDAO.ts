import db from '../database';
import { Aviao } from '../../types';

interface AviaoParams {
  identificacao: string;
  modelo: string;
  cap_minima?: number;
  cap_maxima?: number;
  hangar_id?: number;
}

export const inserirAviao = (params: AviaoParams): void => {
  db.runSync(
    `INSERT INTO aviao (identificacao, modelo, cap_minima, cap_maxima, hangar_id) VALUES (?, ?, ?, ?, ?)`,
    [params.identificacao, params.modelo, params.cap_minima || null, params.cap_maxima || null, params.hangar_id || null]
  );
};

export const atualizarAviao = (params: AviaoParams): void => {
  db.runSync(
    `UPDATE aviao SET modelo=?, cap_minima=?, cap_maxima=?, hangar_id=? WHERE identificacao=?`,
    [params.modelo, params.cap_minima || null, params.cap_maxima || null, params.hangar_id || null, params.identificacao]
  );
};

export const deletarAviao = (identificacao: string): void => {
  db.runSync('DELETE FROM aviao WHERE identificacao=?', [identificacao]);
};

export const buscarTodos = (): Aviao[] => {
  return db.getAllSync<Aviao>(`
    SELECT a.*, h.localizacao AS hangar_localizacao
    FROM aviao a LEFT JOIN hangar h ON a.hangar_id = h.id ORDER BY a.identificacao
  `);
};

export const buscarPorIdentificacao = (identificacao: string): Aviao | null => {
  return db.getFirstSync<Aviao>(`
    SELECT a.*, h.localizacao AS hangar_localizacao
    FROM aviao a LEFT JOIN hangar h ON a.hangar_id = h.id WHERE a.identificacao=?
  `, [identificacao]) ?? null;
};

export const buscarPorHangar = (hangarId: number): Aviao[] => {
  return db.getAllSync<Aviao>('SELECT * FROM aviao WHERE hangar_id=? ORDER BY identificacao', [hangarId]);
};

export const buscarDisponiveis = (data: string, hora: string): Aviao[] => {
  return db.getAllSync<Aviao>(`
    SELECT * FROM aviao WHERE identificacao NOT IN (
      SELECT aviao_id FROM alocacao WHERE data_partida=? AND hora_partida=? AND status != 'cancelado'
    ) ORDER BY identificacao
  `, [data, hora]);
};
