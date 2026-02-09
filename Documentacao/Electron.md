# Organo - Documentação Electron

Este documento descreve a integração do **Electron** no projeto Organo, permitindo que o aplicativo seja executado como um programa desktop (.exe) diretamente da tela inicial do computador.

---

## Índice

1. [Visão geral](#visão-geral)
2. [Estrutura de arquivos](#estrutura-de-arquivos)
3. [Comandos disponíveis](#comandos-disponíveis)
4. [Atualizando o executável](#atualizando-o-executável)
5. [Desenvolvimento](#desenvolvimento)
6. [Build e distribuição](#build-e-distribuição)
7. [Configurações](#configurações)
8. [Solução de problemas](#solução-de-problemas)

---

## Processos do Electron

O Electron possui dois tipos de processo principais:

### Main Process (Processo Principal)

- **Arquivo**: `electron/main.cjs`
- **Função**: Ponto de entrada da aplicação; cria janelas e gerencia o ciclo de vida do app
- **Responsabilidades**:
  - Iniciar a aplicação e criar a janela
  - Definir dimensões e comportamento da janela
  - Carregar o conteúdo (URL em dev ou arquivo local em produção)
  - Abrir/fechar DevTools conforme o ambiente
  - Encerrar o app quando todas as janelas forem fechadas
- **Node.js**: Tem acesso completo às APIs do Node.js

### Renderer Process (Processo de Renderização)

- **O que é**: Cada janela do Electron executa o frontend (React/Vite) em um processo de renderização
- **Função**: Exibe a interface e executa o JavaScript da aplicação web
- **Isolamento**: Roda em um contexto isolado (similar a uma aba do navegador)
- **Neste projeto**: O build do Vite (React) roda dentro do renderer

### Fluxo de execução

```
main.cjs (Main Process)
    │
    ├─ app.whenReady()
    │       └─ createWindow()
    │               └─ loadURL / loadFile → Renderer Process (React)
    │
    └─ app.on('window-all-closed') → quit
```

---

## Visão geral

O Electron permite empacotar a aplicação web (React + Vite) em um executável nativo para Windows. O app inclui o Chromium e roda em uma janela dedicada, sem necessidade de abrir o navegador.

### Tecnologias utilizadas

| Pacote | Finalidade |
|--------|------------|
| `electron` | Framework para criar o app desktop |
| `electron-builder` | Empacota o app em instalador .exe |
| `concurrently` | Executa Vite e Electron em paralelo durante o dev |
| `wait-on` | Aguarda o servidor Vite estar pronto antes de abrir o Electron |

---

## Estrutura de arquivos

```
Organo/
├── electron/
│   └── main.cjs          # Processo principal do Electron
├── dist/                  # Build do Vite (gerado)
├── release/               # Executáveis gerados (após electron:build)
├── package.json           # Scripts e config do electron-builder
└── vite.config.js         # base: './' para compatibilidade com file://
```

### electron/main.cjs

O **processo principal** do Electron é responsável por:

- Criar a janela da aplicação
- Definir dimensões mínimas (800x600)
- Carregar o app: em **dev** via `http://localhost:5173`, em **produção** via `dist/index.html`
- Abrir DevTools automaticamente apenas em modo desenvolvimento
- Encerrar o app quando todas as janelas forem fechadas

---

## Comandos disponíveis

### Desenvolvimento

```bash
# Executar o app em modo desenvolvimento (Vite + Electron)
npm run electron:dev
```

Inicia o servidor Vite e abre o Electron conectado a ele. Alterações no código são refletidas com hot-reload.

### Build para produção

```bash
npm run electron:build
```

Um único comando: compila o frontend e gera o executável. Não é preciso rodar `npm run build` separado.

---

## Atualizando o executável

**Toda vez que você fizer alterações no código e quiser um .exe atualizado**, rode:

```bash
npm run electron:build
```

Esse comando já faz o build do frontend internamente (não é preciso rodar `npm run build` separado). O novo instalador será gerado na pasta `release/`. Para redistribuir a versão atualizada, basta executar o novo `.exe` gerado.

| Situação | Comando |
|----------|---------|
| Alterou código e quer o .exe atualizado | `npm run electron:build` |
| Só testar sem gerar .exe | `npm run electron:dev` |

---

### Executável gerado

Após o build, o instalador ficará em:

```
release/
├── Organo Setup 1.0.0.exe   # Instalador NSIS
└── win-unpacked/                     # App descompactado (para testes)
```

---

## Desenvolvimento

### Fluxo de desenvolvimento

1. Executar `npm run electron:dev`
2. O Vite inicia em `http://localhost:5173`
3. O `wait-on` aguarda o servidor ficar disponível
4. O Electron abre uma janela carregando o app
5. Editar o código e ver as mudanças em tempo real

### Detecção de ambiente

O `main.cjs` usa `app.isPackaged`:

- **Não empacotado** (rodando `electron .`): carrega de `http://localhost:5173` (modo dev)
- **Empacotado** (executando o .exe): carrega de `dist/index.html`

---

## Build e distribuição

### Configuração do electron-builder

Definida no `package.json`:

| Opção | Valor | Descrição |
|-------|-------|-----------|
| `appId` | `com.organo.app` | Identificador único do app |
| `productName` | `Organo` | Nome exibido no instalador |
| `directories.output` | `release` | Pasta de saída dos artefatos |
| `win.target` | `nsis` | Instalador Windows (NSIS) |
| `nsis.oneClick` | `false` | Permite escolher pasta de instalação |
| `nsis.allowToChangeInstallationDirectory` | `true` | Usuário pode alterar o diretório |

### Instalação no Windows

1. Executar `Organo Setup 1.0.0.exe`
2. Escolher pasta de instalação (opcional)
3. Concluir o assistente
4. O atalho será criado no Menu Iniciar e na Área de Trabalho

---

## Configurações

### Vite

O `vite.config.js` usa `base: './'` para que os assets sejam carregados corretamente quando o app é aberto via `file://` (modo produção do Electron).

### Ícone do app (opcional)

Para personalizar o ícone:

1. Criar um arquivo `icon.ico` (256x256 recomendado)
2. Colocar em `public/icon.ico`
3. Adicionar no `package.json` em `build.win`:

```json
"win": {
  "target": "nsis",
  "icon": "public/icon.ico"
}
```

---

## Solução de problemas

### "Cannot find module" ao rodar electron:dev

Execute a instalação das dependências:

```bash
npm install
```

### Janela em branco ou conteúdo não carrega no .exe

- **Causa**: O `BrowserRouter` do React Router não funciona com o protocolo `file://` usado pelo Electron em produção.
- **Solução**: O projeto usa `HashRouter` em vez de `BrowserRouter` (ver `src/main.jsx`). As URLs ficam como `index.html#/`, `index.html#/financas`, etc.
- Em dev: confirme que o Vite está rodando em `http://localhost:5173`

### File System API (pasta Saves)

O File System Access API continua funcionando no Electron, pois ele usa Chromium. A pasta Saves e o fluxo de salvamento permanecem iguais.

### Erro ao gerar o instalador

- Verifique se o `dist/` existe e contém `index.html`
- Em máquinas com pouca memória, o electron-builder pode falhar; tente fechar outros programas

### "Cannot create symbolic link: O cliente não tem o privilégio necessário"

O electron-builder tenta extrair ferramentas de assinatura de código que exigem permissão para criar links simbólicos no Windows. O projeto já está configurado com `forceCodeSigning: false` e `signAndEditExecutable: false` para evitar isso.

Se o erro persistir:

1. **Rodar como Administrador**: clique com o botão direito no PowerShell/CMD → "Executar como administrador" e rode `npm run electron:build`
2. **Ativar Modo Desenvolvedor**: Configurações do Windows → Atualização e segurança → Para desenvolvedores → Modo de desenvolvedor (permite criar links simbólicos sem admin)
3. **Limpar o cache**: delete a pasta `%LocalAppData%\electron-builder\Cache\winCodeSign` e tente novamente

---

## Referências

- [Documentação oficial do Electron](https://www.electronjs.org/docs/latest)
- [electron-builder](https://www.electron.build/)
- [Vite + Electron](https://vitejs.dev/guide/)
