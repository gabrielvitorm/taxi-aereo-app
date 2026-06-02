# SkyTaxi-TS — Plano Gabriel (Base Completa)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar a fundação completa do novo repositório `skytaxi-ts` em TypeScript — scaffold, tipos, banco de dados, todos os DAOs, componentes, contexto, navegação e telas de Funcionários — entregando uma base que Marcelo e Pedro consomem sem precisar tocar.

**Architecture:** React Native (Expo SDK 54) + TypeScript + expo-sqlite (API síncrona). Mesma arquitetura do original JS: App.tsx → initDatabase → render; DAOs síncronos puros; AppContext com refreshKey; navegação BottomTab com 5 stacks.

**Tech Stack:** Expo ~54, React Native 0.81, expo-sqlite ~16, react-navigation v6, react-hook-form v7, react-native-mask-input, date-fns v3, @react-native-community/datetimepicker, @expo/vector-icons, TypeScript 5.

> **REGRA DE COMMITS:** Nunca execute `git commit`. Sempre use `git add <arquivo>` nos arquivos modificados e informe o dev para commitar manualmente.

> **Referência:** O projeto original em JavaScript está em `C:\Users\gabri\Desktop\projetos_facul\mobile\prova_2\skytaxi\`. Leia os arquivos originais para entender a lógica antes de migrar para TypeScript.

---

## Mapa de Arquivos

| Arquivo | Responsabilidade |
|---------|-----------------|
| `App.tsx` | Bootstrap: initDatabase → seedDatabase → render |
| `src/types/index.ts` | Interfaces de todas as entidades + tipos auxiliares |
| `src/theme/colors.ts` | Tokens de design: colors, spacing, radius, typography |
| `src/utils/cpfValidator.ts` | Validação e formatação de CPF |
| `src/utils/formatters.ts` | Formatação de datas, horas, status |
| `src/database/database.ts` | initDatabase, seedDatabase, resetDatabase |
| `src/database/dao/funcionarioDAO.ts` | CRUD de funcionário (base + buscarPilotos/Administrativos) |
| `src/database/dao/pilotoDAO.ts` | CRUD específico de piloto + coordenadores |
| `src/database/dao/administrativoDAO.ts` | CRUD de administrativo (idiomas como JSON) |
| `src/database/dao/carteiraDAO.ts` | CRUD de carteira de piloto |
| `src/database/dao/clienteDAO.ts` | CRUD de cliente |
| `src/database/dao/dependenteDAO.ts` | CRUD de dependente (entidade fraca) |
| `src/database/dao/aviaoDAO.ts` | CRUD de avião + buscarDisponiveis |
| `src/database/dao/hangarDAO.ts` | CRUD de hangar + ocupação |
| `src/database/dao/servicoDAO.ts` | CRUD de serviço + ranking |
| `src/database/dao/alocacaoDAO.ts` | CRUD de alocação + transação BEGIN/COMMIT |
| `src/context/AppContext.tsx` | refreshKey global via useReducer |
| `src/navigation/AppNavigator.tsx` | BottomTab com 5 stacks + PlaceholderScreen |
| `src/components/Badge.tsx` | Badge de status colorido |
| `src/components/Button.tsx` | Botão com variantes e loading |
| `src/components/Card.tsx` | Container card branco com sombra |
| `src/components/ConfirmDialog.tsx` | Modal de confirmação |
| `src/components/EmptyState.tsx` | Estado vazio com ícone |
| `src/components/Input.tsx` | Input com label e erro |
| `src/components/LoadingSpinner.tsx` | Spinner centralizado |
| `src/screens/funcionarios/FuncionarioListScreen.tsx` | Lista de funcionários com busca |
| `src/screens/funcionarios/FuncionarioFormScreen.tsx` | Formulário de criação/edição |
| `src/screens/funcionarios/FuncionarioDetailScreen.tsx` | Detalhes + ações do funcionário |
| `src/screens/funcionarios/CarteiraScreen.tsx` | Carteira de piloto |
| `CLAUDE.md` | Contexto compartilhado + regra de commits |
| `docs/claude/gabriel.md` | Guide de escopo do Gabriel |
| `docs/claude/marcelo.md` | Guide de escopo do Marcelo (com código de referência) |
| `docs/claude/pedro.md` | Guide de escopo do Pedro (com código de referência) |

---

## Task 1: Criar o Repositório e Scaffold Expo TypeScript

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `babel.config.js`
- Create: `app.json`

- [ ] Criar o novo repositório `skytaxi-ts` no GitHub e clonar localmente. Navegar para a pasta do projeto.

- [ ] Inicializar projeto Expo com template TypeScript:
```bash
npx create-expo-app skytaxi-ts --template blank-typescript
cd skytaxi-ts
```

- [ ] Instalar todas as dependências do projeto:
```bash
npx expo install expo-sqlite @react-native-community/datetimepicker
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context react-native-gesture-handler
npm install react-hook-form react-native-mask-input date-fns
npx expo install @expo/vector-icons
```

- [ ] Verificar `tsconfig.json` gerado e ajustar:
```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": false,
    "jsx": "react-native",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  }
}
```

- [ ] Criar estrutura de pastas:
```bash
mkdir -p src/types src/database/dao src/context src/navigation
mkdir -p src/screens/funcionarios src/screens/alocacoes src/screens/clientes
mkdir -p src/screens/frota src/screens/servicos src/screens/relatorios
mkdir -p src/components src/theme src/utils
mkdir -p docs/claude docs/superpowers/plans
```

- [ ] Fazer git add e avisar dev para commitar:
```bash
git add package.json package-lock.json tsconfig.json babel.config.js app.json
```
Dev commita: `git commit -m "chore: scaffold expo typescript project"`

---

## Task 2: Tema, Utils e Tipos Base

**Files:**
- Create: `src/theme/colors.ts`
- Create: `src/utils/cpfValidator.ts`
- Create: `src/utils/formatters.ts`
- Create: `src/types/index.ts`

- [ ] Criar `src/theme/colors.ts` (idêntico ao original, só renomear extensão):
```typescript
export const colors = {
  primary: '#0EA5E9',
  primaryDark: '#0284C7',
  primaryLight: '#7DD3FC',
  background: '#0F172A',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  surfaceMuted: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',
  statusAgendado: '#F59E0B',
  statusConcluido: '#10B981',
  statusCancelado: '#EF4444',
  piloto: '#0EA5E9',
  administrativo: '#8B5CF6',
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
};

