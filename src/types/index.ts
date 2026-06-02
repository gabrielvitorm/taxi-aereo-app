export type FuncionarioTipo = 'piloto' | 'administrativo';
export type AlocacaoStatus = 'agendado' | 'concluido' | 'cancelado';

export interface Funcionario {
  matricula: string;
  nome: string;
  telefone?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  tipo: FuncionarioTipo;
}

export interface Piloto extends Funcionario {
  tipo: 'piloto';
  horas_voo: number;
  formacao?: string;
  coordenador_matricula?: string;
  coordenador_nome?: string;
}

export interface Administrativo extends Funcionario {
  tipo: 'administrativo';
  idiomas: string[];
}

export interface Carteira {
  numero: string;
  data_expedicao?: string;
  orgao_expedidor?: string;
  piloto_matricula: string;
}

export interface Cliente {
  cpf: string;
  nome: string;
  qtd_dependentes?: number;
}

export interface Dependente {
  id?: number;
  nome: string;
  data_nascimento?: string;
  grau_parentesco?: string;
  cliente_cpf: string;
}

export interface Hangar {
  id?: number;
  localizacao: string;
  limite_ocupacao: number;
  ocupacao_atual?: number;
  vagas_livres?: number;
}

export interface Aviao {
  identificacao: string;
  modelo: string;
  cap_minima?: number;
  cap_maxima?: number;
  hangar_id?: number;
  hangar_localizacao?: string;
}

export interface Servico {
  codigo: string;
  nome: string;
  total_usos?: number;
}

export interface Alocacao {
  id?: number;
  cidade_destino: string;
  data_partida: string;
  hora_partida: string;
  status: AlocacaoStatus;
  cliente_cpf: string;
  aviao_id: string;
  atendente_matricula: string;
  piloto_matricula: string;
  cliente_nome?: string;
  piloto_nome?: string;
  atendente_nome?: string;
  aviao_modelo?: string;
  cap_minima?: number;
  cap_maxima?: number;
  hangar_localizacao?: string;
}

export interface CriarAlocacaoParams {
  cidade_destino: string;
  data_partida: string;
  hora_partida: string;
  cliente_cpf: string;
  aviao_id: string;
  atendente_matricula: string;
  piloto_matricula: string;
  servicos: string[];
}
