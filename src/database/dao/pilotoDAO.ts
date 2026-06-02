import db from '../database';
import { Piloto } from '../../types';

interface PilotoParams {
  matricula: string;
  horas_voo?: number;
  formacao?: string;
  coordenador_matricula?: string;
}

export const inserirPiloto = (params: PilotoParams): void => {
  db.runSync(
    `INSERT INTO piloto (matricula, horas_voo, formacao, coordenador_matricula) VALUES (?, ?, ?, ?)`,
    [params.matricula, params.horas_voo || 0, params.formacao || null, params.coordenador_matricula || null]
  );
};

export const atualizarPiloto = (params: PilotoParams): void => {
  db.runSync(
    `UPDATE piloto SET horas_voo=?, formacao=?, coordenador_matricula=? WHERE matricula=?`,
    [params.horas_voo || 0, params.formacao || null, params.coordenador_matricula || null, params.matricula]
  );
};

export const buscarPorMatricula = (matricula: string): Piloto | null => {
  return db.getFirstSync<Piloto>(`
    SELECT f.*, p.horas_voo, p.formacao, p.coordenador_matricula, coord.nome AS coordenador_nome
    FROM piloto p
    INNER JOIN funcionario f ON p.matricula = f.matricula
    LEFT JOIN funcionario coord ON p.coordenador_matricula = coord.matricula
    WHERE p.matricula = ?
  `, [matricula]) ?? null;
};

export const buscarTodosComCoordenador = (): (Piloto & { coordenador: string })[] => {
  return db.getAllSync(`
    SELECT f.matricula, f.nome AS piloto,
           COALESCE(fc.nome, 'Sem coordenador') AS coordenador,
           p.horas_voo, p.formacao
    FROM piloto p
    INNER JOIN funcionario f ON p.matricula = f.matricula
    LEFT JOIN piloto coord ON p.coordenador_matricula = coord.matricula
    LEFT JOIN funcionario fc ON coord.matricula = fc.matricula
    ORDER BY f.nome
  `);
};