export const radius = {
  sm: 6, md: 8, lg: 12, xl: 16, full: 9999,
};

export const typography = {
  h1: { fontSize: 24, fontWeight: '700' as const },
  h2: { fontSize: 20, fontWeight: '600' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 14, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '500' as const },
};
```

- [ ] Criar `src/utils/cpfValidator.ts`:
```typescript
export function validarCpf(cpf: string): boolean {
  const nums = cpf.replace(/\D/g, '');
  if (nums.length !== 11 || /^(\d)\1{10}$/.test(nums)) return false;
  const calc = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += parseInt(nums[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 || r === 11 ? 0 : r;
  };
  return calc(9) === parseInt(nums[9]) && calc(10) === parseInt(nums[10]);
}

export function formatarCpf(cpf: string): string {
  const n = cpf.replace(/\D/g, '');
  return n.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
```

- [ ] Criar `src/utils/formatters.ts`:
```typescript
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatarData(iso: string): string {
  if (!iso) return '-';
  try { return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR }); }
  catch { return iso; }
}

export function formatarHora(hhmm: string): string {
  return hhmm || '-';
}

export function formatarDataHora(iso: string, hora: string): string {
  return `${formatarData(iso)} às ${formatarHora(hora)}`;
}

export function dataParaISO(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function horaParaString(date: Date): string {
  return format(date, 'HH:mm');
}

export type StatusAlocacao = 'agendado' | 'concluido' | 'cancelado';

export function statusLabel(status: StatusAlocacao | string): string {
  switch (status) {
    case 'agendado': return 'Agendado';
    case 'concluido': return 'Concluído';
    case 'cancelado': return 'Cancelado';
    default: return status || '-';
  }
}

export function statusVariant(status: StatusAlocacao | string): 'warning' | 'success' | 'danger' | 'neutral' {
  switch (status) {
    case 'agendado': return 'warning';
    case 'concluido': return 'success';
    case 'cancelado': return 'danger';
    default: return 'neutral';
  }
}
```

- [ ] Criar `src/types/index.ts` com todas as interfaces das entidades:
```typescript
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
```

- [ ] Stage dos arquivos:
```bash
git add src/theme/colors.ts src/utils/cpfValidator.ts src/utils/formatters.ts src/types/index.ts
```
Dev commita: `git commit -m "feat: add theme, utils and entity types"`

---

## Task 3: Componentes Reutilizáveis

**Files:**
- Create: `src/components/Badge.tsx`
- Create: `src/components/Button.tsx`
- Create: `src/components/Card.tsx`
- Create: `src/components/ConfirmDialog.tsx`
- Create: `src/components/EmptyState.tsx`
- Create: `src/components/Input.tsx`
- Create: `src/components/LoadingSpinner.tsx`

- [ ] Criar `src/components/Badge.tsx`:
```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../theme/colors';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'piloto' | 'administrativo';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: colors.successLight, text: colors.success },
  warning: { bg: colors.warningLight, text: colors.warning },
  danger: { bg: colors.dangerLight, text: colors.danger },
  info: { bg: colors.infoLight, text: colors.info },
  neutral: { bg: colors.surfaceMuted, text: colors.textSecondary },
  piloto: { bg: colors.infoLight, text: colors.piloto },
  administrativo: { bg: '#EDE9FE', text: colors.administrativo },
};

export default function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const { bg, text } = variantStyles[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: radius.full, alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '600' },
});
```

- [ ] Criar `src/components/Button.tsx`:
```typescript
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';

type ButtonVariant = 'primary' | 'outline' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
}

export default function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  return (
    <TouchableOpacity
      style={[styles.btn, isPrimary && styles.primary, isDanger && styles.danger, variant === 'outline' && styles.outline, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary || isDanger ? '#FFF' : colors.primary} size="small" />
      ) : (
        <>
          {icon && <Ionicons name={icon as any} size={16} color={isPrimary || isDanger ? '#FFF' : colors.primary} style={{ marginRight: 6 }} />}
          <Text style={[styles.text, (isPrimary || isDanger) && styles.textLight, variant === 'outline' && styles.textPrimary]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: radius.md },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
  disabled: { opacity: 0.5 },
  text: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  textLight: { color: '#FFF' },
  textPrimary: { color: colors.primary },
});
```

- [ ] Criar `src/components/Card.tsx`:
```typescript
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function Card({ children, style }: CardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
});
```

- [ ] Criar `src/components/ConfirmDialog.tsx`:
```typescript
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, radius } from '../theme/colors';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export default function ConfirmDialog({ visible, title, message, confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onCancel, destructive }: ConfirmDialogProps) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.btn, styles.cancel]} onPress={onCancel}>
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, destructive ? styles.destructive : styles.confirm]} onPress={onConfirm}>
              <Text style={styles.confirmText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  box: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, width: '80%' },
  title: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
  message: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.sm },
  btn: { flex: 1, paddingVertical: 12, borderRadius: radius.md, alignItems: 'center' },
  cancel: { backgroundColor: colors.surfaceMuted },
  confirm: { backgroundColor: colors.primary },
  destructive: { backgroundColor: colors.danger },
  cancelText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  confirmText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});
