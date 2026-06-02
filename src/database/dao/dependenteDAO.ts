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
