# SkyTaxi TypeScript Migration — Design Spec

**Data:** 2026-06-01  
**Projeto:** skytaxi-ts (novo repositório)  
**Devs:** Gabriel Vitor (principal), Marcelo, Pedro

---

## Contexto

O projeto SkyTaxi existe como app React Native (Expo SDK 54) com expo-sqlite local. O objetivo é reproduzir o projeto em um novo repositório com TypeScript, melhor organização, e desenvolvimento paralelo entre 3 devs universitários — cada um com sua própria instância de Claude Code como assistente.

**O que muda:** JavaScript → TypeScript, estrutura de pastas mais organizada, guides de Claude por dev.  
**O que não muda:** expo-sqlite local (sem backend), todas as telas, modelo de dados, lógica de negócio.

---

## 1. Estrutura do Repositório

```
skytaxi-ts/
├── App.tsx
├── app.json
├── tsconfig.json
├── babel.config.js
├── CLAUDE.md                        ← contexto compartilhado + regra de commits
├── src/
│   ├── types/
│   │   └── index.ts                 ← interfaces de todas as entidades do banco
│   ├── database/
│   │   ├── database.ts              ← initDatabase, seedDatabase, resetDatabase
│   │   └── dao/
│   │       ├── funcionarioDAO.ts
│   │       ├── pilotoDAO.ts
│   │       ├── administrativoDAO.ts
│   │       ├── carteiraDAO.ts
│   │       ├── clienteDAO.ts
│   │       ├── dependenteDAO.ts
│   │       ├── aviaoDAO.ts
│   │       ├── hangarDAO.ts
│   │       ├── servicoDAO.ts
│   │       └── alocacaoDAO.ts
│   ├── context/
│   │   └── AppContext.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── screens/
│   │   ├── funcionarios/            ← Gabriel
│   │   │   ├── FuncionarioListScreen.tsx
│   │   │   ├── FuncionarioFormScreen.tsx
│   │   │   ├── FuncionarioDetailScreen.tsx
│   │   │   └── CarteiraScreen.tsx
│   │   ├── alocacoes/               ← Marcelo
│   │   │   ├── AlocacaoListScreen.tsx
│   │   │   ├── AlocacaoFormScreen.tsx
│   │   │   └── AlocacaoDetailScreen.tsx
│   │   ├── clientes/                ← Marcelo
│   │   │   ├── ClienteListScreen.tsx
│   │   │   ├── ClienteFormScreen.tsx
│   │   │   ├── ClienteDetailScreen.tsx
│   │   │   └── DependenteFormScreen.tsx
│   │   ├── frota/                   ← Pedro
│   │   │   ├── HangarListScreen.tsx
│   │   │   ├── HangarFormScreen.tsx
│   │   │   ├── AviaoListScreen.tsx
│   │   │   └── AviaoFormScreen.tsx
│   │   ├── servicos/                ← Pedro
│   │   │   └── ServicoListScreen.tsx
│   │   └── relatorios/              ← Pedro
│   │       └── RelatorioScreen.tsx
│   ├── components/
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Input.tsx
│   │   └── LoadingSpinner.tsx
│   ├── theme/
│   │   └── colors.ts
│   └── utils/
│       ├── cpfValidator.ts
│       └── formatters.ts
└── docs/
    └── claude/
        ├── gabriel.md               ← guide de escopo para Claude do Gabriel
        ├── marcelo.md               ← guide de escopo para Claude do Marcelo
        └── pedro.md                 ← guide de escopo para Claude do Pedro
```

---

## 2. TypeScript

- **`tsconfig.json`:** `strict: false` para não travar a migração. `jsx: "react-native"`, `moduleResolution: "bundler"`.
- **`src/types/index.ts`:** Interfaces para todas as entidades: `Funcionario`, `Piloto`, `Administrativo`, `Carteira`, `Cliente`, `Dependente`, `Hangar`, `Aviao`, `Servico`, `Alocacao`, `AlocacaoServico`. DAOs retornam e recebem esses tipos.
- **Componentes:** Props tipadas com interfaces locais em cada arquivo.
- **Não exigir tipos em 100% do código** — `any` é permitido pontualmente em adaptadores de terceiros (ex: `react-hook-form` com `react-native-mask-input`).

---

## 3. Divisão de Trabalho

### Gabriel — `feature/gabriel-base` (executar primeiro)

**Entrega:** fundação completa que Marcelo e Pedro consomem sem precisar tocar.

| Área | Arquivos |
|------|----------|
| Scaffold | `App.tsx`, `tsconfig.json`, `babel.config.js`, `app.json` |
| Tema + utils | `src/theme/colors.ts`, `src/utils/cpfValidator.ts`, `src/utils/formatters.ts` |
| Tipos | `src/types/index.ts` — todas as interfaces |
| Contexto + Navegação | `src/context/AppContext.tsx`, `src/navigation/AppNavigator.tsx` (tabs completas com todos os imports já apontando para os paths corretos; enquanto as telas de Marcelo/Pedro não existirem, usar um `PlaceholderScreen` local inline — quando cada dev criar suas telas, atualiza o import correspondente no AppNavigator como parte do seu PR) |
| Componentes | Todos os 7 em `src/components/` |
| Banco | `src/database/database.ts` — `initDatabase`, `seedDatabase`, `resetDatabase` |
| DAOs | Todos os 10 DAOs em `src/database/dao/` |
| Telas Funcionários | `FuncionarioListScreen`, `FuncionarioFormScreen`, `FuncionarioDetailScreen`, `CarteiraScreen` |
| Docs Claude | `CLAUDE.md`, `docs/claude/gabriel.md`, `docs/claude/marcelo.md`, `docs/claude/pedro.md` |