```

- [ ] Criar `src/components/EmptyState.tsx`:
```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme/colors';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
}

export default function EmptyState({ icon = 'inbox-outline', title, message }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon as any} size={48} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  title: { fontSize: 16, fontWeight: '600', color: colors.textSecondary, marginTop: spacing.md, textAlign: 'center' },
  message: { fontSize: 13, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },
});
```

- [ ] Criar `src/components/Input.tsx`:
```typescript
import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import { colors, spacing, radius } from '../theme/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  style?: ViewStyle;
}

export default function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={[styles.wrapper, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={colors.textMuted}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: '500', color: colors.textPrimary, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: colors.border,
    borderRadius: radius.md, padding: spacing.md,
    fontSize: 14, color: colors.textPrimary, backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.danger },
  error: { fontSize: 12, color: colors.danger, marginTop: 4 },
});
```

- [ ] Criar `src/components/LoadingSpinner.tsx`:
```typescript
import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme/colors';

interface LoadingSpinnerProps {
  message?: string;
}

export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      {message && <Text style={styles.text}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.surfaceAlt },
  text: { marginTop: spacing.md, fontSize: 14, color: colors.textSecondary },
});
```

- [ ] Stage dos componentes:
```bash
git add src/components/
```
Dev commita: `git commit -m "feat: add reusable components (Badge, Button, Card, ConfirmDialog, EmptyState, Input, LoadingSpinner)"`

---

## Task 4: AppContext e Banco de Dados

**Files:**
- Create: `src/context/AppContext.tsx`
- Create: `src/database/database.ts`

- [ ] Criar `src/context/AppContext.tsx`:
```typescript
import React, { createContext, useContext, useReducer, useCallback } from 'react';

interface AppState {
  refreshKey: number;
}

