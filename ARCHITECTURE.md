# base_project — arquitetura interna

Este documento é sobre **como o código funciona por dentro** — funções, arquivos, fluxo
de dados. Para a visão de usuário (o que instalar, como usar `/plugins`, etc.), veja
`README.md`. Para o histórico de decisões e o que falta fazer, veja `dev/ROADMAP.md`.
Para lições aprendidas com bugs reais, veja `CLAUDE.md` (regras deste repo) e
`dev/scripts/NPInstructions.md` (erros conhecidos do catálogo de plugins).

---

## 1. O que este projeto é, em uma frase

Um instalador (`dev/scripts/install.ps1` / `install.sh`) que copia arquivos de `source/`
para `~/.claude/`, `~/.codex/`, `~/.agents/skills/` e `~/.config/opencode/` — nada mais.
Não é um servidor rodando o tempo todo, não é um pacote npm publicado, não escreve nada
dentro de projetos que o usam. O "produto" real são os arquivos que acabam instalados:
regras globais, 3 subagentes, **22 comandos**, um catálogo de plugins opcionais e 5 hooks
com comportamento real. (O dashboard web existiu até o ROADMAP item 13 — removido por
completo, ver histórico lá. O unified config layer do GOALS 6 está estacionado desde a
v1.2.0 — ver ROADMAP item 55.) Versão rastreada via `package.json`
(`version`) + git tag — sem nenhum fluxo de release/publicação.

---

## 2. Mapa de diretórios

```
base_project/
├── source/                    ← ORIGEM. Tudo aqui é "distribuído" pelo installer.
│   ├── CLAUDE.md               → ~/.claude/CLAUDE.md (bloco delimitado)
│   ├── opencode-instructions.md→ linkado de ~/.config/opencode/opencode.jsonc
│   ├── claude/
│   │   ├── agents/*.md         → ~/.claude/agents/       (architect, coder, reviewer)
│   │   ├── commands/*.md       → ~/.claude/commands/     (22 comandos — ver README.md § Commands pra lista completa)
│   │   └── references/        → ~/.claude/base_project/references/ (ai-writing-standard.md, project-standards.md,
│   │                            cdp-verification.md, command-menu.md, goal-types/*.md —
│   │                            build/fix/feature/process/research, lidos pelos comandos)
│   ├── opencode/
│   │   ├── agent/*.md          → ~/.config/opencode/agents/    (mesmo trio, formato opencode)
│   │   ├── command/*.md        → ~/.config/opencode/commands/  (perfil "dense", default — mesmos
│   │   │                        comandos, formato opencode)
│   │   ├── command-lite/*.md   → ~/.config/opencode/commands/  (perfil "lite", opt-in via
│   │   │                        `--opencode-commands lite` / `-OpencodeCommands lite` — mesmos 22
│   │   │                        nomes de comando, reescritos como checklist plano sem prosa/
│   │   │                        justificativa embutida, pra modelos fracos que perdem o fio em
│   │   │                        instrução condicional densa; nunca os dois instalados juntos)
│   │   ├── references/        → ~/.config/opencode/base_project/references/ (inclui
│   │                            cdp-verification.md; mesmo conteúdo, formato opencode)
│   │   ├── mcp.json            → seção `mcp` do opencode.jsonc, `claude mcp add`, config.toml do
│   │   │                          Codex e ~/.kimi/mcp.json (hoje só o context7, versão fixada)
│   │   └── mcp-previous.json   → não instalado: definições já distribuídas, para aposentar/atualizar
│   ├── codex/
│   │   ├── AGENTS.md            → bloco gerenciado em ~/.codex/AGENTS.md
│   │   ├── agents/*.toml        → ~/.codex/agents/ (architect, coder, reviewer)
│   │   ├── skills/*/SKILL.md    → ~/.agents/skills/ (mesmos 22 workflows; invocação `$nome`)
│   │   └── references/          → ~/.codex/base_project/references/ (menu Codex;
│   │                              cdp-verification.md e standards/goal-types compartilhados)
│   ├── plugins.json            → ~/.claude/base_project/plugins.json (+ cópia opencode)
│   └── hooks/*.js              → ~/.claude/base_project/hooks/
│
├── dev/                        ← ADMIN-ONLY. Nada aqui importa pra quem só USA o base_project.
│   ├── scripts/
│   │   ├── install.ps1 / install.sh  ← o instalador de verdade (idempotente, faz merge não overwrite)
│   │   ├── install-codex.js          ← projeção nativa do Codex, chamada pelos dois instaladores
│   │   ├── install-opencode.js       ← merge do opencode.jsonc (JSONC tolerante, edição pontual, preserva entradas/comentários do usuário), chamado pelos dois instaladores
│   │   ├── cdp-smoke.js              ← smoke CDP opt-in: browser isolado, listener loopback, DevToolsActivePort e limpeza
│   │   ├── ledger-prune.js           ← CLI opt-in: apaga dias antigos do ledger de uso (dry run por padrão)
│   │   ├── mcp-servers.js            ← MCPs atuais + definições já distribuídas (source/opencode/mcp-previous.json): aposenta/atualiza só entradas que ainda são do base_project (Claude, Codex, opencode)
│   │   ├── validate-plugins.js       ← CLI: valida source/plugins.json contra o schema (ajv)
│   │   ├── scan-skill.js             ← CLI: scan leve de segurança pra skills de terceiro
│   │   ├── contrast-check.js         ← CLI: contraste WCAG + tamanho mínimo de alvo de toque (usado por /designreview)
│   │   ├── validate-goals-structure.js ← CLI: detecta IDs duplicados, fences Mermaid abertas e contrato executor-v1 em GOALS.md
│   │   ├── ai-style-lint.js            ← CLI: `--enforce` valida textos convertidos; `--report` conta os textos verificados
│   │   ├── goals-archive-index.js    ← CLI: --check/--write da coluna de checksums de dev/goals-archive/README.md
│   │   ├── paths.js, config-store.js, resolve-layers.js, adapters/, apply.js, drift.js, audit.js,
│   │   │   doctor.js, lint-config.js, context.js, wizard.js, sync.js, tasks.js, history.js,
│   │   │   snapshot.js, secrets.js, marketplace.js, check-plugin-updates.js, adapter-interface.md
│   │   │                             ← unified layer (GOALS 6), ESTACIONADA: nenhum comando nem o
│   │   │                               installer usa; fica até a remoção ser confirmada (ROADMAP 55)
│   │   └── NPInstructions.md         ← guia "como cadastrar plugin novo" + ledger de erros conhecidos
│   ├── schemas/
│   │   ├── plugins.schema.json ← JSON Schema draft-07 validando a forma de plugins.json
│   │   ├── config.schema.json  ← unified layer estacionada: ~/.agents/config.json
│   │   └── adapters.schema.json← unified layer estacionada: source/adapters.json
│   ├── tests/                  ← node:test, roda com `npm test`
│   ├── goals-archive/          ← corpos imutáveis dos planos concluídos + índice com checksums
│   └── ROADMAP.md              ← histórico de decisões, o que foi feito e por quê, o que ficou de fora
│
├── assets/                     ← ícone de pasta do Windows Explorer (desktop.ini + icone.ico), aplicado por install.ps1 em source/, dev/, assets/ — puramente cosmético, não distribuído a ninguém
├── .github/workflows/ci.yml    ← lint, typecheck, schema, testes, e testa os instaladores de verdade
├── .github/ISSUE_TEMPLATE/     ← templates de bug report / feature request
├── biome.json / tsconfig.json  ← ficam na raiz (motivo: ver nota abaixo), escopo cobre source/hooks + dev/scripts + dev/tests
├── package.json                ← fica na raiz (convenção npm/CI), mas seus scripts apontam pra dev/
├── LICENSE                     ← MIT
├── SECURITY.md                 ← política de divulgação de vulnerabilidade
├── CONTRIBUTING.md             ← como contribuir
├── CODE_OF_CONDUCT.md          ← Contributor Covenant
├── README.md                   ← visão de usuário
├── GOALS.md                    ← contexto ativo executável por /execgoals; planos concluídos vivem em dev/goals-archive/
└── ARCHITECTURE.md             ← este arquivo
```

