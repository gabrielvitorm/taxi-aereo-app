import db from '../database';
import { Carteira } from '../../types';

interface CarteiraParams {
  numero: string;
  data_expedicao?: string;
  orgao_expedidor?: string;
  piloto_matricula: string;
}

export const inserirCarteira = (params: CarteiraParams): void => {
  db.runSync(
    `INSERT INTO carteira (numero, data_expedicao, orgao_expedidor, piloto_matricula) VALUES (?, ?, ?, ?)`,
    [params.numero, params.data_expedicao || null, params.orgao_expedidor || null, params.piloto_matricula]
  );
};

export const atualizarCarteira = (params: CarteiraParams): void => {
  db.runSync(
    `UPDATE carteira SET numero=?, data_expedicao=?, orgao_expedidor=? WHERE piloto_matricula=?`,
    [params.numero, params.data_expedicao || null, params.orgao_expedidor || null, params.piloto_matricula]
  );
};

export const buscarPorPiloto = (pilotoMatricula: string): Carteira | null => {
  return db.getFirstSync<Carteira>('SELECT * FROM carteira WHERE piloto_matricula = ?', [pilotoMatricula]) ?? null;
};

export const deletarPorPiloto = (pilotoMatricula: string): void => {
  db.runSync('DELETE FROM carteira WHERE piloto_matricula = ?', [pilotoMatricula]);
};
