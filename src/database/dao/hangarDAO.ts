import db from '../database';
import { Hangar } from '../../types';

interface HangarParams {
  localizacao: string;
  limite_ocupacao: number;
}

export const inserirHangar = (params: HangarParams): void => {
  db.runSync('INSERT INTO hangar (localizacao, limite_ocupacao) VALUES (?, ?)', [params.localizacao, params.limite_ocupacao]);
};

export const atualizarHangar = (id: number, params: HangarParams): void => {
  db.runSync('UPDATE hangar SET localizacao=?, limite_ocupacao=? WHERE id=?', [params.localizacao, params.limite_ocupacao, id]);
};

export const deletarHangar = (id: number): void => {
  db.runSync('DELETE FROM hangar WHERE id=?', [id]);
};

export const buscarTodos = (): Hangar[] => {
  return db.getAllSync<Hangar>('SELECT * FROM hangar ORDER BY localizacao');
};

export const buscarPorId = (id: number): Hangar | null => {
  return db.getFirstSync<Hangar>('SELECT * FROM hangar WHERE id=?', [id]) ?? null;
};

export const buscarComOcupacaoAtual = (): Hangar[] => {
  return db.getAllSync<Hangar>(`
    SELECT h.id, h.localizacao, h.limite_ocupacao,
           COUNT(av.identificacao) AS ocupacao_atual,
           (h.limite_ocupacao - COUNT(av.identificacao)) AS vagas_livres
    FROM hangar h LEFT JOIN aviao av ON h.id = av.hangar_id GROUP BY h.id
  `);
};

export const contarAvioesDoHangar = (hangarId: number): number => {
  const row = db.getFirstSync<{ total: number }>(
    'SELECT COUNT(*) as total FROM aviao WHERE hangar_id=?',
    [hangarId]
  );
  return row?.total ?? 0;
};