**Por que `dev/` existe**: separar o que é "admin" (só quem desenvolve o instalador
precisa) do que é "produto" (`source/`, o que qualquer usuário do base_project usa,
mesmo sem saber). Raiz do repositório fica enxuta: `source/`, `dev/`, `README.md`,
`ARCHITECTURE.md`, `package.json`, `biome.json`/`tsconfig.json`, `.github/`.

**Por que `biome.json`/`tsconfig.json` ficaram na raiz, não em `dev/`**: tentativa real
de mover os dois pra `dev/` foi revertida depois de testar — o Biome 2.x recusa um
padrão de `includes` que escape do diretório do próprio config via `../`
("Found a nested root configuration" / caminho reportado como ignorado). Como o lint
precisa cobrir `source/hooks/**/*.js` (fora de `dev/`) e `dev/scripts/*.js`/
`dev/tests/**/*.js` (dentro), o único lugar que enxerga as duas árvores sem violar essa
regra é a raiz. `tsconfig.json` foi junto por consistência (o `tsc` em si não tem essa
restrição, mas manter os dois configs de tooling no mesmo lugar evita confusão).

**Camada unificada (GOALS 6, 2026-08-23) — estacionada desde a v1.2.0**: nenhum comando a executa e o installer não inicializa mais `~/.agents/` (só `~/.agents/skills/`, que é o diretório nativo de skills do Codex). Ela só funcionava dentro deste repositório e projetava arquivos dentro dos projetos, contra a regra de zero pegada (`dev/auditoria-2026-09-24.md`, F4). O código (`dev/scripts/paths.js`, `config-store.js`, `apply.js`, `drift.js`, `doctor.js`, `adapters/`…), os testes e `source/adapters.json` continuam no repo até a remoção ser confirmada; decisão e ponto de restauração no ROADMAP item 55.

**Regra de sincronização**: editar só `source/` não tem efeito imediato na máquina —
`source/` é o "código-fonte", os arquivos instalados em `~/.claude/base_project/` são o
"binário". Depois de editar `source/`, rode o installer de novo
(`dev/scripts/install.ps1`/`.sh`) pra sincronizar. Ver seção 6.

---

## 3. Os 3 subagentes (architect / coder / reviewer)

Arquivos: `source/claude/agents/*.md`, `source/opencode/agent/*.md` e
`source/codex/agents/*.toml` — o mesmo trio em cada formato nativo.

| Agente | Papel | Ferramentas |
|---|---|---|
| `architect` | Planeja mudanças não-triviais. Só leitura, nunca edita. | Read-only |
| `coder` | Aplica o plano com edições cirúrgicas e escopadas. | Read, Bash, Grep, Glob, Edit, Write |
| `reviewer` | Roda lint/typecheck/test do próprio projeto, prepara mensagens de commit (Conventional Commits). Não roda `git commit`: quem commita é a sessão principal, depois dos checks (regra `Delivery`). | Read, Bash, Grep, Glob |

`reviewer.md` também carrega a **régua de verificação de entrega** (seção "Verifying
the delivery matches the original ask"): 4 gates em ordem — existe / é substancial (grep
por `TODO`/`stub`/corpo vazio) / está conectado (tem call-site real, não só definição) /
tem prova comportamental (teste passando, output real, não só a forma do código). Essa
régua foi portada do padrão "loop-verifier" pesquisado externamente — decisão registrada
no ROADMAP: reimplementar como texto, não instalar a skill de terceiro.

---

## 4. Os 22 comandos

Arquivos: `source/claude/commands/*.md` + `source/opencode/command/*.md` +
`source/codex/skills/*/SKILL.md`. Só o lado
opencode tem um segundo conjunto espelhado, `source/opencode/command-lite/*.md` (mesmos
21 nomes, mesma descrição de propósito, reescrito como checklist plano) — opt-in via
installer, ver § 2 acima. Claude Code não tem "lite" porque o problema que motivou o
perfil (modelo fraco/gratuito perdendo o fio em instrução condicional densa) é específico
de quem roda opencode com um backend não-Claude.

No Codex, workflows reutilizáveis são **skills**, não comandos customizados de topo. Portanto
os mesmos 22 nomes usam `$nome` (`$wpp`, `$scanproject`, `$ship`); eles também aparecem no
seletor de slash commands do Codex. `/prompts:nome` é outra categoria (prompt customizado) e
não foi usada porque perderia descoberta implícita e o empacotamento progressivo das skills.

Pattern: a modifier is a token the host command recognizes — the mechanism `/newgoal /repertoire` already uses.

