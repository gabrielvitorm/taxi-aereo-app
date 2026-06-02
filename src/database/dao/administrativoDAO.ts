import db from '../database';
import { Administrativo } from '../../types';

interface AdministrativoParams {
  matricula: string;
  idiomas?: string[];
}

export const inserirAdministrativo = (params: AdministrativoParams): void => {
  db.runSync(
    `INSERT INTO administrativo (matricula, idiomas) VALUES (?, ?)`,
    [params.matricula, JSON.stringify(params.idiomas || [])]
  );
};

export const atualizarAdministrativo = (params: AdministrativoParams): void => {
  db.runSync(
    `UPDATE administrativo SET idiomas=? WHERE matricula=?`,
    [JSON.stringify(params.idiomas || []), params.matricula]
  );
};

export const buscarPorMatricula = (matricula: string): Administrativo | null => {
  const row = db.getFirstSync<any>(`
    SELECT f.*, a.idiomas FROM administrativo a
    INNER JOIN funcionario f ON a.matricula = f.matricula
    WHERE a.matricula = ?
  `, [matricula]);
  if (!row) return null;
  return { ...row, idiomas: JSON.parse(row.idiomas || '[]') };
};
