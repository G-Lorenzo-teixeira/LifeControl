# ControleLifeQa (LifeControl)

Sistema pessoal para organização do dia a dia, controle financeiro e cumprimento de metas.

## Funcionalidades

### 💰 Finanças
- Controle de entradas e saídas
- Gráfico de gastos por categoria (pizza)
- Gráfico de entradas e saídas dos últimos 7 dias (barras)
- Histórico de transações com opção de excluir

### 🎯 Tarefas
- Tarefas únicas com data específica (padrão dia/mês/ano)
- Status: **A Fazer** ou **Feitas** com botão para marcar como concluída
- Prioridade (baixa, média, alta)
- Tags opcionais para categorização

### 🔄 Rotina
- Itens que se repetem **semanalmente** no dia escolhido
- Ideal para hábitos e compromissos recorrentes
- Duração estimada e tags opcionais

### 🏷️ Tags
- Tags padrão: Tarefa e Estudo
- Criar, editar e excluir tags personalizadas
- Uso opcional em tarefas e rotina
- Ao excluir uma tag, ela é removida de todos os registros

### 📅 Calendário
- Visualização mensal com navegação
- Clique no dia abre modal com detalhes
- Contagem de tarefas e itens da rotina por dia
- Indicadores visuais: dia atual, pendentes e concluídas

## Tecnologias

- **React 18** + **Vite**
- **React Router** para navegação
- **Recharts** para gráficos
- **date-fns** para manipulação de datas
- Dados salvos em **localStorage** (navegador)

## Como rodar

```bash
# Instalar dependências
npm install

# Modo desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

Após `npm run dev`, acesse `http://localhost:5173` no navegador.

## Estrutura do projeto

```
src/
├── components/     # Calendário, Modal, DataBrasil, Tags, Layout
├── pages/          # Dashboard, Finanças, Organização
├── utils/          # storage (localStorage)
├── App.jsx
├── main.jsx
└── index.css
```

## Licença

Projeto pessoal — uso livre.