| Comando | O que faz |
|---|---|
| `/newgoal` | Classifica o tipo de meta (`build`/`fix`/`feature`/`process`/`research` — ver `references/goal-types/*.md`) e pesquisa + escreve `GOALS.md` na raiz do projeto-alvo, o plano que `/execgoals` consome. |
| `/repertoire` | Pesquisa um assunto a fundo — o domínio real de um projeto (científico, regulatório/legal, cultural, mídia) alimentando o `/newgoal`, ou um tópico/tendência avulso que o usuário quer investigado por si só. Declara o que consegue pesquisar (web em tempo real, sem base paga) antes de rodar; sempre confirma. |
| `/execgoals` | Executa o `GOALS.md` ativo item por item, na ordem que `/newgoal` escreveu, parando em "plan drift" quando a âncora do plano não bate mais com o arquivo; item já especificado vai direto pro `coder`, e `architect` só entra quando ainda há decisão de design. Só marca item como feito depois de verificar de verdade e checa a estrutura após cada lote de edição. |
| `/scanproject` | Avalia um projeto existente contra `references/project-standards.md`, reporta achados com severidade e arquivo/linha. Read-only — nunca corrige. |
| `/cleanproject` | Avalia organização de arquivo/pasta (arquivo morto, estrutura fora de convenção, duplicação) e propõe reorganização. Read-only — nunca move/apaga nada. |
| `/vistoriador` | Vistoria o projeto contra `references/code-standards.md`: arquivo acima de 500 linhas, função acima de 50, fronteira de módulo, `## Code map` no `ARCHITECTURE.md` e consistência de UI. `hooks/vistoria.js` e `hooks/vistoria-rules.js` fazem as checagens determinísticas; o resto vem do linter do projeto e da leitura dos arquivos. Read-only; `/fixproject vistoriador` corrige. |
| `/fixproject` | Corrige os achados do `/scanproject`, `/cleanproject` e/ou `/vistoriador` (rodando o que faltar primeiro), com reverificação real de cada correção antes de reportar "resolvido". |
| `/undo` | Reverte o último lote de mudança — não commitada, arquivo novo não rastreado, ou o último commit — com confirmação em tiers separados por risco. Nunca `git reset --hard`/force-push sem um gate explícito à parte; commit já enviado é desfeito com `git revert`, nunca reescrito. |
| `/ship` | Commita e sobe as mudanças do projeto atual pro remoto — confere prontidão (estado limpo, sem segredo, lint/teste passando, remoto configurado) antes, guia passo a passo em cada bloqueio. Nunca força push, nunca resolve conflito sozinho. |
| `/pr` | Abre um pull request pra branch atual — rascunha título/corpo a partir do range de commits real contra a branch base, sobe a branch se preciso e abre o PR pronto para revisão sem perguntar. Nunca faz merge. |
| `/bootstrap` | Sincroniza com o remoto do projeto (pull se estiver atrás), depois mapeia em `graphify-out/` + `repomix-output.xml` (contexto eficiente em tokens). |
| `/audit` | Varredura só de segurança, mais funda que o `/scanproject`: vulnerabilidades de dependência, pacotes desatualizados, secrets expostos. Usa o Strix quando instalado. |
| `/plugins` | Lê `plugins.json`, recomenda plugins pro projeto atual, instala os escolhidos. Aceita um preset (`/plugins minimal`) que pula a etapa de recomendação. Depois de instalar uma skill de terceiro, roda `scan-skill.js` na pasta baixada antes de dizer que está pronta pra uso. |
| `/council` | Pressão-testa uma decisão difícil através de 5 perspectivas de conselheiro independentes + veredito sintetizado. Sempre pede confirmação antes — custa ~6x uma resposta de passada única. |
| `/designreview` | Critica um design (mockup/screenshot/URL externo, ou algo que o próprio Claude acabou de gerar) contra uma rubrica com base em pesquisa. Roda o check determinístico de contraste WCAG/alvo de toque (`contrast-check.js`) primeiro, depois julgamento global-antes-local. |
| `/wpp` | Mostra o menu "o que você deseja fazer agora?" sob demanda (mesmo conteúdo que aparece automaticamente só no início de sessão; depois de uma tarefa nunca aparece sozinho). |
| `/status` | Mostra a versão do base_project e uma lista simples (só nomes) de tudo que está ativo agora — agentes, comandos, hooks, plugins instalados. |
| `/usagebp` / `$usagebp` | Lê o ledger de uso local (escrito pelo hook `usage-log`) e reporta o que foi instalado mas nunca usado, o que é usado e onde, o que está falhando, além de uma fila priorizada de diagnóstico. Também compara dois baselines anotados, sem tratar menor consumo de token como sucesso isolado. Cobre Claude Code e Codex quando os hooks estão ativos; atividade do opencode não é rastreada. |
| `/update` | Confere se há commits novos no repositório do base_project, mostra o que mudou, e — só com confirmação — dá `git pull` e reroda o installer. Nunca mexe se houver mudança local não commitada. |
| `/updates` | Consulta atualizações disponíveis para dependências, ferramentas, MCPs e componentes opcionais geridos pelo base_project. É somente leitura: nunca instala, atualiza, dá pull ou altera configuração. |
| `/rulesonproject` / `$rulesonproject` | Define regras só para o projeto atual e veta a regra do base_project que cada uma substitui. Guarda em `~/.base_project/project-rules/<chave>.json`, fora do projeto; a chave vem da raiz do repositório principal, então os worktrees compartilham. O hook `SessionStart` imprime o bloco no início de cada sessão e depois de compactar. É uma instrução (a regra base continua carregada), não um bloqueio. Regra de segurança exige confirmação separada e `--allow-protected`. No opencode não há injeção automática (rodar `render`). |
| `/uninstall` | Remove tudo que o base_project instalou globalmente, em 3 níveis de confirmação por raio de impacto. Nunca apaga o repositório em si. |

### 4.1 `/scanproject` / `/cleanproject` → `/fixproject`, e a referência compartilhada

Os três comandos apontam pro mesmo arquivo — `references/project-standards.md` — em vez
de cada um definir "projeto bem formado" à sua maneira. 9 categorias: identidade,
controle de versão, segredos, dependências, testes, qualidade de código, CI, segurança
básica, estrutura.

- `/scanproject` usa o checklist como **critério de avaliação** — cada item vira
  `ok`/`missing`/`broken` com severidade e arquivo/linha, mesmo formato que `reviewer`
  já usa pra achado de revisão de código. Também read-only: garante que o resultado é
  confiável antes de qualquer correção agir sobre ele.
- `/cleanproject` é um zoom na categoria 9 ("Estrutura") do mesmo checklist — arquivo
  morto, pasta fora de convenção, duplicação — sempre com evidência real (grep
  confirmando zero referência, não inferência pelo nome do arquivo). Também read-only;
  se `/scanproject` já rodou na mesma conversa, reaproveita o achado da seção 9 em vez
  de escanear tudo de novo.