**Ao terminar:** abre PR → main, avisa Marcelo e Pedro para puxar a main atualizada.

### Marcelo — `feature/marcelo-domains`

**Pré-requisito:** PR do Gabriel mergeado na `main`. Abre branch a partir da `main` atualizada.

**Entrega:**

| Área | Arquivos |
|------|----------|
| Telas Alocações | `AlocacaoListScreen.tsx`, `AlocacaoFormScreen.tsx` (wizard 5 passos), `AlocacaoDetailScreen.tsx` |
| Telas Clientes | `ClienteListScreen.tsx`, `ClienteFormScreen.tsx`, `ClienteDetailScreen.tsx`, `DependenteFormScreen.tsx` |

**Restrição:** lê DAOs e types livremente, mas **nunca edita** arquivos fora de `src/screens/alocacoes/`, `src/screens/clientes/` e a linha de import correspondente em `src/navigation/AppNavigator.tsx`.

### Pedro — `feature/pedro-domains`

**Pré-requisito:** PR do Gabriel mergeado na `main`. Abre branch a partir da `main` atualizada.

**Entrega:**

| Área | Arquivos |
|------|----------|
| Telas Frota | `HangarListScreen.tsx`, `HangarFormScreen.tsx`, `AviaoListScreen.tsx`, `AviaoFormScreen.tsx` |
| Telas Serviços | `ServicoListScreen.tsx` |
| Telas Relatórios | `RelatorioScreen.tsx` (5 consultas SQL: Q1–Q5) |

**Restrição:** lê DAOs e types livremente, mas **nunca edita** arquivos fora de `src/screens/frota/`, `src/screens/servicos/`, `src/screens/relatorios/` e as linhas de import correspondentes em `src/navigation/AppNavigator.tsx`.

---

## 4. Workflow de Git e Commits

### Configuração inicial (cada dev na sua máquina)

```bash
git config user.name "Nome Sobrenome"
git config user.email "email@exemplo.com"
```

### Fluxo por sessão com Claude

1. Claude escreve/edita arquivos do escopo do dev
2. Claude executa `git add <arquivo>` nos arquivos modificados — **nunca `git commit`**
3. Dev abre o terminal e commita manualmente:
   ```bash
   git commit -m "feat: descrição do que foi implementado"
   ```
4. Dev faz push:
   ```bash
   git push origin feature/[dev]-domains
   ```
5. Quando o domínio estiver completo, dev abre PR no GitHub para `main`

### Por que Claude nunca commita

Commits manuais garantem que `git log` mostre apenas os autores reais (Gabriel, Marcelo, Pedro), sem "Co-authored-by: Claude". Isso é importante tanto para a avaliação acadêmica quanto para clareza do histórico.

---

## 5. CLAUDE.md e Guides por Dev

### CLAUDE.md (raiz — contexto compartilhado)

Contém:
- Comandos do projeto (`npm start`, `npm run android`)
- Arquitetura geral (camadas, modelo de dados, padrões de tela)
- Padrões TypeScript do projeto
- **Regra de commits:** instrução explícita para Claude nunca executar `git commit`
- Instrução: "Antes de qualquer trabalho, leia `docs/claude/[seu-dev].md` para entender seu escopo"

### `docs/claude/gabriel.md`

- Escopo completo: pode criar e editar qualquer arquivo do projeto
- Ordem de entrega recomendada: scaffold → types → tema/utils → componentes → banco/DAOs → contexto/navegação → telas de Funcionários → guides de Marcelo e Pedro
- Lembrete: ao terminar, avisar Marcelo e Pedro para puxar main

### `docs/claude/marcelo.md`

- Escopo restrito: `src/screens/alocacoes/` e `src/screens/clientes/`
- Pode ler (nunca editar): DAOs, types, componentes, tema, utils
- Pré-requisito: confirmar que `git log --oneline main` mostra commits do Gabriel antes de começar
- Referências úteis do original: `AlocacaoFormScreen.js` tem wizard de 5 passos com estado `passo`

### `docs/claude/pedro.md`

- Escopo restrito: `src/screens/frota/`, `src/screens/servicos/`, `src/screens/relatorios/`
- Pode ler (nunca editar): DAOs, types, componentes, tema, utils
- Pré-requisito: confirmar que `git log --oneline main` mostra commits do Gabriel antes de começar
- Referência útil: `RelatorioScreen.js` tem 5 consultas SQL fixas (Q1–Q5) com `useFocusEffect`

---

## 6. Fidelidade ao Original

Todas as telas devem ser reproduzidas com fidelidade visual e funcional:
- Mesma paleta de cores (`src/theme/colors.ts`)
- Mesmos componentes reutilizáveis (Card, Badge, Button, Input, etc.)
- Mesmo modelo de dados SQLite (schema idêntico)
- Mesmas 5 consultas SQL no RelatorioScreen (Q1–Q5)
- Mesmo wizard de 5 passos no AlocacaoFormScreen
- Mesmo padrão List → Form → Detail em todos os domínios
- `triggerRefresh()` via AppContext após toda mutação (insert/update/delete)

A única liberdade permitida é tipagem TypeScript e pequenas melhorias de código (ex: extrair um componente inline para função separada se ficar muito longo).
