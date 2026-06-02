# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## REGRA CRÍTICA — COMMITS

**Nunca execute `git commit`.** Sempre use `git add <arquivo>` nos arquivos do seu escopo e informe o dev para commitar manualmente. O dev sempre commita para garantir autoria correta no histórico (avaliação acadêmica).

## Antes de qualquer trabalho

Leia o seu guide individual em `docs/claude/<seu-dev>.md` para entender seu escopo exato.

## Commands

```bash
npm start               # expo start
npm run android
npm run ios
npm run web
npx tsc --noEmit        # verificar erros de TypeScript sem compilar
```

Não há testes automatizados nem linter configurado.

## Estado Atual do Repositório

O repositório foi inicializado como template Expo SDK 56 com expo-router. **O código de produção ainda não foi criado.** O plano de implementação completo está em `docs/superpowers/plans/2026-06-01-gabriel-base.md` e o design spec em `docs/superpowers/specs/2026-06-01-skytaxi-ts-migration-design.md`.

A implementação vai **remover o expo-router** e usar `App.tsx` com `@react-navigation/native` + `createBottomTabNavigator`, conforme o plano.

> **ATENÇÃO:** O Expo mudou significativamente. Antes de escrever qualquer código, leia a documentação versionada em `https://docs.expo.dev/versions/v56.0.0/`.

## Architecture (Target)

**SkyTaxi** é um app React Native (Expo SDK 56) + TypeScript para gestão de táxi aéreo. Toda a persistência é local via `expo-sqlite` com API síncrona — não há backend.

### Camadas

```
App.tsx                        → bootstrap: initDatabase → seedDatabase → render
src/types/index.ts             → interfaces de todas as entidades
src/database/database.ts       → initDatabase, seedDatabase, resetDatabase
src/database/dao/              → um .ts por entidade, funções síncronas puras
src/context/AppContext.tsx     → refreshKey global via useReducer (triggerRefresh após mutações)
src/navigation/AppNavigator.tsx → BottomTab com 5 stacks (Equipe, Frota, Voos, Clientes, Mais)
src/screens/                   → por domínio: funcionarios, frota, alocacoes, clientes, servicos, relatorios
src/components/                → Badge, Button, Card, ConfirmDialog, EmptyState, Input, LoadingSpinner
src/theme/colors.ts            → tokens de design: colors, spacing, radius, typography
src/utils/                     → cpfValidator.ts, formatters.ts (date-fns + ptBR)
```

### Modelo de dados (SQLite)

- `funcionario` → pai de `piloto` e `administrativo` (herança por tabelas separadas, `tipo` CHECK)
- `piloto` → auto-referência `coordenador_matricula` (hierarquia de pilotos)
- `carteira` → 1:1 com `piloto`
- `cliente` → tem `dependente` (entidade fraca, cascade delete)
- `hangar` → contém `aviao`
- `alocacao` → liga cliente + avião + atendente (administrativo) + piloto; status: `agendado | concluido | cancelado`
- `alocacao_servico` → N:M entre `alocacao` e `servico`
- Foreign keys precisam de `PRAGMA foreign_keys = ON` — habilitado em `initDatabase()`

**Gotcha:** `administrativo.idiomas` é armazenado como string JSON. Sempre use `JSON.parse`/`JSON.stringify` ao ler/gravar.

### API expo-sqlite (síncrona)

```ts
db.execSync('SQL')              // DDL e transações
db.runSync('SQL', [params])     // INSERT / UPDATE / DELETE
db.getAllSync<T>('SQL', [])     // SELECT múltiplas linhas
db.getFirstSync<T>('SQL', [])  // SELECT uma linha (retorna null se não encontrar)
```

### Transações em DAOs multi-step

A API síncrona não expõe `.transaction()`. Use `execSync` manualmente:

```ts
db.execSync('BEGIN');
try {
  // db.runSync calls...
  db.execSync('COMMIT');
} catch (e) {
  db.execSync('ROLLBACK');
  throw e;
}
```

### Padrões de tela

Cada domínio segue o padrão **List → Form → Detail**. Após mutação (insert/update/delete): chamar `triggerRefresh()` do `useApp()`, o que incrementa `refreshKey` e força o `useEffect` das listas a recarregar.

**Exceção:** `RelatorioScreen` usa `useFocusEffect` (de `@react-navigation/native`) em vez de `refreshKey`.

**Exceção:** `AlocacaoFormScreen` é um wizard de 5 passos (estado `passo: 1–5`): dados do voo → aeronave → equipe → serviços extras → confirmação.

### TypeScript

- `strict: false` no `tsconfig.json`
- Interfaces em `src/types/index.ts` — DAOs importam e retornam esses tipos
- Props de navegação: `({ navigation, route }: any)` para simplificar
- `any` é permitido pontualmente em adaptadores de terceiros (ex: `react-hook-form` + `react-native-mask-input`)

### Formulários

`react-hook-form` + `react-native-mask-input` para CPF/telefone. Datas e horas usam `@react-native-community/datetimepicker`.

### Internacionalização

Todo o app está em português (pt-BR). `date-fns` usa `ptBR` locale. Datas armazenadas como `YYYY-MM-DD` (ISO).

### RelatorioScreen — 5 consultas SQL fixas (requisito acadêmico)

Q1: clientes com dependentes | Q2: pilotos com coordenadores | Q3: ranking de serviços | Q4: piloto+atendente por alocação | Q5: ocupação de hangares.

### Divisão de trabalho por dev

- **Gabriel** (`feature/gabriel-base`): fundação completa — scaffold, tipos, banco, DAOs, componentes, contexto, navegação, telas de `funcionarios/`
- **Marcelo** (`feature/marcelo-domains`): telas de `alocacoes/` e `clientes/` (após PR do Gabriel na main)
- **Pedro** (`feature/pedro-domains`): telas de `frota/`, `servicos/` e `relatorios/` (após PR do Gabriel na main)

Marcelo e Pedro nunca editam arquivos fora do seu domínio, exceto os imports correspondentes em `AppNavigator.tsx`.

### Referência do projeto original

O projeto original em JavaScript está em `C:\Users\gabri\Desktop\projetos_facul\mobile\prova_2\skytaxi\`. Leia os arquivos originais para entender a lógica antes de migrar para TypeScript.