- `/fixproject` roda `/scanproject` e/ou `/cleanproject` primeiro (ou reaproveita
  achados recentes da mesma conversa), corrige cada achado (`architect`→`coder` pra
  mudança não-trivial, direto pra correção de uma linha — mover arquivo inclui
  atualizar toda referência/import no mesmo passo), e **reverifica de verdade** —
  re-roda o comando que originou o achado, não assume pela forma do diff. Mesma régua
  de 4 gates que `reviewer.md` já usa (seção 3), aplicada aqui a "a correção resolveu,
  não só existe".

### 4.2 O menu "o que você deseja fazer agora?" (estilo WhatsApp)

Instrução em `CLAUDE.md`/`opencode-instructions.md`/`codex/AGENTS.md`: renderizar
`references/command-menu.md` **verbatim** (nunca redigitar a lista de memória) em um único
momento automático — o início de sessão sem pedido específico já dado. **Nunca** depois de
uma tarefa: até 2026-09-30 havia um segundo gatilho ("logo depois de fechar uma tarefa
substancial"), removido porque imprimia ~3,8 mil caracteres a cada tarefa — que ficavam no
contexto pelo resto da sessão — para quem já sabe chamar `/wpp`. O menu existe pra baixar a
fricção de quem não sabe por onde começar, não pra virar ruído em uso avançado. `/wpp` é o
mesmo menu sob demanda, o jeito de vê-lo de novo. `command-menu.md` é a
mesma fonte única que `plugins.json`/`project-standards.md`: um arquivo, todos os
pontos de entrada (`CLAUDE.md`, `opencode-instructions.md`, `/wpp` e `$wpp`)
apontam pra ele em vez de duplicar a lista.

### 4.3 `/update`, `/updates` e `/uninstall` — ciclo de vida da própria instalação

- **`/update`**: lê `~/.base_project/repo-path.txt` pra achar o repositório do
  base_project, confere `git status --porcelain` primeiro — **para sem fazer nada** se
  houver mudança local não commitada (nunca `stash`/`reset` por conta própria), depois
  `git fetch` + compara `HEAD` com `@{u}`. Se houver novidade, mostra o log e só dá
  `git pull` (nunca `--force`) com confirmação explícita, seguido de rerodar o
  installer certo pro SO. Nunca dá push nem toca no remoto — só puxa.
- **`/updates`**: resolve o mesmo repositório, mas só consulta as versões das dependências,
  ferramentas, MCPs e componentes opcionais que o base_project gerencia. Nunca instala,
  atualiza, executa `git pull` ou grava configuração; uma atualização de verdade exige tarefa
  separada e autorização explícita.
- **`/uninstall`**: inventário real primeiro (nunca por suposição), em todos os engines
  presentes (Claude Code, opencode, Codex, Kimi), depois 4 tiers de confirmação
  **separados** por raio de impacto — Tier A (arquivos próprios do base_project,
  reversível reinstalando), Tier B (os registros de hook em `~/.claude/settings.json` e
  `~/.codex/hooks.json` + a entrada `instructions` do `opencode.jsonc` — muda
  comportamento de toda sessão futura), Tier C (os MCPs globais: `claude mcp remove
  --scope user`, as entradas do base_project no `mcp` do `opencode.jsonc`, as tabelas no
  `~/.codex/config.toml` — afeta todo projeto da máquina) e **Tier D (dados do usuário:
  ledger de uso, overrides das regras por projeto em `~/.base_project/project-rules/`, `~/.agents/` — não voltam reinstalando, padrão é manter)**. Até o
  GOALS 17 o ledger ficava dentro do namespace que o Tier A chamava de "reversível
  reinstalando", mas é dado do usuário que o `/usagebp` lê. Nunca toca em arquivo sem o marcador
  `base_project:managed`, e **nunca apaga o repositório do base_project em si**, só os
  efeitos instalados globalmente.

### 4.4 Projeção nativa do Codex

`dev/scripts/install-codex.js` é o único sincronizador da camada Codex e é chamado por ambos
os installers. Ele preserva conteúdo do usuário e instala seis superfícies coerentes:

1. bloco delimitado de regras em `~/.codex/AGENTS.md`;
2. 21 skills em `~/.agents/skills/`;
3. três subagentes TOML em `~/.codex/agents/`;
4. referências e catálogo em `~/.codex/base_project/`;
5. hooks mesclados em `~/.codex/hooks.json`;
6. MCPs no `config.toml` da mesma raiz do Codex (`CODEX_HOME`, padrão `~/.codex`), por
   `dev/scripts/mcp-servers.js`: acrescenta os que faltam e atualiza/aposenta só tabelas que
   ainda têm exatamente a definição que o base_project escreveu.

Os hooks Codex apontam deliberadamente para os scripts já instalados em
`~/.claude/base_project/hooks/`. Em especial, `usage-log.js` continua escrevendo no ledger
histórico compartilhado sob `~/.claude/base_project/usage/`; isso mantém `$usagebp` compatível
com todos os registros antigos, sem migração nem divisão de histórico.

Quando um hook Codex é novo ou muda, o Codex pede revisão/confiança do usuário antes de executá-
lo. O installer faz o merge idempotente, mas nunca tenta burlar essa fronteira de segurança.

---

## 5. O catálogo de plugins (`plugins.json`)

**Schema**: `dev/schemas/plugins.schema.json` (JSON Schema draft-07). Raiz exige
`_managed_by` (const `"base_project"`) e `catalog` (array). Cada `catalogEntry` exige
`id`/`name`/`kind` (`mcp`|`cli`|`skill`)/`summary`/`recommend_if`; campos opcionais
incluem `pluginName` (nome real do plugin instalado, quando difere do `id`),
`dependsOn` (ainda não populado — ver seção 5.1), `claude`/`opencode` (blocos de
instalação por engine), `install` (comando CLI).

**Validação**: `dev/scripts/validate-plugins.js` compila o schema com `ajv`+`ajv-formats`,
roda contra o catálogo real, e faz uma checagem extra pós-schema (não expressável em
JSON Schema puro): toda referência em `dependsOn`/`profiles` precisa apontar pra um `id`
que existe de verdade no catálogo. Exporta `validate(path)` — reusado pelos testes e
pelo CI (`npm run validate:plugins`).

### 5.1 Perfis (`profiles`)

Campo raiz opcional: `{ "minimal": ["headroom", "ponytail"], "design": [...], "full": [...] }`.
`/plugins <nome-do-perfil>` reconhece isso em `$ARGUMENTS` e pula direto pra instalação,
sem passar pela recomendação interativa. `dependsOn` por entrada existe no schema mas
**não está populado** — decisão deliberada: as entradas atuais não têm dependência
técnica real entre si (são MCPs/CLIs/skills independentes), popular seria dado falso.

---

## 5.2 Tudo que o projeto tem, organizado por área de atuação

Visão de referência rápida — cada peça com seu nome, tipo, e o que faz. Complementa o
mapa técnico das seções 3/4/5 acima (que explica *como* cada categoria funciona por
dentro); aqui é só *o que existe*, agrupado por pra que serve.

### 🎨 Design / UI / animação
| Nome | Tipo | O que faz |
|---|---|---|
| **Skill UI bundle** (`skill-ui`) | plugin (skill) | Gera direção de design real, remove "cara de IA" (espaçamento, tipografia, estados), cobre acessibilidade. |
| **Emil Kowalski — Design Engineering** (`emil-design-eng`) | plugin (skill, 10 sub-skills) | Animação/polish de componente: easing customizado, transições <300ms, critério de revisão de design engineer sênior. |
| **Impeccable** (`impeccable`) | plugin (skill) | Sistema anti-"design genérico de IA" — 23 comandos, dezenas de regras determinísticas (gradiente roxo, cartão aninhado, etc.). |
| **Taste Skill** (`taste-skill`) | plugin (skill) | Define direção de design a partir do briefing antes de tocar em código — evita hero centralizado, gradiente roxo, emoji em excesso. |
| **StyleSeed** (`styleseed`) | plugin (skill) | Engine de julgamento de design — 74 regras + gate pontuado (0-100) de render/score/revise, com skins de referência compiladas de Stripe/Linear/Vercel/Notion/Toss. Contraparte de geração do `/designreview`: corrige de verdade o que foi criticado. |
| **UX/UI Agent Skills** (`ux-ui-agent-skills`) | plugin (skill) | Biblioteca de 138 design systems + tokens DTCG, specs de componente, auditoria WCAG 2.2, geração de código pra qualquer framework. Mais abrangente e focado em geração de código que o StyleSeed. |
| **`/designreview`** | comando | Critica um design (mockup/screenshot/URL externo, ou algo que o próprio Claude acabou de gerar) contra uma rubrica com base em pesquisa. Roda `contrast-check.js` (WCAG/alvo de toque), depois calibra contra exemplares reais nomeados (Stripe/Linear/Vercel/Notion) antes do julgamento global-antes-local. |

### 🗄️ Banco de dados / infraestrutura
| Nome | Tipo | O que faz |
|---|---|---|
| **Supabase MCP** (`supabase`) | plugin (MCP) | Gerencia tabelas, roda SQL, lê config direto de um projeto Supabase. |
| **PostgreSQL** (`toolbox-postgres`) | plugin (MCP) | MCP Toolbox do Google, prebuilt `postgres` (29 ferramentas, incluindo `execute_sql`). Sem modo read-only próprio: a fronteira é o papel do banco — com um papel só-`SELECT`, escrita e o escape multi-comando que furava o servidor antigo são recusados pelo próprio Postgres (testado ao vivo). |
| **SQLite** (`toolbox-sqlite`) | plugin (MCP) | MCP Toolbox do Google, prebuilt `sqlite` (`list_tables`, `execute_sql`). `file:<caminho>?mode=ro` evita escrita acidental, mas `ATTACH` reabre o arquivo para escrita (testado) — por isso a orientação é apontar para uma cópia. |

### 🔒 Segurança
| Nome | Tipo | O que faz |
|---|---|---|
| **Strix** (`strix`) | plugin (CLI) | Pentest autônomo com prova de exploração real (não só lista estática), roda isolado em Docker. Usado por `/audit` quando instalado. |
| **`/audit`** | comando | Varredura só de segurança, mais funda que o `/scanproject`: vulnerabilidades de dependência, pacotes desatualizados, secrets expostos. Usa o Strix quando instalado. |
| **`scan-skill.js`** | script interno | Varre uma skill de terceiro baixada em busca de padrão suspeito (comando remoto, Unicode escondido) antes de confiar nela. Roda sozinho dentro do `/plugins`. |

### 🧭 Navegador / teste de UI
| Nome | Tipo | O que faz |
|---|---|---|
| **Playwright MCP** (`playwright`) | plugin (MCP) | Controla um navegador de verdade via linguagem natural, pra validar mudança de UI ponta a ponta. |
| **Anthropic Example Skills** (`example-skills`) | plugin (skill) | Inclui `webapp-testing` (checagem automatizada de frontend local) e `mcp-builder` (guia pra construir servidor MCP próprio). |

### 🧠 Orquestração / disciplina de código
| Nome | Tipo | O que faz |
|---|---|---|
| **architect** | subagente | Planeja mudança não-trivial. Só lê, nunca edita. |
| **coder** | subagente | Aplica o plano com edição cirúrgica e escopada. |
| **reviewer** | subagente | Roda lint/typecheck/teste do projeto, monta mensagem de commit, confere se a entrega bate com o pedido (régua de 4 níveis). Não roda `git commit`; a sessão principal commita depois dos checks. |
| **`/scanproject`** | comando | Avalia um projeto existente contra `project-standards.md`, reporta achados. Read-only. |
| **`/cleanproject`** | comando | Avalia organização de arquivo/pasta (arquivo morto, estrutura, duplicação), propõe reorganização. Read-only. |
| **`/fixproject`** | comando | Corrige os achados do `/scanproject` e/ou `/cleanproject`, com reverificação real de cada correção. |
| **`/undo`** | comando | Reverte o último lote de mudança (não commitada ou o último commit), confirmação em tiers por risco. Nunca `reset --hard`/force-push sem gate separado. |
| **`/newgoal`** | comando | Classifica o tipo de meta (`build`/`fix`/`feature`/`process`/`research`) e pesquisa + escreve `GOALS.md`, o plano que `/execgoals` consome. |
| **`/execgoals`** | comando | Executa `GOALS.md` item por item na ordem escrita, verificando cada um antes de marcar como feito. |
| **`/repertoire`** | comando | Pesquisa um assunto a fundo: domínio real (científico/regulatório/cultural/mídia) de um projeto antes do `/newgoal` planejar, **ou** um tópico/tendência avulso ("ouvi isso na mídia, investiga") independente de construir algo. Declara o que consegue pesquisar antes de rodar; confirma sempre. |
| **`/ship`** | comando | Commita e sobe as mudanças pro remoto (GitHub etc.), com checagem de prontidão e guia passo a passo pra cada bloqueio (repo sem remoto, segredo detectado, lint quebrado, divergência com upstream...). Nunca força push, nunca resolve conflito sozinho. |
| **`/pr`** | comando | Abre PR pra branch atual, título/corpo a partir do range de commits real, sobe a branch se preciso e abre sem perguntar. |
| **`/council`** | comando | Pressão-testa uma decisão difícil com 5 perspectivas de conselheiro independentes + veredito. |
| **`/status`** | comando | Lista, só por nome, tudo que está ativo agora + versão do base_project. |
| **Ruflo** (`ruflo`) | plugin (MCP) | Meta-orquestrador multi-agente pesado (~98 agentes especializados, memória vetorial persistente) — infraestrutura, não uma skill única. |
| **Ponytail** (`ponytail`) | plugin (skill) | Disciplina "sempre a solução mais simples que funciona" — reforça o próprio `coder`. |
| **Headroom** (`headroom`) | plugin (CLI) | Comprime output de tool/log/JSON antes de chegar no modelo — economia de token. |

### 🗂️ Contexto do projeto / mapeamento
| Nome | Tipo | O que faz |
|---|---|---|
| **`/bootstrap`** | comando | Sincroniza com o remoto do projeto (pull se estiver atrás), depois mapeia em `graphify-out/` + `repomix-output.xml` — contexto eficiente em token. |
| **`session-start-git-context`** | hook (`SessionStart`) | Injeta o estado do git (branch, mudanças pendentes, commits recentes) no início da sessão, mais os overrides do `rulesonproject` do projeto — evita "cold start". |
| **Menu "o que você deseja fazer agora?"** | instrução (`CLAUDE.md`/`opencode-instructions.md`) | Renderiza `references/command-menu.md` no início de sessão e ao fechar tarefa substancial — lista todos os comandos em linguagem simples. |
| **context7** | MCP (sempre ativo, versão fixada) | Busca documentação atualizada de biblioteca/framework. |
| **filesystem** | MCP opcional (`/plugins`) | Acesso a arquivo restrito aos diretórios passados. Saiu do conjunto sempre-ativo na v1.2.0 (zero uso medido; os agentes têm ferramentas de arquivo nativas). |
| **git** | MCP opcional (`/plugins`) | Operações git estruturadas pelo servidor oficial (`mcp-server-git`, via `uvx`). Substitui o `mcp-git` sempre-ativo (mantenedor individual, sem versão fixada, zero uso medido). |
| **github** | MCP opcional | Lê/escreve issues, PRs e código no GitHub quando o usuário fornece e configura um token pessoal. |

### 🛡️ Qualidade / comportamento automático
| Nome | Tipo | O que faz |
|---|---|---|
| **`loop-detect`** | hook (`PostToolUse`) | Avisa se o mesmo comando repetir 5x seguidas — sinal de que travou. |
| **`post-edit-format`** | hook (`PostToolUse`) | Formata automaticamente só o arquivo que acabou de ser editado. |
| **`validate-goals`** | hook (`PostToolUse`) | Avisa sobre IDs de item duplicados ou fences Mermaid abertas depois de editar um `GOALS.md`; nunca bloqueia a edição. |

### 📦 Instalação / catálogo
| Nome | Tipo | O que faz |
|---|---|---|
| **`/plugins`** | comando | Recomenda e instala plugins do catálogo pro projeto atual, ou instala um perfil pronto. |
| **`/update`** | comando | Confere e aplica atualização do base_project (`git pull` + reroda o installer), com confirmação. |
| **`/updates`** | comando | Consulta atualizações das dependências, ferramentas, MCPs e catálogo do base_project, sem instalar ou atualizar nada. |
| **`/uninstall`** | comando | Remove o que o base_project instalou globalmente, em 3 níveis de confirmação. |
| **`/usagebp`** | comando | Lê o ledger de uso (hook `usage-log`), reporta uso real por projeto, falhas e uma fila priorizada de diagnóstico. Também compara dois baselines anotados, sem tratar menor consumo de token como sucesso isolado. Cobre Claude Code e Codex quando seus hooks estão ativos; opencode não é rastreado. |
| **`install.ps1` / `install.sh`** | script | O instalador de verdade — copia tudo isso pra `~/.claude/`/`~/.config/opencode/`. Também sugere (nunca aplica sozinho) configurar `fallbackModel`. |
| **`validate-plugins.js`** | script | Valida `plugins.json` contra o schema antes de aceitar. |

---

## 6. Os 5 hooks com comportamento real

Todos com efeito de verdade, não só observação. Nenhum **falha** o tool call/sessão que
os disparou (tudo dentro de `try/catch` que engole erro).

### `source/hooks/loop-detect.js` (`PostToolUse`, síncrono)
Mantém um contador por `session_id` (arquivo em `os.tmpdir()`, não em
`~/.base_project/`) da assinatura `tool_name + JSON(tool_input)`. Se a mesma
assinatura repetir 5x seguidas, entrega o aviso **ao modelo** como JSON no stdout
(`hookSpecificOutput.additionalContext`) e nunca bloqueia. Até o GOALS 17 o aviso ia
para stderr com exit 0 — canal que o Claude Code manda só para o log de debug ("Claude
never sees it", documentação oficial de hooks) e que o Codex também ignora; ou seja, o
aviso existia mas ninguém o lia. Existe porque um padrão assim precedeu um acidente real
de perda de dados nesta mesma sessão de desenvolvimento (`git checkout --` repetido).

### `source/hooks/post-edit-format.js` (`PostToolUse`, síncrono)
Depois de `Edit`/`Write`/`MultiEdit` ou do `apply_patch` do Codex num arquivo
`.js`/`.jsx`/`.ts`/`.tsx`/`.json`/`.css`,
roda `biome format --write` **só nesse arquivo** — nunca o projeto inteiro. Escopo
restrito é deliberado: um `biome format .` amplo já causou um incidente de reformatação
não intencional nesta mesma sessão. Procura o `biome.json(c)` subindo a partir do arquivo e
roda o `@biomejs/biome` **do próprio projeto** com o binário atual do Node, a partir do
diretório dessa config (o Biome resolve a config pelo diretório de trabalho). Sem config ou
sem Biome local, não faz nada e não instala nada. Nunca usa `npx`: o
`npx --no-install biome` anterior custava ~500 ms por edição e, em projeto sem Biome,
consultava o registro npm e resolvia o pacote fantasma `biome@0.3.3` (o mesmo bug descrito no
`CLAUDE.md` deste repo). No Claude Code e no Codex é registrado com matcher só de edição, então
não sobe processo em `Read`/`Grep`/`Bash`.

### `source/hooks/validate-goals.js` (`PostToolUse`, síncrono)
Depois de um `Edit`/`Write`/`MultiEdit` ou `apply_patch` que toca qualquer `GOALS.md`, chama o
único verificador em `dev/scripts/validate-goals-structure.js` (instalado em
`~/.claude/base_project/scripts/`). Ele detecta IDs de item duplicados (nas linhas de checklist
que os definem, nos formatos `H.1` e `S16.1`) e blocos Mermaid sem fechamento, entrega os achados
ao modelo como `additionalContext` no stdout e sai com sucesso: é um poka-yoke observável, nunca
um bloqueio que pudesse invalidar uma edição legítima. No Claude Code e no Codex, o registro usa
matcher estreito só para ferramentas de edição; o filtro interno continua como defesa adicional.

### `source/hooks/session-start-git-context.js` (`SessionStart`, matcher `startup|resume|clear|compact`)
Injeta um resumo compacto do estado git (branch, commits à frente/atrás do upstream,
arquivos com mudança não commitada, `git log -3 --oneline`) direto no contexto da
sessão — evita "cold start" (ter que redescobrir o que estava em andamento gastando
tool calls). Mecanismo: stdout puro em exit 0 vira contexto automaticamente (sem
wrapper JSON) — confirmado contra a documentação oficial do Claude Code antes de
implementar, não assumido. **Fica em silêncio (zero stdout) se a árvore estiver limpa e
sincronizada com o upstream** — decisão deliberada de economia de token: a maioria das
aberturas de sessão não tem nada de novo pra reportar. O `git diff --stat` é limitado a 20
arquivos + a linha de resumo, para uma árvore com centenas de mudanças não inundar o contexto.
Também imprime o bloco de overrides do projeto (`source/hooks/project-rules.js`, biblioteca + CLI copiada junto; não é um hook registrado). Por isso o matcher inclui `compact`: um override que sai do contexto deixa de valer em silêncio, então depois de uma compactação só os overrides são impressos e o resumo git não se repete. `fork` fica de fora.

### `source/hooks/usage-log.js` (`PostToolUse` + `UserPromptSubmit`, assíncrono)
Grava um ledger de fatos crus — um arquivo `.jsonl` por sessão por dia em
`~/.claude/base_project/usage/`, uma linha por chamada de tool (`ts`, `session`,
`prompt_id`, `agent_type`, `agent_id`, `cwd`, `tool`, `input`, `response`, `ms`) e uma
linha por prompt de usuário (mesmo cabeçalho + `prompt`), mais uma linha `install` quando
`/plugins`/`$plugins` instala algo (`--install <id> --kind <kind> --origin <catalog|discovery>`).
**Não classifica nada** — toda interpretação (o que está sendo usado, o que nunca foi
tocado) acontece só na leitura, dentro de `/usagebp`/`$usagebp`. O ledger cobre
Claude Code e Codex quando seus hooks estão ativos; opencode não tem esse registro. A
decisão deliberada de manter o hook burro existe porque uma versão anterior classificava no momento da escrita e
sub-reportava plugins que na verdade estavam em uso (ver `dev/scripts/NPInstructions.md`).
Input grande é truncado pra um `Write` não inflar o ledger; sobrevive a input circular sem
lançar exceção; cada entrada é uma linha só, então uma escrita corrompida não contamina as
vizinhas.

**Retenção**: o ledger é mantido indefinidamente por padrão — é o que o `/usagebp` lê, então apagar histórico é decisão do usuário, nunca automática.
`dev/scripts/ledger-prune.js --keep-days <N>` (ou `--before <YYYY-MM-DD>`) lista os arquivos
`YYYY-MM-DD-<sessão>.jsonl` anteriores ao corte sem apagar nada; só com `--apply` apaga
exatamente esses arquivos inteiros. Nada mais do diretório (`.zero-use-tracking.json`, uma nota
do usuário) é tocado.

**Importante**: editar esses arquivos em `source/hooks/` não muda o comportamento da sua
sessão atual — o `settings.json` real só é atualizado rodando o installer de novo (ele
faz merge idempotente na lista de hooks, preservando qualquer hook seu que não seja do
base_project).

---

## 7. Scan de segurança pra skill de terceiro (`dev/scripts/scan-skill.js`)

Node puro (decisão deliberada: não depender de `rg`/ripgrep estar instalado no sistema
do usuário). Varre um diretório recursivamente (pula `.git`/`node_modules`/`.venv`/
`__pycache__`, pula arquivos binários via detecção de byte NUL, ignora arquivos >2MB) e
testa 6 regras de regex de alto sinal: Unicode de largura zero, `curl`/`wget | sh`,
PowerShell `-EncodedCommand` com base64, `eval(atob(...))`, `child_process.exec` com
interpolação de string. Retorna findings com arquivo+linha; nunca lança exceção, nunca
apaga nada — puramente consultivo.

**Integrado ao `/plugins`**: depois de instalar uma entrada `kind: skill` que baixa
arquivos localmente (`npx skills add`), o comando roda esse scanner na pasta resultante
antes de dizer que está pronta pra uso.

Sincronizado pelo installer pra `~/.claude/base_project/scripts/scan-skill.js`; as skills
Codex reutilizam esse caminho compartilhado.

---

## 8. Testes (`dev/tests/`, `node:test`)

`npm test` = `node --test dev/tests/*.test.js`. Sem framework externo (Jest/Vitest) —
`node:test` nativo, zero dependência nova. A suíte cobre:

- `loop-detect.test.js` / `post-edit-format.test.js` / `validate-goals-structure.test.js`
  / `session-start-git-context.test.js` / `usage-log.test.js` — os 5 hooks, o checker e o
  arquivo ativo/arquivo histórico de `GOALS.md`
- `scan-skill.test.js` — as 6 regras do scanner + falsos-positivos (binário,
  `node_modules`)
- `validate-plugins.test.js` — o validador de schema, incluindo casos malformados de
  propósito
- `contrast-check.test.js` — as regras de contraste WCAG e tamanho mínimo de alvo de
  toque usadas por `/designreview`
- `codex.test.js` — paridade nominal 21/21, frontmatter das skills, instalação
  idempotente e preservação de hooks/skills do usuário
- `project-rules.test.js` — chave do projeto (worktrees compartilham), armazenamento, trava de regras protegidas, âncora e `stale`, limite do bloco, `adopt` e o hook `SessionStart` (inclui `compact`)
- `rulesonproject-command.test.js` — contrato do comando nas 4 variantes, Tier D do `/uninstall` e matcher `compact` nos instaladores
- `delivery-rule.test.js` — contrato da regra `Delivery` nos 3 blocos globais, nos reviewers, em `/execgoals`, `/fixproject`, `/ship` e `/pr` (sem pedido de confirmação de commit ou PR)
- `vistoria.test.js` — checagens determinísticas do `/vistoriador` (CS1, UI1, UI3, MAP1, MAP4, `bp-exception`) e o CLI
- `vistoriador-command.test.js` — contrato do comando nas 4 variantes, a referência `code-standards.md` e a seção `Code structure` dos três blocos de regras globais
- `lean-agent-docs.test.js` — contrato do GOALS 21: referência ai-writing-standard idêntica nas duas cópias, executor-v1 nos quatro `newgoal`/`execgoals`, bullet BLUF uma vez em cada regra global, goal-types com o parágrafo do `check:`, regras do lint.
- `ui-verification-rule.test.js` — paridade byte a byte da seção `### UI verification &
  screen control` nos três blocos globais, posicionamento correto, vocabulário por runtime,
  e que os agentes `reviewer`/variantes de `/designreview` não aceitam mais screenshot
  isolado como prova
- `cdp-modifier.test.js` — contrato dos oito hosts, cláusulas da referência e fixtures de
  listener por sistema operacional
- `install-opencode.test.js` — merge do `opencode.jsonc`: comentários, entradas do usuário,
  idempotência, posse dos MCPs, arquivo ilegível intocado
- `mcp-servers.test.js` — `config.toml` do Codex (formato antigo dos dois instaladores,
  tabela editada pelo usuário intocada, CRLF, chave pontilhada/tabela inline sem duplicar),
  aposentadoria no Claude só com a definição exata, e versão fixada nos MCPs distribuídos
- `command-paths.test.js` — nenhum comando distribuído roda `dev/scripts/*.js` relativo ao
  projeto do usuário (sempre via `<repo>` de `~/.base_project/repo-path.txt`)
- `goals-archive-index.test.js` / `ledger-scale.test.js` — checksums do arquivo de GOALS e
  leitores do ledger acima do limite de argumentos do V8 (150 mil eventos)
- `ledger-prune.test.js` — retenção opt-in: dry run não apaga, o dia do corte fica, arquivos que
  não são do ledger ficam, argumento inválido não apaga nada
- `adapters`, `audit`, `config-store`, `doctor`, `drift`, `lint-config`, `resolve-layers`,
  `secrets`, `snapshot`, `sync`, `tasks` `.test.js` — cobrem a unified layer estacionada;
  saem junto com ela

Escopo deliberado: testa lógica de instalador/hook/script, não "qualidade" de skill —
mesmo princípio que a pesquisa achou no próprio ECC (maior projeto do gênero, só testa 2
coisas de conteúdo de skill em ~130 arquivos de teste).

---

## 9. CI (`.github/workflows/ci.yml`)

Dois jobs:

1. **`validate`** (ubuntu-latest): `npm ci` → `npm run verify` (Biome, TypeScript sobre os
   arquivos com `// @ts-check` — hooks e helpers do instalador —, schema de plugins,
   dependências não usadas, testes e auditoria de dependências de produção). Dependabot
   abre PRs semanais separados para npm e GitHub Actions; não há auto-merge.
2. **`install-test`** (matriz `ubuntu-latest`/`windows-latest`/`macos-latest`): roda
   `dev/scripts/install.sh`/`install.ps1` de verdade contra um `$HOME` descartável (via
   os overrides `CLAUDE_HOME`/`OPENCODE_HOME` e
   `BASE_PROJECT_CODEX_ROOT`/`BASE_PROJECT_AGENTS_ROOT`),
   confere que os artefatos-chave existem e que `settings.json` é JSON válido, e roda o
   installer uma 2ª vez pra confirmar idempotência. Desde o GOALS 17 também roda
   `npm ci` + `npm test` em cada SO: até então os testes só rodavam no Ubuntu enquanto a
   validação do dia a dia acontecia no Windows, e um teste dependente de plataforma ficou
   vermelho no CI por um mês sem ninguém notar. Depois dos testes unitários, cada SO também
   executa separadamente `npm run smoke:cdp`.

`biome.json`/`tsconfig.json` (raiz — ver seção 2 sobre por que não estão em `dev/`)
escopam `source/hooks/**/*.js`, `dev/scripts/*.js`, `dev/tests/**/*.js` — sem isso o
Biome varre `.opencode/`, `graphify-out/`, e outro conteúdo gerado/de terceiros que não
devia ser lintado.

---

## 10. Decisões de arquitetura que valem lembrar

### Planos executor-v1 (GOALS 21)

- Um plano novo traz a linha `Format: executor-v1`; cada item tem `tier`, `gate`, `after`, `files`, `do` e `check`, e nenhuma escolha de design fica em aberto (D1).
- Os tiers são neutros (`light`/`standard`/`strong`/`user`); o Claude Code mapeia para haiku/sonnet/opus por chamada de subagente, e opencode/Codex usam `coder` para light/standard e a sessão principal para strong (D2).
- Quem prova o item é o `/execgoals`, rodando o `check:`; o relato do executor nunca é prova (D3).
- Falhou: mais uma tentativa no mesmo tier, uma no tier acima, depois `blocked:` e parada (D4).
- Um plano executor-v1 é arquivado quando só restam itens do dono, que vão para `## Owner backlog`; planos antigos seguem a regra antiga (D5).
- `npm run verify` inclui `lint:ai-style` (o lint roda no CI pelo mesmo `verify`).

- **Zero pegada em projeto consumidor** — regra central, não negociável. Tudo vive em
  `~/.claude/`/`~/.config/opencode/`.
- **`source/` → instalado é sempre um passo manual** (rodar o installer) — nunca
  automático, nunca silencioso, porque muda comportamento de toda sessão futura.
- **Merge, nunca overwrite** — todo arquivo gerenciado carrega o marcador
  `base_project:managed`; se existir um arquivo no destino sem esse marcador, o
  installer pula e avisa em vez de sobrescrever.
- **Catálogo à la carte, não bundle monolítico** — decisão deliberada e contrária ao
  padrão do ECC (que empacota tudo em 1 plugin só); ver ROADMAP para o raciocínio.
- **Prefira reimplementar como instrução a instalar dependência de terceiro** quando o
  valor real cabe em um parágrafo — aplicado às 4 skills de orquestração de prompt
  pesquisadas (caveman/skill-router/loop-verifier/task-sizing); nenhuma foi instalada,
  os textos relevantes foram portados direto pro `CLAUDE.md`/`reviewer.md`.
- **Hooks nunca bloqueiam por engolir exceção** — `loop-detect`/`post-edit-format`
  sempre em `try/catch`, sempre retornam sem quebrar o tool call que os disparou.

Para o histórico completo de *por que* cada decisão foi tomada (pesquisa, comparação com
ECC, trade-offs descartados), ver `ROADMAP.md`.