interface AppContextValue extends AppState {
  triggerRefresh: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const initialState: AppState = { refreshKey: 0 };

function reducer(state: AppState, action: { type: string }): AppState {
  switch (action.type) {
    case 'REFRESH': return { ...state, refreshKey: state.refreshKey + 1 };
    default: return state;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const triggerRefresh = useCallback(() => dispatch({ type: 'REFRESH' }), []);
  return (
    <AppContext.Provider value={{ ...state, triggerRefresh }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
```

- [ ] Criar `src/database/database.ts` (leia o original em `C:\Users\gabri\Desktop\projetos_facul\mobile\prova_2\skytaxi\src\database\database.js` e migre adicionando `import * as SQLite from 'expo-sqlite'` com tipagem correta):
```typescript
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
```

- [ ] Stage:
```bash
git add src/context/AppContext.tsx src/database/database.ts
```
Dev commita: `git commit -m "feat: add AppContext and database initialization"`

---

## Task 5: DAOs — Funcionário, Piloto, Administrativo, Carteira

**Files:**
- Create: `src/database/dao/funcionarioDAO.ts`
- Create: `src/database/dao/pilotoDAO.ts`
- Create: `src/database/dao/administrativoDAO.ts`
- Create: `src/database/dao/carteiraDAO.ts`

> Leia os originais JS em `C:\Users\gabri\Desktop\projetos_facul\mobile\prova_2\skytaxi\src\database\dao\` e migre adicionando tipos. O padrão é: funções exportadas e síncronas, retornam os tipos de `src/types/index.ts`.

- [ ] Criar `src/database/dao/funcionarioDAO.ts`:
```typescript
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
```

- [ ] Criar `src/database/dao/pilotoDAO.ts`:
```typescript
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
```

- [ ] Criar `src/database/dao/administrativoDAO.ts`:
```typescript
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
```

- [ ] Criar `src/database/dao/carteiraDAO.ts`:
```typescript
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
```

- [ ] Stage:
```bash
git add src/database/dao/funcionarioDAO.ts src/database/dao/pilotoDAO.ts src/database/dao/administrativoDAO.ts src/database/dao/carteiraDAO.ts
```
Dev commita: `git commit -m "feat: add DAOs for funcionario, piloto, administrativo, carteira"`

---

## Task 6: DAOs — Cliente, Dependente, Avião, Hangar, Serviço, Alocação

**Files:**
- Create: `src/database/dao/clienteDAO.ts`
- Create: `src/database/dao/dependenteDAO.ts`
- Create: `src/database/dao/aviaoDAO.ts`
- Create: `src/database/dao/hangarDAO.ts`
- Create: `src/database/dao/servicoDAO.ts`
- Create: `src/database/dao/alocacaoDAO.ts`

> Leia os originais JS em `C:\Users\gabri\Desktop\projetos_facul\mobile\prova_2\skytaxi\src\database\dao\` e migre para TypeScript seguindo o mesmo padrão dos DAOs da Task 5. Pontos de atenção:
> - `clienteDAO`: `buscarTodosComContagem()` retorna `Cliente[]` com campo `qtd_dependentes`
> - `aviaoDAO`: `buscarDisponiveis(data: string, hora: string)` filtra por data+hora exata com status != 'cancelado'
> - `hangarDAO`: `buscarComOcupacaoAtual()` retorna `Hangar[]` com `ocupacao_atual` e `vagas_livres`
> - `servicoDAO`: `buscarMaisSolicitados()` retorna `Servico[]` com `total_usos` ordenado DESC
> - `alocacaoDAO`: `criarAlocacao()` usa transação manual `BEGIN/COMMIT/ROLLBACK` via `execSync`

- [ ] Criar cada DAO seguindo o padrão: importar `db` de `'../database'`, importar tipos de `'../../types'`, funções síncronas puras com parâmetros tipados. Ler o arquivo JS original de referência para cada um.

- [ ] Criar `src/database/dao/clienteDAO.ts` (referência: `.../dao/clienteDAO.js`):
```typescript
import db from '../database';
import { Cliente, Dependente } from '../../types';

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
```

- [ ] Criar `src/database/dao/dependenteDAO.ts` (referência: `.../dao/dependenteDAO.js`):
```typescript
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
```

- [ ] Criar `src/database/dao/aviaoDAO.ts` (referência: `.../dao/aviaoDAO.js`):
```typescript
import db from '../database';
import { Aviao } from '../../types';

interface AviaoParams {
  identificacao: string;
  modelo: string;
  cap_minima?: number;
  cap_maxima?: number;
  hangar_id?: number;
}

export const inserirAviao = (params: AviaoParams): void => {
  db.runSync(
    `INSERT INTO aviao (identificacao, modelo, cap_minima, cap_maxima, hangar_id) VALUES (?, ?, ?, ?, ?)`,
    [params.identificacao, params.modelo, params.cap_minima || null, params.cap_maxima || null, params.hangar_id || null]
  );
};

export const atualizarAviao = (params: AviaoParams): void => {
  db.runSync(
    `UPDATE aviao SET modelo=?, cap_minima=?, cap_maxima=?, hangar_id=? WHERE identificacao=?`,
    [params.modelo, params.cap_minima || null, params.cap_maxima || null, params.hangar_id || null, params.identificacao]
  );
};

export const deletarAviao = (identificacao: string): void => {
  db.runSync('DELETE FROM aviao WHERE identificacao=?', [identificacao]);
};

export const buscarTodos = (): Aviao[] => {
  return db.getAllSync<Aviao>(`
    SELECT a.*, h.localizacao AS hangar_localizacao
    FROM aviao a LEFT JOIN hangar h ON a.hangar_id = h.id ORDER BY a.identificacao
  `);
};

export const buscarPorIdentificacao = (identificacao: string): Aviao | null => {
  return db.getFirstSync<Aviao>(`
    SELECT a.*, h.localizacao AS hangar_localizacao
    FROM aviao a LEFT JOIN hangar h ON a.hangar_id = h.id WHERE a.identificacao=?
  `, [identificacao]) ?? null;
};

export const buscarPorHangar = (hangarId: number): Aviao[] => {
  return db.getAllSync<Aviao>('SELECT * FROM aviao WHERE hangar_id=? ORDER BY identificacao', [hangarId]);
};

export const buscarDisponiveis = (data: string, hora: string): Aviao[] => {
  return db.getAllSync<Aviao>(`
    SELECT * FROM aviao WHERE identificacao NOT IN (
      SELECT aviao_id FROM alocacao WHERE data_partida=? AND hora_partida=? AND status != 'cancelado'
    ) ORDER BY identificacao
  `, [data, hora]);
};
```

- [ ] Criar `src/database/dao/hangarDAO.ts` (referência: `.../dao/hangarDAO.js`):
```typescript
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
```

- [ ] Criar `src/database/dao/servicoDAO.ts` (referência: `.../dao/servicoDAO.js`):
```typescript
import db from '../database';
import { Servico } from '../../types';

export const buscarTodos = (): Servico[] => {
  return db.getAllSync<Servico>('SELECT * FROM servico ORDER BY nome');
};

export const buscarMaisSolicitados = (): Servico[] => {
  return db.getAllSync<Servico>(`
    SELECT s.codigo, s.nome, COUNT(als.alocacao_id) AS total_usos
    FROM servico s LEFT JOIN alocacao_servico als ON s.codigo = als.servico_codigo
    GROUP BY s.codigo ORDER BY total_usos DESC
  `);
};
```

- [ ] Criar `src/database/dao/alocacaoDAO.ts` (referência: `.../dao/alocacaoDAO.js`):
```typescript
import db from '../database';
import { Alocacao, CriarAlocacaoParams, Servico } from '../../types';

export const criarAlocacao = (params: CriarAlocacaoParams): number => {
  db.execSync('BEGIN');
  try {
    const result = db.runSync(
      `INSERT INTO alocacao (cidade_destino, data_partida, hora_partida, status, cliente_cpf, aviao_id, atendente_matricula, piloto_matricula)
       VALUES (?, ?, ?, 'agendado', ?, ?, ?, ?)`,
      [params.cidade_destino, params.data_partida, params.hora_partida, params.cliente_cpf, params.aviao_id, params.atendente_matricula, params.piloto_matricula]
    );
    const id = result.lastInsertRowId;
    params.servicos.forEach((codigo) => {
      db.runSync('INSERT INTO alocacao_servico (alocacao_id, servico_codigo) VALUES (?, ?)', [id, codigo]);
    });
    db.execSync('COMMIT');
    return id;
  } catch (e) {
    db.execSync('ROLLBACK');
    throw e;
  }
};

export const buscarTodas = (): Alocacao[] => {
  return db.getAllSync<Alocacao>(`
    SELECT al.*, c.nome AS cliente_nome, fp.nome AS piloto_nome, fa.nome AS atendente_nome, av.modelo AS aviao_modelo
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    ORDER BY al.data_partida DESC, al.hora_partida DESC
  `);
};

export const buscarPorId = (id: number): Alocacao | null => {
  return db.getFirstSync<Alocacao>(`
    SELECT al.*, c.nome AS cliente_nome, fp.nome AS piloto_nome, fa.nome AS atendente_nome,
           av.modelo AS aviao_modelo, av.cap_minima, av.cap_maxima, h.localizacao AS hangar_localizacao
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao
    LEFT JOIN hangar h ON av.hangar_id = h.id
    WHERE al.id = ?
  `, [id]) ?? null;
};

export const buscarPorCliente = (clienteCpf: string): Alocacao[] => {
  return db.getAllSync<Alocacao>(`
    SELECT al.*, av.modelo AS aviao_modelo FROM alocacao al
    JOIN aviao av ON al.aviao_id = av.identificacao WHERE al.cliente_cpf=? ORDER BY al.data_partida DESC
  `, [clienteCpf]);
};

export const buscarServicosDeAlocacao = (alocacaoId: number): Servico[] => {
  return db.getAllSync<Servico>(`
    SELECT s.codigo, s.nome FROM alocacao_servico als
    INNER JOIN servico s ON als.servico_codigo = s.codigo WHERE als.alocacao_id=? ORDER BY s.nome
  `, [alocacaoId]);
};

export const cancelarAlocacao = (id: number): void => {
  db.runSync("UPDATE alocacao SET status='cancelado' WHERE id=?", [id]);
};

export const concluirAlocacao = (id: number): void => {
  db.runSync("UPDATE alocacao SET status='concluido' WHERE id=?", [id]);
};

export const deletarAlocacao = (id: number): void => {
  db.runSync('DELETE FROM alocacao WHERE id=?', [id]);
};

export const consultaPilotoAtendentePorAlocacao = (): any[] => {
  return db.getAllSync(`
    SELECT al.id, al.cidade_destino, al.data_partida, al.hora_partida, al.status,
           c.nome AS cliente, fp.nome AS piloto, fa.nome AS atendente, av.modelo AS aviao
    FROM alocacao al
    JOIN cliente c ON al.cliente_cpf = c.cpf
    JOIN funcionario fp ON al.piloto_matricula = fp.matricula
    JOIN funcionario fa ON al.atendente_matricula = fa.matricula
    JOIN aviao av ON al.aviao_id = av.identificacao ORDER BY al.data_partida DESC
  `);
};
```

- [ ] Stage:
```bash
git add src/database/dao/
```
Dev commita: `git commit -m "feat: add remaining DAOs (cliente, dependente, aviao, hangar, servico, alocacao)"`

---

## Task 7: Navegação e App.tsx

**Files:**
- Create: `src/navigation/AppNavigator.tsx`
- Create: `App.tsx`

- [ ] Criar `src/navigation/AppNavigator.tsx` com PlaceholderScreen para os domínios de Marcelo e Pedro. Quando Marcelo e Pedro terminarem seus PRs, cada um atualizará as linhas de import do seu domínio:
```typescript
import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

// Funcionários (Gabriel)
import FuncionarioListScreen from '../screens/funcionarios/FuncionarioListScreen';
import FuncionarioFormScreen from '../screens/funcionarios/FuncionarioFormScreen';
import FuncionarioDetailScreen from '../screens/funcionarios/FuncionarioDetailScreen';
import CarteiraScreen from '../screens/funcionarios/CarteiraScreen';

// Placeholders — Marcelo substituirá por imports reais no seu PR
const AlocacaoListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Alocações (em breve)</Text></View>;
const AlocacaoFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Nova Alocação (em breve)</Text></View>;
const AlocacaoDetailScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Detalhe (em breve)</Text></View>;
const ClienteListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Clientes (em breve)</Text></View>;
const ClienteFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Cliente Form (em breve)</Text></View>;
const ClienteDetailScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Cliente Detalhe (em breve)</Text></View>;
const DependenteFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Dependente (em breve)</Text></View>;

// Placeholders — Pedro substituirá por imports reais no seu PR
const HangarListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Hangares (em breve)</Text></View>;
const HangarFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Hangar Form (em breve)</Text></View>;
const AviaoListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Aviões (em breve)</Text></View>;
const AviaoFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Avião Form (em breve)</Text></View>;
const ServicoListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Serviços (em breve)</Text></View>;
const RelatorioScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Relatórios (em breve)</Text></View>;

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const defaultStackOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: '#FFF',
  headerTitleStyle: { fontWeight: '600' as const },
};

function FuncionariosStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="FuncionarioList" component={FuncionarioListScreen} options={{ title: 'Funcionários' }} />
      <Stack.Screen name="FuncionarioForm" component={FuncionarioFormScreen} options={{ title: 'Cadastro' }} />
      <Stack.Screen name="FuncionarioDetail" component={FuncionarioDetailScreen} options={{ title: 'Detalhes' }} />
      <Stack.Screen name="Carteira" component={CarteiraScreen} options={{ title: 'Carteira de Piloto' }} />
    </Stack.Navigator>
  );
}

function FrotaStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="HangarList" component={HangarListScreen} options={{ title: 'Hangares' }} />
      <Stack.Screen name="HangarForm" component={HangarFormScreen} options={{ title: 'Hangar' }} />
      <Stack.Screen name="AviaoList" component={AviaoListScreen} options={{ title: 'Aviões' }} />
      <Stack.Screen name="AviaoForm" component={AviaoFormScreen} options={{ title: 'Avião' }} />
    </Stack.Navigator>
  );
}

function AlocacoesStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="AlocacaoList" component={AlocacaoListScreen} options={{ title: 'Alocações' }} />
      <Stack.Screen name="AlocacaoForm" component={AlocacaoFormScreen} options={{ title: 'Nova Alocação' }} />
      <Stack.Screen name="AlocacaoDetail" component={AlocacaoDetailScreen} options={{ title: 'Detalhes' }} />
    </Stack.Navigator>
  );
}

function ClientesStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="ClienteList" component={ClienteListScreen} options={{ title: 'Clientes' }} />
      <Stack.Screen name="ClienteForm" component={ClienteFormScreen} options={{ title: 'Cadastro' }} />
      <Stack.Screen name="ClienteDetail" component={ClienteDetailScreen} options={{ title: 'Detalhes' }} />
      <Stack.Screen name="DependenteForm" component={DependenteFormScreen} options={{ title: 'Dependente' }} />
    </Stack.Navigator>
  );
}

function MaisStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="ServicoList" component={ServicoListScreen} options={{ title: 'Serviços Extras' }} />
      <Stack.Screen name="Relatorio" component={RelatorioScreen} options={{ title: 'Relatórios' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, paddingTop: 6 },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '500' as const },
          tabBarIcon: ({ color, size }) => {
            const map: Record<string, string> = {
              FuncionariosTab: 'people-outline', FrotaTab: 'airplane-outline',
              AlocacoesTab: 'calendar-outline', ClientesTab: 'person-circle-outline', MaisTab: 'apps-outline',
            };
            return <Ionicons name={(map[route.name] || 'help') as any} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="FuncionariosTab" component={FuncionariosStack} options={{ title: 'Equipe' }} />
        <Tab.Screen name="FrotaTab" component={FrotaStack} options={{ title: 'Frota' }} />
        <Tab.Screen name="AlocacoesTab" component={AlocacoesStack} options={{ title: 'Voos' }} />
        <Tab.Screen name="ClientesTab" component={ClientesStack} options={{ title: 'Clientes' }} />
        <Tab.Screen name="MaisTab" component={MaisStack} options={{ title: 'Mais' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

- [ ] Criar `App.tsx`:
```typescript
import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { initDatabase, seedDatabase } from './src/database/database';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/theme/colors';

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      initDatabase();
      seedDatabase();
      setReady(true);
    } catch (e: any) {
      console.error('Erro ao inicializar o banco:', e);
      setError(e.message);
    }
  }, []);

  if (error) return (
    <View style={styles.center}>
      <Text style={styles.errorText}>Erro ao iniciar: {error}</Text>
    </View>
  );

  if (!ready) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>Carregando SkyTaxi...</Text>
    </View>
  );

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background, padding: 20 },
  loadingText: { marginTop: 16, color: colors.textSecondary, fontSize: 14 },
  errorText: { color: colors.danger, fontSize: 14, textAlign: 'center' },
});
```

- [ ] Rodar o app para verificar que o scaffold funciona:
```bash
npm start
```
Esperado: App abre com BottomTab de 5 abas, aba Equipe mostra lista de funcionários (vazia). Abas Frota/Voos/Clientes/Mais mostram placeholders "em breve".

- [ ] Stage:
```bash
git add src/navigation/AppNavigator.tsx App.tsx
```
Dev commita: `git commit -m "feat: add navigation and App bootstrap"`

---

## Task 8: Telas de Funcionários

**Files:**
- Create: `src/screens/funcionarios/FuncionarioListScreen.tsx`
- Create: `src/screens/funcionarios/FuncionarioFormScreen.tsx`
- Create: `src/screens/funcionarios/FuncionarioDetailScreen.tsx`
- Create: `src/screens/funcionarios/CarteiraScreen.tsx`

> Leia os originais JS em `C:\Users\gabri\Desktop\projetos_facul\mobile\prova_2\skytaxi\src\screens\funcionarios\` e migre para TypeScript. Pontos de atenção:
> - Tipar props de navegação: `NativeStackScreenProps<RootStackParamList, 'ScreenName'>`
> - `useApp()` retorna `{ refreshKey: number; triggerRefresh: () => void }`
> - `react-hook-form`: `useForm<FormData>()` com interface local para o formulário
> - `administrativo.idiomas` é `string[]` — serializado como JSON no DAO, já parseado na leitura

- [ ] Criar `src/screens/funcionarios/FuncionarioListScreen.tsx`. Migrar o original JS adicionando:
  - Import de `Funcionario` de `'../../types'`
  - Estado: `const [funcionarios, setFuncionarios] = useState<Funcionario[]>([])`
  - Props de navegação: `({ navigation }: any)` (usar `any` para simplificar a tipagem de navegação)
  - Usar `useApp()` para `refreshKey` no `useEffect`

- [ ] Criar `src/screens/funcionarios/FuncionarioFormScreen.tsx`. Migrar o original JS adicionando:
  - Interface local do formulário:
    ```typescript
    interface FuncionarioFormData {
      matricula: string;
      nome: string;
      telefone?: string;
      rua?: string;
      numero?: string;
      bairro?: string;
      tipo: 'piloto' | 'administrativo';
      horas_voo?: string;
      formacao?: string;
      coordenador_matricula?: string;
      idiomas?: string;
    }
    ```
  - `const { control, handleSubmit, watch, formState: { errors } } = useForm<FuncionarioFormData>()`

- [ ] Criar `src/screens/funcionarios/FuncionarioDetailScreen.tsx`. Migrar o original JS adicionando:
  - Estado: `const [funcionario, setFuncionario] = useState<Funcionario | null>(null)`
  - Estado: `const [carteira, setCarteira] = useState<Carteira | null>(null)` (se piloto)

- [ ] Criar `src/screens/funcionarios/CarteiraScreen.tsx`. Migrar o original JS adicionando:
  - Interface local:
    ```typescript
    interface CarteiraFormData {
      numero: string;
      data_expedicao?: string;
      orgao_expedidor?: string;
    }
    ```

- [ ] Rodar o app e testar o fluxo completo de Funcionários: criar piloto, criar administrativo, ver detalhes, editar carteira.

- [ ] Stage:
```bash
git add src/screens/funcionarios/
```
Dev commita: `git commit -m "feat: add funcionarios screens (List, Form, Detail, Carteira)"`

---

## Task 9: CLAUDE.md e Guides por Dev

**Files:**
- Create: `CLAUDE.md`
- Create: `docs/claude/gabriel.md`
- Create: `docs/claude/marcelo.md`
- Create: `docs/claude/pedro.md`

- [ ] Criar `CLAUDE.md` na raiz:
```markdown
# CLAUDE.md

Este arquivo guia o Claude Code neste repositório.

## Comandos

```bash
npm start
npm run android
npm run ios
```

## REGRA DE COMMITS — OBRIGATÓRIO

**Nunca execute `git commit`.** Sempre use `git add <arquivo>` nos arquivos do seu escopo e informe o dev para commitar manualmente. O dev sempre commita para garantir autoria correta no histórico.

## Antes de Qualquer Trabalho

Leia o seu guide individual em `docs/claude/<seu-dev>.md` para entender seu escopo exato.

## Arquitetura

React Native (Expo SDK 54) + TypeScript + expo-sqlite local. Sem backend.

### Camadas
- `App.tsx` → bootstrap: initDatabase → seedDatabase → render
- `src/types/index.ts` → interfaces de todas as entidades
- `src/database/database.ts` → initDatabase, seedDatabase, resetDatabase
- `src/database/dao/` → um .ts por entidade, funções síncronas puras
- `src/context/AppContext.tsx` → refreshKey global (triggerRefresh após mutações)
- `src/navigation/AppNavigator.tsx` → BottomTab 5 stacks
- `src/screens/` → por domínio (funcionarios, alocacoes, clientes, frota, servicos, relatorios)
- `src/components/` → Badge, Button, Card, ConfirmDialog, EmptyState, Input, LoadingSpinner
- `src/theme/colors.ts` → colors, spacing, radius, typography

### Modelo de Dados (SQLite)
- `funcionario` → pai de `piloto` e `administrativo` (campo `tipo` CHECK)
- `piloto` → auto-referência `coordenador_matricula`
- `carteira` → 1:1 com `piloto`
- `cliente` → tem `dependente` (cascade delete)
- `hangar` → contém `aviao`
- `alocacao` → liga cliente + avião + atendente + piloto; status: agendado|concluido|cancelado
- `alocacao_servico` → N:M entre alocacao e servico
- `administrativo.idiomas` → JSON string, sempre JSON.parse/stringify
- Transações multi-step: `db.execSync('BEGIN')` / `COMMIT` / `ROLLBACK`

### Padrão de Telas
List → Form → Detail. Após mutação: chamar `triggerRefresh()` do `useApp()`.
AlocacaoFormScreen é exceção: wizard de 5 passos (estado `passo: 1–5`).
RelatorioScreen usa `useFocusEffect` em vez de refreshKey.

### TypeScript
- `strict: false` no tsconfig
- Interfaces em `src/types/index.ts`
- Props de navegação: `({ navigation }: any)` para simplificar
- DAOs: parâmetros e retornos tipados com interfaces de `src/types/index.ts`
```

- [ ] Criar `docs/claude/gabriel.md`:
```markdown
# Guide Claude — Gabriel Vitor (Dev Principal)

## Escopo
Gabriel é o dev principal. Pode criar e editar qualquer arquivo do projeto.

## Branch
`feature/gabriel-base` → PR para `main`

## Ordem de Entrega
1. Scaffold + tsconfig
2. Tema + utils + types
3. Componentes
4. AppContext + database.ts
5. Todos os DAOs
6. AppNavigator (com placeholders)
7. App.tsx
8. Telas de Funcionários
9. CLAUDE.md + docs/claude/*.md guides

## Ao Terminar
Abrir PR para `main` e avisar Marcelo e Pedro para puxar a `main` atualizada antes de criar suas branches.
```

- [ ] Criar `docs/claude/marcelo.md` com escopo de Marcelo + código de referência das telas que ele vai implementar. Incluir o conteúdo original das telas JS como seção "Referência de Implementação":
```markdown
# Guide Claude — Marcelo (Backend + Frontend Alocações e Clientes)

## Escopo Restrito
Marcelo trabalha SOMENTE nos seguintes arquivos:
- `src/screens/alocacoes/AlocacaoListScreen.tsx` (criar)
- `src/screens/alocacoes/AlocacaoFormScreen.tsx` (criar)
- `src/screens/alocacoes/AlocacaoDetailScreen.tsx` (criar)
- `src/screens/clientes/ClienteListScreen.tsx` (criar)
- `src/screens/clientes/ClienteFormScreen.tsx` (criar)
- `src/screens/clientes/ClienteDetailScreen.tsx` (criar)
- `src/screens/clientes/DependenteFormScreen.tsx` (criar)
- `src/navigation/AppNavigator.tsx` (apenas substituir as linhas de import/placeholder dos domínios alocacoes e clientes)

**NUNCA editar:** qualquer outro arquivo do projeto.

## Branch
`feature/marcelo-domains` — criada a partir da `main` APÓS o PR do Gabriel estar mergeado.

## Pré-requisito
Antes de começar, verificar:
```bash
git log --oneline main | head -5
```
Deve mostrar commits do Gabriel. Se não mostrar, esperar o PR do Gabriel ser mergeado.

## DAOs Disponíveis (leitura, nunca editar)
- `src/database/dao/alocacaoDAO.ts` — criarAlocacao, buscarTodas, buscarPorId, cancelarAlocacao, concluirAlocacao, deletarAlocacao, buscarServicosDeAlocacao
- `src/database/dao/clienteDAO.ts` — inserirCliente, atualizarCliente, deletarCliente, buscarTodos, buscarPorCpf
- `src/database/dao/dependenteDAO.ts` — inserirDependente, deletarDependente, buscarPorCliente
- `src/database/dao/aviaoDAO.ts` — buscarDisponiveis(data, hora)
- `src/database/dao/funcionarioDAO.ts` — buscarPilotos, buscarAdministrativos
- `src/database/dao/servicoDAO.ts` — buscarTodos

## Padrões a Seguir
- Importar tipos de `src/types/index.ts`
- Chamar `triggerRefresh()` após toda mutação
- AlocacaoFormScreen: wizard de 5 passos com estado `passo: 1–5`
- Props de navegação: `({ navigation, route }: any)`

## Referência de Implementação
[Gabriel irá adicionar aqui o código original JS de cada tela após concluir a base]
```

- [ ] Criar `docs/claude/pedro.md` com escopo de Pedro:
```markdown
# Guide Claude — Pedro (Frontend Frota, Serviços e Relatórios)

## Escopo Restrito
Pedro trabalha SOMENTE nos seguintes arquivos:
- `src/screens/frota/HangarListScreen.tsx` (criar)
- `src/screens/frota/HangarFormScreen.tsx` (criar)
- `src/screens/frota/AviaoListScreen.tsx` (criar)
- `src/screens/frota/AviaoFormScreen.tsx` (criar)
- `src/screens/servicos/ServicoListScreen.tsx` (criar)
- `src/screens/relatorios/RelatorioScreen.tsx` (criar)
- `src/navigation/AppNavigator.tsx` (apenas substituir as linhas de import/placeholder dos domínios frota, servicos e relatorios)

**NUNCA editar:** qualquer outro arquivo do projeto.

## Branch
`feature/pedro-domains` — criada a partir da `main` APÓS o PR do Gabriel estar mergeado.

## Pré-requisito
Antes de começar, verificar:
```bash
git log --oneline main | head -5
```
Deve mostrar commits do Gabriel. Se não mostrar, esperar o PR do Gabriel ser mergeado.

## DAOs Disponíveis (leitura, nunca editar)
- `src/database/dao/hangarDAO.ts` — inserirHangar, atualizarHangar, deletarHangar, buscarTodos, buscarComOcupacaoAtual
- `src/database/dao/aviaoDAO.ts` — inserirAviao, atualizarAviao, deletarAviao, buscarTodos, buscarPorHangar
- `src/database/dao/servicoDAO.ts` — buscarTodos, buscarMaisSolicitados
- `src/database/dao/clienteDAO.ts` — buscarTodosComContagem (para Q1 do relatório)
- `src/database/dao/pilotoDAO.ts` — buscarTodosComCoordenador (para Q2 do relatório)
- `src/database/dao/alocacaoDAO.ts` — consultaPilotoAtendentePorAlocacao (para Q4 do relatório)
- `src/database/dao/hangarDAO.ts` — buscarComOcupacaoAtual (para Q5 do relatório)

## Padrões a Seguir
- Importar tipos de `src/types/index.ts`
- Chamar `triggerRefresh()` após toda mutação
- RelatorioScreen: usar `useFocusEffect` (não refreshKey) — 5 consultas Q1-Q5 fixas
- Frota: HangarList navega para AviaoList (com hangar selecionado via route.params)
- Props de navegação: `({ navigation, route }: any)`

## Referência de Implementação
[Gabriel irá adicionar aqui o código original JS de cada tela após concluir a base]
```

- [ ] Após criar os guides, Gabriel deve abrir o original JS de cada tela de Marcelo e Pedro e colar o código dentro da seção "Referência de Implementação" de cada guide. Isso garante que Marcelo e Pedro tenham a referência completa sem precisar acessar o repo original.

- [ ] Stage:
```bash
git add CLAUDE.md docs/claude/gabriel.md docs/claude/marcelo.md docs/claude/pedro.md
```
Dev commita: `git commit -m "docs: add CLAUDE.md and per-dev Claude guides"`

---

## Task 10: Abrir PR e Verificação Final

- [ ] Verificar que o app roda sem erros com todas as telas de Funcionários funcionando:
```bash
npm start
```

- [ ] Verificar que o TypeScript compila sem erros:
```bash
npx tsc --noEmit
```
Corrigir qualquer erro de tipo antes de continuar.

- [ ] Push da branch:
```bash
git push origin feature/gabriel-base
```

- [ ] Abrir PR no GitHub: `feature/gabriel-base` → `main` com título: `feat: base completa - scaffold TS, DAOs, componentes e telas de Funcionários`

- [ ] Avisar Marcelo e Pedro para puxar a `main` após o PR ser mergeado.
