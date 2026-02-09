# Documentação Geral - Organo

Sistema pessoal de organização e finanças inspirado na CD Projekt Red. Foco no que importa.

---

## 1. Visão Geral

### 1.1 Stack
- **React 18** + **Vite**
- **React Router** para navegação
- **Recharts** para gráficos
- **date-fns** para datas (formato brasileiro)
- **localStorage** e **File System Access API** para persistência
- **Electron** para execução como app desktop (.exe no Windows) — ver [Electron.md](Electron.md)

### 1.2 Módulos
- **Dashboard** – visão geral (saldo, metas do dia, motivacional)
- **Finanças** – entradas/saídas, gráficos, histórico
- **Organização** – calendário, tarefas, rotina, tags

---

## 2. Finanças

### 2.1 Funcionalidades
- Entradas e saídas de valores
- Saldo inicial configurável
- Gráfico de pizza por categoria
- Gráfico de barras dos últimos 7 dias
- Histórico de transações

### 2.2 Armazenamento
- Dados salvos em `localStorage` (chave: `controlelifeqa_financas`)

---

## 3. Organização

### 3.1 Aba Calendário
- Resumo do mês: total planejado vs concluído
- Calendário com eventos por dia
- Clique no dia abre modal com detalhes
- Lista filtrada: Todas, Concluídas, Pendentes ou por tag
- Estado vazio com mensagem e redirecionamento para cadastro

### 3.2 Aba Organização
- Sub-abas: **Tarefas** e **Rotina**
- Preview do calendário
- Cadastro de tarefas e itens de rotina

### 3.3 Tarefas (Metas)
- **Data**: formato brasileiro (dia/mês/ano)
- **Horário**: hora
- **Status**: A Fazer / Feitas
- **Prioridade**: opcional
- **Tags**: opcionais, múltipla escolha
- **ID**: UUID (evita colisão ao mesclar calendários no futuro)

### 3.4 Rotina
- **Periodicidades**: todos os dias, semanal, mensal, anual, alternada
- **Horário** e **duração**
- **Tags**: opcional
- Dias da semana e tags em dropdowns
- **ID**: UUID

### 3.5 Calendário – Eventos
- Hora + título/descrição (com truncamento)
- Múltiplos eventos por dia com borda tracejada e fundo leve
- Ícone ↻ para eventos recorrentes
- **Cores por tag**:
  - Cada tag tem cor associada (borda e fundo do evento)
  - Itens **sem tag** usam cor azul clara (`#87CEEB`)
  - Cores definidas ao cadastrar/editar a tag

---

## 4. Tags

### 4.1 Tags Padrão
- **Tarefa** – cor `#DB2813`
- **Estudo** – cor `#FFE600`

### 4.2 Funcionalidades
- Criar, editar, excluir tags
- **Cor personalizável** por tag (campo `type="color"`)
- Exclusão remove a tag de todos os registros
- **ID**: formato `tag-{uuid}` para evitar colisão

---

## 5. Persistência e Armazenamento

### 5.1 localStorage (fallback)
- **Organização**: `controlelifeqa_organizacao`
- **Finanças**: `controlelifeqa_financas`
- **Owner ID**: `controlelifeqa_owner_id` (identificador único por instalação)

### 5.2 Arquivo Local (File System Access API)

#### Fluxo
1. **Primeira vez**: usuário escolhe arquivo existente ou cria novo via seletor do navegador
2. Handle do arquivo é salvo no **IndexedDB** (`controlelifeqa_filestorage`)
3. A cada alteração, dados são gravados no arquivo
4. **Ao reabrir o app**: tenta usar o handle salvo (pode ser silencioso ou pedir confirmação)
5. **Se a permissão expirar**: pede para escolher o arquivo novamente

#### Pasta padrão Saves
- O usuário escolhe uma pasta base (ex.: Documentos) no seletor
- O app cria a subpasta **Saves** dentro dela (ou usa existente)
- Todos os arquivos (organização, metas) são salvos em `Saves/`
- Arquivo de organização: `Saves/controlelifeqa-organizacao.json`

#### Alternativas
- **Abrir arquivo**: escolher um arquivo JSON em qualquer local
- **Novo arquivo**: criar arquivo em local arbitrário (sem pasta Saves)

#### Formato do arquivo
- JSON com indentação de 2 espaços
- Campos: `rotina`, `metas`, `tags`, `metadata`

#### Suporte
- Chrome, Edge, Opera: ✅
- Firefox, Safari: ❌ (usa localStorage)

---

## 6. Metadata para Integração Futura

### 6.1 Objetivo
Preparar o sistema para integração de calendários entre pessoas (compartilhar períodos, mesclar calendários com amigos).

### 6.2 Estrutura

#### Metadata (raiz)
```json
{
  "metadata": {
    "schemaVersion": 1,
    "ownerId": "uuid",
    "createdAt": "ISO-8601",
    "updatedAt": "ISO-8601"
  }
}
```

#### Itens (metas e rotina)
- **ownerId**: identificador do dono do item
- **createdAt** / **updatedAt**: em novos itens (opcional em legados)

#### IDs
- Metas, rotina e tags usam **UUID** em vez de timestamps
- Reduz colisão de IDs ao mesclar calendários

---

## 7. Constantes e Convenções

| Constante         | Valor     | Uso                              |
|-------------------|-----------|----------------------------------|
| COR_SEM_TAG       | `#87CEEB` | Cor para itens sem tag (azul claro) |
| SCHEMA_VERSION    | `1`       | Versão do esquema de dados       |

---

## 8. Electron (App Desktop)

O projeto pode ser executado como aplicativo desktop no Windows. Comandos:

- `npm run electron:dev` — desenvolvimento (Vite + Electron)
- `npm run electron:build` — gera o instalador .exe em `release/`

Documentação detalhada: **[Electron.md](Electron.md)**

---

## 9. Estrutura de Pastas

```
src/
├── components/     # Calendario, GerenciarTags, ModalDia, Layout, DataBrasil
├── pages/          # Dashboard, Financas, Organizacao
├── utils/          # storage, fileStorage, useOrganizacaoStorage, rotinaPeriodicidade
├── App.jsx
├── main.jsx
└── index.css
```

---

## 10. Regras de Hooks (React)

- **Hooks devem ser chamados incondicionalmente** e na mesma ordem em toda renderização
- Nenhum retorno antecipado (`return`) pode ocorrer antes de todos os hooks
- Valores opcionais (ex.: `data`) usam defaults (`data || {}`) para hooks que precisam deles

---

*Documentação atualizada com base nas definições do projeto.*
