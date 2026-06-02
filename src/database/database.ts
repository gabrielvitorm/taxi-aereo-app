import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('skytaxi.db');

export const initDatabase = (): void => {
  db.execSync('PRAGMA foreign_keys = ON;');

  db.execSync(`CREATE TABLE IF NOT EXISTS funcionario (
    matricula TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    telefone TEXT,
    rua TEXT,
    numero TEXT,
    bairro TEXT,
    tipo TEXT NOT NULL CHECK(tipo IN ('piloto', 'administrativo'))
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS piloto (
    matricula TEXT PRIMARY KEY,
    horas_voo REAL DEFAULT 0,
    formacao TEXT,
    coordenador_matricula TEXT,
    FOREIGN KEY (matricula) REFERENCES funcionario(matricula) ON DELETE CASCADE,
    FOREIGN KEY (coordenador_matricula) REFERENCES piloto(matricula)
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS administrativo (
    matricula TEXT PRIMARY KEY,
    idiomas TEXT,
    FOREIGN KEY (matricula) REFERENCES funcionario(matricula) ON DELETE CASCADE
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS carteira (
    numero TEXT PRIMARY KEY,
    data_expedicao TEXT,
    orgao_expedidor TEXT,
    piloto_matricula TEXT UNIQUE NOT NULL,
    FOREIGN KEY (piloto_matricula) REFERENCES piloto(matricula) ON DELETE CASCADE
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS cliente (
    cpf TEXT PRIMARY KEY,
    nome TEXT NOT NULL
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS dependente (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    data_nascimento TEXT,
    grau_parentesco TEXT,
    cliente_cpf TEXT NOT NULL,
    FOREIGN KEY (cliente_cpf) REFERENCES cliente(cpf) ON DELETE CASCADE
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS hangar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    localizacao TEXT NOT NULL,
    limite_ocupacao INTEGER NOT NULL
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS aviao (
    identificacao TEXT PRIMARY KEY,
    modelo TEXT NOT NULL,
    cap_minima INTEGER,
    cap_maxima INTEGER,
    hangar_id INTEGER,
    FOREIGN KEY (hangar_id) REFERENCES hangar(id)
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS servico (
    codigo TEXT PRIMARY KEY,
    nome TEXT NOT NULL
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS alocacao (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cidade_destino TEXT NOT NULL,
    data_partida TEXT NOT NULL,
    hora_partida TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'agendado'
      CHECK(status IN ('agendado', 'concluido', 'cancelado')),
    cliente_cpf TEXT NOT NULL,
    aviao_id TEXT NOT NULL,
    atendente_matricula TEXT NOT NULL,
    piloto_matricula TEXT NOT NULL,
    FOREIGN KEY (cliente_cpf) REFERENCES cliente(cpf),
    FOREIGN KEY (aviao_id) REFERENCES aviao(identificacao),
    FOREIGN KEY (atendente_matricula) REFERENCES administrativo(matricula),
    FOREIGN KEY (piloto_matricula) REFERENCES piloto(matricula)
  );`);

  db.execSync(`CREATE TABLE IF NOT EXISTS alocacao_servico (
    alocacao_id INTEGER,
    servico_codigo TEXT,
    PRIMARY KEY (alocacao_id, servico_codigo),
    FOREIGN KEY (alocacao_id) REFERENCES alocacao(id) ON DELETE CASCADE,
    FOREIGN KEY (servico_codigo) REFERENCES servico(codigo)
  );`);
};

export const seedDatabase = (): void => {
  const row = db.getFirstSync<{ c: number }>('SELECT COUNT(*) as c FROM servico');
  if (row && row.c > 0) return;

  const servicos: [string, string][] = [
    ['S001', 'Catering Premium'], ['S002', 'Bagagem Extra'],
    ['S003', 'Transfer de Aeroporto'], ['S004', 'Comissária de Bordo'], ['S005', 'Wi-Fi a Bordo'],
  ];
  servicos.forEach(([codigo, nome]) => {
    db.runSync('INSERT INTO servico (codigo, nome) VALUES (?, ?)', [codigo, nome]);
  });
  db.runSync('INSERT INTO hangar (localizacao, limite_ocupacao) VALUES (?, ?)', ['Aeroporto Internacional - Setor A', 5]);
  db.runSync('INSERT INTO hangar (localizacao, limite_ocupacao) VALUES (?, ?)', ['Aeroporto Internacional - Setor B', 3]);
};

export const resetDatabase = (): void => {
  const tables = ['alocacao_servico', 'alocacao', 'servico', 'aviao', 'hangar', 'dependente', 'cliente', 'carteira', 'administrativo', 'piloto', 'funcionario'];
  tables.forEach((t) => db.execSync(`DROP TABLE IF EXISTS ${t};`));
  initDatabase();
  seedDatabase();
};

export default db;
