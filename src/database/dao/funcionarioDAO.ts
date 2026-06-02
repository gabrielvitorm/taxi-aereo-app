import db from '../database';
import { Funcionario } from '../../types';

interface InserirFuncionarioParams {
  matricula: string;
  nome: string;
  telefone?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  tipo: 'piloto' | 'administrativo';
}

export const inserirFuncionario = (params: InserirFuncionarioParams): void => {
  db.runSync(
    `INSERT INTO funcionario (matricula, nome, telefone, rua, numero, bairro, tipo) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [params.matricula, params.nome, params.telefone || null, params.rua || null, params.numero || null, params.bairro || null, params.tipo]
  );
};

export const atualizarFuncionario = (params: InserirFuncionarioParams): void => {
  db.runSync(
    `UPDATE funcionario SET nome=?, telefone=?, rua=?, numero=?, bairro=? WHERE matricula=?`,
    [params.nome, params.telefone || null, params.rua || null, params.numero || null, params.bairro || null, params.matricula]
  );
};

export const deletarFuncionario = (matricula: string): void => {
  db.runSync('DELETE FROM funcionario WHERE matricula = ?', [matricula]);
};

export const buscarTodos = (): Funcionario[] => {
  return db.getAllSync<Funcionario>('SELECT * FROM funcionario ORDER BY nome');
};

export const buscarPorMatricula = (matricula: string): Funcionario | null => {
  return db.getFirstSync<Funcionario>('SELECT * FROM funcionario WHERE matricula = ?', [matricula]) ?? null;
};

export const buscarPilotos = (): Funcionario[] => {
  return db.getAllSync<Funcionario>(
    `SELECT f.*, p.horas_voo, p.formacao, p.coordenador_matricula FROM funcionario f INNER JOIN piloto p ON f.matricula = p.matricula ORDER BY f.nome`
  );
};

export const buscarAdministrativos = (): Funcionario[] => {
  return db.getAllSync<Funcionario>(
    `SELECT f.*, a.idiomas FROM funcionario f INNER JOIN administrativo a ON f.matricula = a.matricula ORDER BY f.nome`
  );
};

export const buscarSubordinados = (coordenadorMatricula: string): Funcionario[] => {
  return db.getAllSync<Funcionario>(
    `SELECT f.* FROM funcionario f INNER JOIN piloto p ON f.matricula = p.matricula WHERE p.coordenador_matricula = ? ORDER BY f.nome`,
    [coordenadorMatricula]
  );
};
