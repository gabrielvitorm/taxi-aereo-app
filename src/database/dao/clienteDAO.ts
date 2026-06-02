import db from '../database';
import { Cliente } from '../../types';

export const inserirCliente = (cpf: string, nome: string): void => {
  db.runSync('INSERT INTO cliente (cpf, nome) VALUES (?, ?)', [cpf, nome]);
};

export const atualizarCliente = (cpf: string, nome: string): void => {
  db.runSync('UPDATE cliente SET nome=? WHERE cpf=?', [nome, cpf]);
};

export const deletarCliente = (cpf: string): void => {
  db.runSync('DELETE FROM cliente WHERE cpf=?', [cpf]);
};

export const buscarTodos = (): Cliente[] => {
  return db.getAllSync<Cliente>('SELECT * FROM cliente ORDER BY nome');
};

export const buscarTodosComContagem = (): Cliente[] => {
  return db.getAllSync<Cliente>(`
    SELECT c.cpf, c.nome, COUNT(d.id) AS qtd_dependentes
    FROM cliente c LEFT JOIN dependente d ON c.cpf = d.cliente_cpf
    GROUP BY c.cpf ORDER BY c.nome
  `);
};

export const buscarPorCpf = (cpf: string): Cliente | null => {
  return db.getFirstSync<Cliente>('SELECT * FROM cliente WHERE cpf=?', [cpf]) ?? null;
};
