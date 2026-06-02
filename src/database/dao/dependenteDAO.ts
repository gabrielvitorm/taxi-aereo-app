import db from '../database';
import { Dependente } from '../../types';

interface DependenteParams {
  nome: string;
  data_nascimento?: string;
  grau_parentesco?: string;
  cliente_cpf: string;
}

export const inserirDependente = (params: DependenteParams): void => {
  db.runSync(
    `INSERT INTO dependente (nome, data_nascimento, grau_parentesco, cliente_cpf) VALUES (?, ?, ?, ?)`,
    [params.nome, params.data_nascimento || null, params.grau_parentesco || null, params.cliente_cpf]
  );
};

export const deletarDependente = (id: number): void => {
  db.runSync('DELETE FROM dependente WHERE id=?', [id]);
};

export const buscarPorCliente = (clienteCpf: string): Dependente[] => {
  return db.getAllSync<Dependente>('SELECT * FROM dependente WHERE cliente_cpf=? ORDER BY nome', [clienteCpf]);
};

export const buscarPorId = (id: number): Dependente | null => {
  return db.getFirstSync<Dependente>('SELECT * FROM dependente WHERE id=?', [id]) ?? null;
};

export const atualizarDependente = (params: {
  id: number;
  nome: string;
  data_nascimento?: string;
  grau_parentesco?: string;
}): void => {
  db.runSync(
    `UPDATE dependente SET nome=?, data_nascimento=?, grau_parentesco=? WHERE id=?`,
    [params.nome, params.data_nascimento || null, params.grau_parentesco || null, params.id]
  );
};
