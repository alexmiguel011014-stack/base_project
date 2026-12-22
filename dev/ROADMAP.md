# base_project — roadmap vivo

Este arquivo não é um plano fechado. É um lugar para acumular ideias de melhoria conforme
formos vendo o que outros projetos (ECC, Superpowers, e o que mais aparecer) fazem bem —
comparar, decidir o que faz sentido *para este projeto especificamente* (não copiar por
copiar), e registrar decisões em aberto até serem resolvidas.

Formato de cada item: **o que é** → **por que pode importar** → **status**.
Status possíveis: `ideia` (ainda não decidido) · `decidido: fazer` · `decidido: não fazer` ·
`fazendo` · `feito`.

---

## Como conversar melhor comigo (Claude) neste projeto

Antes das ideias técnicas — isto também é uma "melhoria de sistema", só que do lado da
colaboração, não do código.

- **Prefiro perguntas curtas e frequentes a relatórios densos de uma vez.** Quando eu
  despejar uma análise grande sem checar alinhamento antes, é um sinal de que preciso
  parar e perguntar, não assumir que mais detalhe é sempre melhor.
- Se uma resposta minha não fizer sentido, é sempre válido dizer "não entendi" — isso é
  mais rápido pra nós dois do que eu adivinhar e você decifrar depois.
- Este arquivo existe justamente para eu não precisar recomeçar do zero a cada sessão —
  se uma decisão já foi tomada aqui, não vou reabrir sem motivo novo.

---

## Referências externas (o que estamos usando como inspiração)

| Projeto                                                     | O que é, em uma frase                                                                                                                                                                                                                                                                                           | Por que olhamos ele                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ECC](https://github.com/affaan-m/ECC)                       | Suíte completa de disciplina de engenharia (68 agentes, 287 skills, hooks, aprendizado entre sessões, segurança dedicada). 239k estrelas, comunidade ativa.                                                                                                                                                   | Mesma "família" conceitual do base_project (harness de automação pra Claude Code), mas em escala de plataforma madura — bom espelho para ver o que falta aqui.                                                                                                  |
| [Superpowers](https://github.com/obra/superpowers)           | Framework de skills que se auto-ativa: brainstorming → plano → implementação com TDD → revisão por agente "fresco" → fechamento. ~124k estrelas.                                                                                                                                                          | É o "passa o comando e ele te guia" que você lembrava de ter visto — mais focado em*disciplina de processo* que em cobertura de integrações. Vale estudar o padrão de skills auto-ativadas (sem precisar digitar `/nome-do-comando`).                     |
| [caveman](https://github.com/JuliusBrussee/caveman)          | Skill que comprime prompt/resposta mantendo fatos técnicos intactos: ~65% menos token na resposta, ~46% menos no contexto. 6 níveis de intensidade (lite → ultra). 97k+ estrelas.                                                                                                                             | Confirma o mecanismo que você lembrava — existe de verdade, não foi imaginação.                                                                                                                                                                                |
| [skill-router](https://github.com/hussi9/skill-router)       | Skill que roda sozinha no início de toda sessão, decide (triagem de 3 perguntas) se a tarefa é trivial ou não, e se não for, escaneia as pastas de skills instaladas e casa nome/descrição delas com o prompt — sem precisar você chamar nada manualmente.                                              | É o "roteador" que você estava desenhando de cabeça. Responde a pergunta técnica de como ele acharia as skills certas:**não é via graphify** (isso mapeia código, não catálogo de skills) — é escaneando `~/.claude/skills/` e comparando texto. |
| [loop-verifier](https://github.com/tech1ee/claude-loop-plan) | Agente separado, roda depois da implementação, sem ver a narrativa de quem implementou — só confere se o que foi entregue bate com o que foi pedido originalmente (existe, é substancial, está conectado, e de fato funciona quando executado). Retorna só`passed` / `gaps_found` / `human_needed`. | É a "auditoria de fechamento" que você perguntou: "o prompt que te mandei confere com o que foi feito?". Nome técnico: verificação adversarial/independente.                                                                                                   |
| _(espaço para o próximo que você trouxer)_             |                                                                                                                                                                                                                                                                                                                  |                                                                                                                                                                                                                                                                     |

---

## Arquitetura em discussão: pipeline de orquestração de prompt

Isto é maior que um item de "ideia levantada" — é uma pergunta de arquitetura que você
trouxe sobre como o base_project deveria processar cada prompt seu, do início ao fim.
Documentado aqui em detalhe porque tem várias peças interligadas; nenhuma parte está
decidida ainda.

**A pergunta original**: quando você manda um prompt, ele deveria passar por um fluxo
que (1) comprime o prompt sem perder intenção, (2) decide se a tarefa é pequena ou
grande, (3) se for grande, ativa só as skills da área certa (ex: prompt de design →
só skills de design, não todo o catálogo), e (4) no final, confere se a entrega bateu
com o pedido original.

**Os 4 estágios, e o mecanismo real que cada um usaria** (todos confirmados existindo
de verdade, nenhum inventado):

1. **Simplificar o prompt** → mecanismo real: [caveman](https://github.com/JuliusBrussee/caveman).
   Comprime mantendo fatos técnicos intactos.
2. **Classificar tamanho da tarefa** (trivial vs. grande) → não achamos ainda um
   projeto específico só pra isso citado nesta conversa, mas é uma peça padrão em
   frameworks de roteamento (ex: roteadores de modelo que mandam tarefa trivial pro
   modelo mais barato, tarefa complexa pro mais caro). Precisa de pesquisa própria
   se formos atrás de um mecanismo pronto, em vez de decidir esse critério nós mesmos.
3. **Rotear pras skills certas, só se a tarefa for grande** → mecanismo real:
   [skill-router](https://github.com/hussi9/skill-router). Confirma a sua pergunta
   técnica: ele **não usa graphify** — graphify mapeia estrutura de código de um
   projeto, não catálogo de skills disponíveis. O skill-router escaneia
   `~/.claude/skills/` (e pastas equivalentes) e casa nome/descrição da skill contra
   o texto do prompt.
4. **Auditar se a entrega bateu com o pedido** → mecanismo real:
   [loop-verifier](https://github.com/tech1ee/claude-loop-plan). Agente separado,
   sem ver a narrativa do implementador, que confere contra os requisitos originais.

**O risco que você apontou é real**: se o casamento skill↔prompt for só por
palavra-chave simples, um prompt de design mal interpretado pode ativar skill errada
("se eu pedisse design e ele me entregasse algo relacionado a outra área"). Isso é
uma preocupação legítima de qualquer sistema de roteamento por texto — não tem solução
mágica, só mitigação (descrições de skill bem escritas e específicas, e a etapa de
verificação do item 4 pegando o erro depois, se o roteamento errar antes).

**Sobre "sempre precisamos usar esses agentes?"**: não — essa é exatamente a função do
estágio 2 (classificar tamanho). Um pipeline bem desenhado teria um degrau de saída
rápida: se o prompt for trivial ("como se fala laranja em inglês"), a resposta sai
direto, sem passar pelos estágios 1/3/4. Só tarefas que justificam o custo do aparato
completo (tipo "construa um projeto do zero") passam por tudo.

### Decisão: reimplementar como instrução, não instalar nenhuma das 4 skills

Pesquisa dedicada (4 agentes em paralelo, cada um lendo os repositórios reais via GitHub
MCP — código-fonte, contagem de estrelas/forks real, histórico de commit, licença — não
estimativa) avaliou cada mecanismo dos 4 estágios contra o critério "vale instalar como
dependência, ou o efeito cabe num parágrafo de instrução dentro do próprio
base_project?". Veredito unânime nos 4 casos: **reimplementar, não instalar.**

| Estágio | Mecanismo pesquisado | O que a pesquisa achou | Veredito |
|---|---|---|---|
| 1. Comprimir prompt | caveman | Todo o efeito está num arquivo `.md` de ~5KB (é engenharia de prompt pura, sem algoritmo de compressão real). O repositório de verdade é um monorepo de 8MB+ (Go, proxy que chama APIs externas, extensão de navegador, servidor MCP, banco de stats) — instalar isso traria muito mais superfície que o efeito buscado. A v2 (o "rewriter" que faz a compressão de fato) é licenciada sob Business Source License (não é open-source completo) e quebra uso offline. 97.546★ em ~4 meses é uma curva de crescimento anômala para um projeto essencialmente mantido por uma pessoa só — tratar com ceticismo, não como sinal de qualidade validada. | Não instalar. Copiar só o texto da regra (evitar palavras de preenchimento, preservar negações/números/código ao pé da letra, níveis de intensidade). |
| 2. Classificar tamanho da tarefa | (nenhum projeto específico encontrado) | Não existe um padrão real e maduro pra isso no mundo de agent harness. Os dois maiores frameworks do nicho — Superpowers (270.801★) e ECC (239.504★) — **não têm** essa etapa como componente separado: deixam implícito no julgamento do próprio modelo. O Claude Code também não tem isso nativo (há uma issue aberta e sem resposta pedindo exatamente isso). | Não construir nada. Isso já é uma capacidade implícita do raciocínio do modelo — no máximo, vale uma frase de instrução pedindo pra eu mesmo avaliar o tamanho antes de acionar aparato pesado. |
| 3. Rotear pra skill certa | skill-router | A parte "IA decide" do skill-router é redundante com o que o Claude Code já faz nativamente (contexto + matching semântico via o próprio modelo, não regex). A parte que faz algo tecnicamente novo é um hook em regex puro (`router.py`) — com exatamente o mesmo risco de má-classificação que você apontou como preocupação, não resolvido, só maquiado de determinístico. Adoção real muito baixa (17★, 0 forks, histórico de commit reescrito — sinal de um crash/recuperação). | Não instalar — é estritamente pior que o roteamento semântico nativo do Claude Code (que já é como o `/plugins` e as outras skills do base_project funcionam hoje). |
| 4. Auditar entrega vs. pedido | loop-verifier | Não é software distinto — é um template de prompt (~150 linhas) dentro de um framework bem maior (`loop-skills`, ex-`claude-loop-plan`). O isolamento "sem ver a narrativa do implementador" vem inteiramente do mecanismo nativo de subagente do Claude Code (contexto novo, sem memória da conversa de implementação) — o mesmo mecanismo que o `Agent`/`reviewer` do base_project já usa. Projeto solo, 0★, ~2 meses de idade. | Não instalar, mas a régua de 4 níveis (existe / é substancial / está conectado / tem prova comportamental) é um padrão bom o bastante pra copiar como texto — candidato natural a entrar no prompt do subagente `reviewer` (`source/claude/agents/reviewer.md`). |

**Por que isso bate com a identidade do base_project**: os 4 vereditos convergem pro
mesmo padrão (valor real cabe em um parágrafo, o resto é peso morto ou redundante com o
que o Claude Code já faz sozinho) — exatamente a mesma lógica que já guiou remover
CodeBurn/Brave Search e preferir catálogo à la carte sobre bundle monolítico. Nenhuma
dependência nova, nenhuma superfície de instalação nova.

**Status geral**: `feito`. Implementação real, nos 4 arquivos distribuídos (par Claude
Code/opencode, como todo o resto do projeto):
- **Estágio 4** (auditar entrega vs. pedido) → seção "Verifying the delivery matches the
  original ask" em `source/claude/agents/reviewer.md` e `source/opencode/agent/reviewer.md`:
  os 4 gates do loop-verifier (exists/substantive/wired/behavioral-proof) portados como
  checklist, com a regra de "evidência coletada agora > resumo da conversa" explícita.
- **Estágios 1 e 2** (compressão + julgamento de tamanho) → seção "Task Sizing & Response
  Discipline" em `source/CLAUDE.md` e `source/opencode-instructions.md`: uma regra de
  degrau de saída rápida pra tarefa trivial (sem invocar subagentes/planos), e a regra de
  terseness por padrão preservando código/números/negações ao pé da letra — mesmo
  conteúdo do texto do caveman, sem o repositório.
- **Estágio 3** (rotear pra skill certa) → nada a implementar. A pesquisa confirmou que o
  matching semântico nativo do Claude Code (contexto + descrições de skill) já faz isso
  melhor que o skill-router pesquisado — reimplementar aqui seria regressão, não ganho.

Sincronizado via `install.ps1` real e confirmado nos arquivos instalados
(`~/.claude/CLAUDE.md`, `~/.claude/agents/reviewer.md`).

---

## Escopo do projeto (o que vamos trabalhar agora)

Pesquisa sistemática, não por impressão — 3 agentes em paralelo leram de verdade (via
GitHub MCP, não estimativa) cada área do repositório do ECC: (1) catálogo de skills,
comandos e plugins; (2) hooks, MCP, CI e automação; (3) docs, testes, segurança, memória
e suporte multi-harness. Dessa pesquisa, 5 lacunas se destacaram por serem baratas de
fechar e terem retorno real mesmo num projeto pessoal — **são elas que compõem o escopo
ativo do projeto agora**. Os detalhes completos de cada uma (com implementação sugerida)
estão nos itens 1, 2, 7, 8 e 10 da seção "Ideias levantadas" abaixo.

| # | Lacuna                                                   | O que o ECC faz, concretamente                                                                                                                                                                                                                                                                                                                                                                                           | Item detalhado                                                            |
| - | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| A | Testes automatizados mínimos                            | ~130 arquivos de teste, mas**só 2 testam conteúdo de skill** — o resto é tudo plumbing de instalador/hook/script. Nem o ECC testa a "qualidade" das 287 skills.                                                                                                                                                                                                                                                | [Item 1](#1-testes-automatizados-para-o-dashboard)                         |
| B | Hooks com bloqueio de verdade, não só observação     | `cost-tracker.js` (Stop: soma tokens→USD por sessão), `ecc-context-monitor.js` (PostToolUse: avisa sobre contexto/custo/**loop de repetição** — mesmo tool+params 5x seguidas), `post-edit-format.js` (PostToolUse: roda Biome/Prettier `--write` automaticamente), `pre-compact.js` (resume a sessão antes de compactar o contexto). Todos leves, sem pressupor equipe/empresa.                   | [Item 2](#2-hooks-com-bloqueio-de-verdade-não-só-observação)           |
| C | Perfis de instalação com dependência entre plugins    | `install-profiles.json`: 7 presets nomeados (`minimal`, `core`, `developer`, `security`, `full`...). `install-components.json`: apelidos amigáveis. `install-modules.json`: grafo de dependência + metadados de custo/estabilidade.                                                                                                                                                                    | [Item 7](#7-perfis-de-instalação-com-dependência-entre-plugins)         |
| D | Schema validando o formato do catálogo                  | 10 arquivos de JSON Schema (`provenance`, `install-modules`, etc.) validam a forma de cada manifest antes de aceitar.                                                                                                                                                                                                                                                                                                | [Item 8](#8-schema-validando-o-formato-do-pluginsjson)                     |
| E | Scanner de segurança leve (não o AgentShield completo) | Importante: o "AgentShield" com 1282 testes/102 regras**não mora no repo do ECC** — é outro repositório (`agentshield`), citado uma vez, não verificado por nós. O que o ECC *de fato* documenta em `the-security-guide.md` são receitas simples: lista de permissão negada, e um `rg` (ripgrep) procurando por Unicode de largura zero / padrões `curl\|bash` em skills antes de confiar nelas. | [Item 10](#10-scan-leve-de-segurança-antes-de-instalar-skill-de-terceiro) |

**Ordem de implementação decidida**: 8 → 7 → 1 → 2 → 10. Schema (8) e perfis/dependência
(7) mexem no mesmo `plugins.json`, então vêm juntos primeiro; testes (1) vêm em seguida
já cobrindo o que mudou nos dois primeiros; hooks (2) depois; scan de segurança (10) por
último.

**Progresso**: 8 ✅ feito · 7 ✅ feito · 1 ✅ feito · 2 ✅ feito · 10 ✅ feito — escopo ativo
concluído. Ver "Pós-conclusão" abaixo para a lista de revisão futura, e a nota sobre
`settings.json` no item 2 (hooks só entram em vigor rodando o instalador de novo).

**Critério de "pronto" por item** (execução real, não sensação — mesmo princípio do
loop-verifier discutido na seção de arquitetura acima):

- **Item 8**: existe um schema e um `plugins.json` malformado de propósito, ao validar
  contra o schema, é rejeitado com erro claro.
- **Item 7**: `plugins.json` tem `dependsOn` funcional e pelo menos 2 presets nomeados
  (`minimal`/`full`) resolvendo pra um subconjunto correto de plugins.
- **Item 1**: existe `tests/` com um comando único que roda tudo e sai com código 0 se
  passar, não-zero se falhar — cobrindo a lógica do dashboard/`log-usage.js` alterada
  pelos itens 7 e 8.
- **Item 2**: os hooks descritos (loop-detection, auto-format, etc.) de fato disparam em
  um cenário de teste manual reproduzível.
- **Item 10**: rodar o scanner contra uma skill de teste com um padrão suspeito
  propositalmente embutido, e ele detectar.

---

## Descartado: `decidido: não fazer` (áreas do ECC investigadas e rejeitadas)

Estas áreas do ECC foram investigadas a fundo e **decididas contra** — motivo real
listado, não "sem tempo". Não reabrir sem fato novo (ex: base_project ganhar
contribuidores externos, ou passar a orientar múltiplas linguagens).

- **287 skills de conteúdo** — redundante com o que o modelo já sabe; só a parte
  *meta* (ex: skill-scout) teria valor, não o volume.
- **94 comandos por linguagem/workflow de equipe** — fora do escopo de instalador de
  propósito único.
- **30 MCP servers catalogados** — maioria comercial/de equipe; nosso catálogo enxuto
  (4 sempre ativos) já segue o próprio conselho do ECC de "menos de 10 ativos".
- **`integrations/` (protocolo AURA)** — nicho de terceiro, sem relação com o escopo.
- **CI de 11 workflows, matriz completa, SLSA3** — proporcional a 239k estrelas, não a
  um instalador pessoal sem contribuidores externos.
- **`orch-review.workflow.js`** (revisor multi-agente + cético adversarial) — bom
  padrão, mas pensado pra múltiplos contribuidores; revisão manual resolve pra um
  mantenedor só (era também o item 11 de "Ideias levantadas" — mesma decisão).
- **~55 scripts de manutenção** (dashboards de operador, vídeo de release, Discord) —
  ferramentas de escala de comunidade.
- **`rules/` por linguagem/framework** (10 sempre-instalados + 21 pastas) — vai contra
  a premissa de zero arquivo escrito no repositório do usuário.
- **`docs/` multi-idioma (~40 arquivos, 12 idiomas)** — só se justifica com
  contribuidores/tradutores externos.
- **`continuous-learning-v2`** (modelo Haiku em background extraindo "instintos") —
  engenharia real, mas prioridade de time/power-user, não de mantenedor único.
- **Adaptadores multi-harness** (`.cursor/`, `.codex/`, `.gemini/`) — nenhum é cópia
  mecânica (confirmado lendo os 3), mas não vale construir preventivamente — hoje só
  Claude Code + opencode existem de verdade aqui.
- **Modelo de plugin monolítico do ECC** (tudo em 1 plugin só) — não é uma lacuna, é
  uma diferença de arquitetura deliberada: o `plugins.json` à la carte do base_project
  já é mais alinhado com "instale só o que você quer". Não copiar.

---

## Ideias levantadas

### 1. Testes automatizados para o dashboard

**O que é**: hoje toda validação é manual (`node --check`, chamadas reais à API testadas
à mão). Confirmado por pesquisa (ver Gap analysis, item A): mesmo o ECC, com ~130
arquivos de teste, só testa 2 coisas de conteúdo de skill — o resto é tudo plumbing de
instalador/hook/script, não "qualidade" do que a skill faz. Isso importa porque define
o escopo certo aqui: testar a lógica do dashboard/`log-usage.js`, não tentar testar
"qualidade" de plugin — nem o ECC faz isso.
**Por que pode importar**: nesta sessão, um bug real (`installed` não refletindo `claude plugin list`) só foi achado porque testei manualmente — um teste automatizado teria
pego isso muito antes, e teria evitado o acidente do `git checkout --` que apagou
trabalho não commitado (um teste rodando localmente teria dado segurança pra reverter
com mais confiança).
**Status**: `feito`, mas **não como descrito acima** — o alvo original (a lógica do
dashboard/`log-usage.js`) deixou de existir junto com o dashboard (item 13). O que a suíte
cobre hoje é o que sobreviveu: `dev/tests/` com 5 arquivos (`loop-detect`,
`post-edit-format`, `scan-skill`, `session-start-git-context`, `validate-plugins`), rodando
por `npm test` (`node --test dev/tests/*.test.js`). O critério de "pronto" da tabela de
escopo (um comando único, exit 0/não-zero) foi cumprido; o texto de "o que é" acima ficou
como registro histórico da motivação, não descreve mais o estado atual.

### 2. Hooks com bloqueio de verdade, não só observação

**O que é**: hoje o base_project só tem hooks observacionais (`PostToolUse`/`Stop`/
`UserPromptExpansion`, todos só logam pro dashboard, nenhum bloqueia nada). Confirmado
por pesquisa (Gap analysis, item B) que o ECC tem hooks pequenos e concretos com
comportamento real:

- `cost-tracker.js` (Stop): soma tokens→USD por sessão.
- `ecc-context-monitor.js` (PostToolUse): avisa sobre contexto/custo alto, **e detecta
  loop de repetição** (mesma ferramenta+parâmetros 5x seguidas).
- `post-edit-format.js` (PostToolUse): roda Biome/Prettier `--write` automaticamente
  depois de editar.
- `pre-compact.js`: resume a sessão antes dela ser compactada, pra não perder contexto.
  Nenhum desses pressupõe equipe/empresa — são leves e generalizáveis.
  **Por que pode importar**: um hook de detecção de loop, por exemplo, teria sinalizado o
  padrão repetitivo que levou ao acidente do `git checkout --` nesta sessão. Auto-format
  ao editar também é ganho direto e barato.
  **Implementação real**: escopo reduzido a 2 dos 4 hooks do ECC (decisão explícita —
  `cost-tracker` exigiria uma tabela de preços por modelo/token de manutenção instável;
  `pre-compact` precisaria confirmar se esse hook event existe de verdade no Claude Code
  atual, não confirmado nesta rodada). `source/hooks/loop-detect.js` (PostToolUse,
  síncrono): mesma tool+input 5x seguidas emite aviso em stderr, sem nunca bloquear —
  estado por `session_id` em `os.tmpdir()`, não em `~/.base_project/`.
  `source/hooks/post-edit-format.js` (PostToolUse, síncrono): após `Edit`/`Write`/
  `MultiEdit` num arquivo `.js`/`.jsx`/`.ts`/`.tsx`/`.json`/`.css`, roda
  `biome format --write` **só nesse arquivo** (nunca o projeto inteiro — a decisão de
  escopo restrito foi deliberada, pra não repetir o incidente de reformatação ampla desta
  mesma sessão). Testado de verdade: o detector avisa exatamente na 5ª chamada idêntica e
  fica em silêncio antes disso; o auto-format formata de verdade um arquivo desformatado
  quando rodado dentro do escopo do `biome.json` do projeto (e corretamente não faz nada
  fora dele, por não haver config de Biome pra seguir). `install.ps1`/`install.sh`
  atualizados para sincronizar `source/hooks/*.js` para `~/.claude/base_project/hooks/` e
  registrar os dois no `PostToolUse` do `settings.json` (idempotente, mesmo padrão de
  merge do `log-usage.js`) — **isso só entra em vigor rodando o instalador de novo**, não
  foi aplicado automaticamente no `settings.json` real desta máquina durante a
  implementação (mudar hooks ativos é uma ação que afeta como toda sessão futura se
  comporta, não algo pra fazer silenciosamente).
  **Status**: `feito` · escopo: ativo (item B do escopo do projeto).

### 3. Memória entre sessões

**O que é**: ECC extrai padrões de sessões passadas em "instincts" reutilizáveis. Temos
Memory (o sistema de memória do Claude, já ativo) mas nada *específico do projeto* — o
dashboard não aprende nada sobre como você usa o base_project ao longo do tempo, só
contabiliza eventos.
**Por que pode importar**: pode ser redundante com a memória geral do Claude — vale
decidir se faz sentido algo project-specific ou se a memória geral já resolve.
**Decisão**: não construir. O Memory nativo do Claude já cobre esse caso (memórias tipo
`project` sobre o próprio base_project) — uma 2ª camada de aprendizado dentro do
dashboard duplicaria isso, mesma lógica que já rejeitou o `continuous-learning-v2` do
ECC (ver "Descartado" acima).
**Status**: `decidido: não fazer`.

### 4. Skills auto-ativadas em vez de comandos digitados

**O que é**: no Superpowers, skills disparam sozinhas quando o contexto bate, sem
precisar digitar `/nome`. O base_project hoje é 100% opt-in via comando explícito
(`/plugins`, `/dashboard`, etc.) ou skill chamada por nome.
**Por que pode importar**: mais fricção pra você lembrar de invocar manualmente vs.
mais "mágica"/imprevisibilidade se ativar sozinho. Trade-off real, não óbvio qual lado
é melhor pra um projeto pessoal pequeno.
**Decisão**: adicionar auto-ativação, mas com escopo restrito a **sugestão, nunca
instalação**. Implementado em `source/CLAUDE.md` e `source/opencode-instructions.md`
("Plugin auto-suggestion"): ao começar trabalho substancial num projeto (mesmo gatilho
do check de `graphify-out/` já existente), eu confiro o catálogo de plugins uma vez
contra o projeto e, se um `recommend_if` bater claramente e não estiver instalado,
menciono uma vez, sem interromper a tarefa principal — nunca rodo `/plugins` ou instalo
nada por conta própria. Generaliza um padrão que já existia parcialmente (o check de
`/bootstrap` e a menção a `/plugins` em `audit.md`), sem violar a regra de zero efeito
colateral surpresa.
**Status**: `feito`.

### 5. Dashboard web (atual) vs. app Electron

**O que é**: hoje o dashboard é um servidor Node local + página no navegador
(`http://127.0.0.1:4317`). Uma alternativa seria empacotar como app desktop via
Electron (ícone na bandeja, notificações nativas, não depende de abrir navegador).
**Prós do dashboard web atual**: zero dependência nova, já funciona em qualquer SO sem
build separado, mais fácil de auditar (é um `.js`, não um bundle).
**Contras do Electron**: runtime pesado (~100-200MB de Chromium) pra um dashboard
simples de leitura, mais superfície pra manter (build multiplataforma, updates
próprios), vai contra a filosofia de "instalador leve, zero dependência pesada".
**Decisão**: manter o dashboard web atual. Fechado, não reabrir sem motivo novo (ex:
uma necessidade real de notificação nativa de SO que o navegador não resolve).
**Status**: `decidido: não fazer` (a migração pra Electron).

### 6. CI mais completo

**O que é**: agora que o CI finalmente roda (`biome check`, `tsc`), falta rodar testes
de verdade (item 1) e talvez validar os instaladores (`install.ps1`/`install.sh`) em
CI, não só localmente.
**Por que pode importar**: os bugs do instalador nesta sessão (remoção de MCP quebrando
com stderr, `desktop.ini` bloqueando reinstalação) só foram achados testando à mão —
um CI que roda o instalador numa VM limpa pegaria isso antes de virar problema real.
**Implementação real**: novo job `install-test` em `.github/workflows/ci.yml`, matriz
`ubuntu-latest`/`windows-latest`, rodando `install.sh`/`install.ps1` de verdade contra
um `$HOME` descartável (via os overrides `CLAUDE_HOME`/`OPENCODE_HOME` que os scripts já
suportavam desde antes, feitos originalmente pra teste). Confere que os artefatos-chave
existem (`CLAUDE.md`, `settings.json` válido como JSON, `plugins.json`, `dashboard/`,
`dashboard/lib/snapshot.js`, `hooks/`, `scripts/scan-skill.js`, `agents/reviewer.md`,
`opencode.jsonc`), e roda o instalador uma 2ª vez pra confirmar idempotência (não
falhar/duplicar ao re-rodar). Validado localmente rodando `install.sh` contra um HOME de
teste antes de confiar no job de CI.
**Status**: `feito` · escopo: ativo (item A/1 já estava pronto, isso era a extensão
natural pendente).

### 7. Perfis de instalação com dependência entre plugins

**O que é**: confirmado por pesquisa (Gap analysis, item C) — o ECC tem
`install-profiles.json` (7 presets nomeados: minimal, core, developer, security, full,
opencode, research), `install-components.json` (apelidos amigáveis pra cada módulo), e
`install-modules.json` (grafo de dependência entre eles + metadados de custo/
estabilidade). Nosso `plugins.json` hoje é uma lista plana de 13 entradas sem nenhuma
dessas três coisas.
**Por que pode importar**: mesmo numa escala pequena, um campo `dependsOn` simples (ex:
"strix precisa de Docker") e 2-3 presets prontos (`minimal`/`full`) já cobririam boa
parte do valor, sem precisar da indireção de 3 camadas do ECC (que só se justifica com
30+ módulos).
**Implementação real**: `source/plugins.json` ganhou `profiles`: `minimal` (headroom,
ponytail — universal, sem input/credencial), `design` (skill-ui, emil-design-eng,
impeccable, taste-skill — os 4 itens de design do catálogo), `full` (as 13 entradas).
`dependsOn` ficou **de fora** de propósito — revisão real das 13 entradas não achou
nenhuma dependência técnica genuína entre elas (são MCPs/CLIs/skills independentes); o
schema já suporta o campo (`schemas/plugins.schema.json`) para quando surgir um caso
real, mas popular sem necessidade seria dado falso. `/plugins <profile>` (Claude Code e
opencode) agora reconhece um nome de preset em `$ARGUMENTS` e pula direto pra instalação
sem passar pelo fluxo de recomendação interativo.
**Status**: `feito` · escopo: ativo (item C do escopo do projeto).

### 8. Schema validando o formato do `plugins.json`

**O que é**: confirmado por pesquisa (Gap analysis, item D) — o ECC tem 10 arquivos de
JSON Schema validando a forma de cada manifest antes de aceitar. Nosso `plugins.json`
não tem nenhuma validação de formato — só descobrimos erros de estrutura testando na
mão (é literalmente o que motivou a ledger de "erros conhecidos" do
`scripts/NPInstructions.md`).
**Por que pode importar**: um schema pequeno (json-schema ou até uma função de validação
simples em JS) pegaria erros de digitação/estrutura antes de virar bug em produção —
barato de fazer, alto retorno relativo ao esforço.
**Implementação real**: `schemas/plugins.schema.json` (JSON Schema draft-07) +
`scripts/validate-plugins.js` (usa `ajv`+`ajv-formats`, expõe `validate(path)` reutilizável
e um CLI). Isso trouxe uma dependência real ao projeto — decisão explícita: criamos
`package.json`+`package-lock.json` na raiz e voltamos o CI para `npm ci` (antes rodava
`npm install --no-save` por não ter nenhuma dependência real, só ferramentas de lint/
typecheck). O CI ganhou um step `Validate plugins.json` (`npm run validate:plugins`).
Testado de verdade: catálogo real valida limpo, e um catálogo malformado de propósito
(profile referenciando um id inexistente) é rejeitado com mensagem de erro clara — bate
o critério de "pronto" definido acima. Efeito colateral bom: ao migrar pro `npm ci`,
descobrimos que o CI vinha rodando um pacote `biome@0.3.3` fantasma (não o Biome real) há
commits inteiros, por causa de `npx biome` resolvendo pro pacote errado do registro sem
`node_modules/.bin/biome` local — corrigido, com 3 erros de formatação reais expostos e
corrigidos em `server.js`/`log-usage.js`/`launch.js` (só formatação, sem mudança de
lógica). Detalhes desse achado em `CLAUDE.md`.
**Status**: `feito` · escopo: ativo (item D do escopo do projeto).

### 9. Roteamento por linguagem/stack, não só por domínio

**O que é**: os `agents/` do ECC são, na maioria, específicos de linguagem —
`java-reviewer`, `go-reviewer`, `rust-reviewer`, `swift-reviewer`,
`kotlin-build-resolver`, `django-reviewer`, `react-reviewer`, e por aí vai (contei mais
de 30 só de revisores/resolvers de linguagem, sem contar os genéricos). `rules/` segue
o mesmo padrão: pastas por linguagem/framework (rust, go, react, vue, angular, swift...)
com convenções específicas carregadas só quando aquele tipo de arquivo está em jogo.
**Por que pode importar**: isso é uma camada a mais que faltava no pipeline de
orquestração que discutimos — o skill-router decide *domínio* (design vs. código), mas
o ECC também decide *qual linguagem/stack dentro do código* antes de escolher o agente
certo. Pra este projeto (JS/Node puro por enquanto), não é urgente, mas se o
base_project algum dia orientar trabalho em múltiplas linguagens, é o padrão a copiar.
**Status**: `ideia` · **escopo: fora por enquanto** (é a mesma área da tabela
"Pós-conclusão" — só entra em jogo se o base_project passar a orientar múltiplas
linguagens).

### 10. Scan leve de segurança antes de instalar skill de terceiro

**O que é**: já investigado a fundo (Gap analysis, item E) — o "AgentShield" do ECC
(1282 testes, 102 regras, citado no README) **não mora no repositório do ECC**, é outro
projeto separado (`agentshield`), e não foi verificado por nós. O que o ECC de fato
documenta em `the-security-guide.md` é bem mais simples: uma lista de permissões
negadas, e uma busca com `rg` (ripgrep) por Unicode de largura zero ou padrões tipo
`curl | bash` escondidos em skills antes de confiar nelas.
**Por que pode importar**: o base_project já instala skills/plugins de terceiros
(impeccable, emil-design-eng, taste-skill) sem nenhuma checagem própria — hoje a
confiança é 100% na revisão humana no momento da instalação. Uma versão realista aqui
não é "construir um scanner completo", é um `rg` de poucas linhas — barato o bastante
pra valer a pena mesmo sem o catálogo crescer muito.
**Implementação real**: `scripts/scan-skill.js`, em Node puro (decisão deliberada: não
depender de `rg`/ripgrep estar instalado no sistema do usuário — o resto do base_project
não exige nenhuma CLI externa além de Node/git, e isso mantém essa garantia). 6 regras
de alto sinal: Unicode de largura zero, `curl`/`wget | sh`, PowerShell
`-EncodedCommand` com blob base64, `eval(atob(...))`/`eval(Buffer.from(...))`, e
`child_process.exec` com interpolação de string. Varre texto (pula binários via
detecção de byte NUL, e `.git`/`node_modules`/`.venv`/`__pycache__`), reporta
arquivo+linha, nunca lança exceção nem apaga nada — é puramente consultivo. Sincronizado
pelo installer para `~/.claude/base_project/scripts/scan-skill.js` (novo, igual
`hooks/`), e **integrado ao fluxo real do `/plugins`**: para entradas `kind: skill` que
baixam arquivos localmente (`npx skills add` etc.), roda o scanner na pasta resultante
logo após instalar e mostra achados antes de dizer que está pronto pra uso — fecha o
loop que o item descreve (proteção no momento exato que importa, não só documentação).
Testado de verdade: detecta cada um dos 6 padrões em casos isolados, não gera falso
positivo em diretório limpo, ignora corretamente `node_modules`/`.git`/arquivos
binários, e reporta o número de linha certo — bate o critério de "pronto" (scanner
detecta padrão suspeito propositalmente embutido).
**Status**: `feito` · escopo: ativo (item E do escopo do projeto).

### 11. Workflow de revisão orquestrada (`orch-review`)

**O que é**: já lido por completo (Gap analysis, tabela "não vale fechar agora"). O
`workflows/orch-review.workflow.js` do ECC (15KB) orquestra: um revisor de código
sempre roda, mais um revisor específico da linguagem detectada, mais um revisor de
segurança se o diff tocar em palavras-chave sensíveis (auth/secrets/sql/exec/crypto) —
tudo em paralelo. Depois, cada achado crítico é mandado pra um agente "cético"
independente, que precisa refutá-lo com 80%+ de confiança antes dele ser descartado
(senão, fica bloqueando por padrão).
**Por que pode importar**: é um padrão bem desenhado (falha travando por padrão,
autocrítica adversarial), mas construído pra pipeline de múltiplos contribuidores —
pra um mantenedor único, uma passada manual de revisão cobre a mesma necessidade por
muito menos custo de manutenção.
**Status**: `decidido: não fazer`. A investigação já apontava que os 3 revisores paralelos
não se pagam num projeto de mantenedor único. Chegou a existir um desenho de fatia magra
(só o agente cético, sem os revisores), descartado por custo: o cético gasta uma chamada de
modelo **por achado grave**, e isso colide com o princípio de economia de tokens do projeto.
O problema que se queria resolver — não saber se o que foi adicionado presta — foi atacado
por outro caminho, sem custo de token nenhum: o livro-caixa de uso do [item 21](#21-livro-caixa-de-uso-saber-o-que-é-usado-de-verdade).
Não reabrir sem fato novo (ex: o projeto ganhar contribuidores externos, que é a premissa
para a qual o `orch-review` foi desenhado).

### 12. Hook `SessionStart` injetando contexto git (evitar cold start)

**O que é**: você trouxe uma lista de 10 ferramentas de memória/contexto pra avaliar
(claude-mem, mcp-memory-keeper, mcp-memory-service, memory-bank-mcp, Neo4j Claude
Memory, Mem0, Letta/MemGPT, Greptile MCP, "Context Mode", hook `SessionStart` DIY).
Pesquisa dedicada (1 agente, GitHub real + docs oficiais) achou: nenhuma estava
instalada nesta máquina; a maioria é redundante com o que o projeto já tem
(`memory-bank-mcp` ≈ `CLAUDE.md`/`ROADMAP.md` como doc viva, `Mem0`/`Letta`/`Neo4j`
exigem serviço pago ou servidor externo pesado, `Greptile` é API paga, `Context Mode`
não mapeia pra um repositório único confiável) ou têm nome ambíguo (múltiplos
repositórios não relacionados disputando o mesmo nome).
**Decisão**: implementar só o hook `SessionStart` DIY (opção #10 da lista) — zero
dependência nova, usa só `git` (já é requisito do projeto), documentado oficialmente
pelo próprio Claude Code.
**Implementação real**: `source/hooks/session-start-git-context.js`. Contrato do hook
verificado contra a documentação oficial antes de implementar (não assumido): stdout
puro em exit 0 é adicionado direto ao contexto da sessão, sem precisar de wrapper JSON;
dispara em `startup`/`resume`/`clear`/`compact`/`fork` via `matcher`; nunca bloqueia o
início da sessão. Registrado com `matcher: "startup|resume|clear"` — deliberadamente
exclui `compact`/`fork` (não são "cold start" de verdade, reinjetar o mesmo resumo no
meio da sessão seria ruído). Roda `git status`/`diff --stat`/`log -3`/`rev-list
--left-right --count` contra o `cwd` da sessão; se a árvore estiver limpa e sem
divergência do upstream, **não produz nenhuma saída** (economiza token no caso comum,
que é a maioria das aberturas de sessão). Testado de verdade: contra este próprio repo
com mudanças não commitadas (produziu o resumo certo: branch, commits à frente,
arquivos alterados, log recente) e contra um repo limpo recém-criado (saída vazia,
confirmando o caso silencioso). 6 testes cobrindo `formatGitContext` (a parte pura,
testável sem tocar git de verdade). Sincronizado e registrado no `settings.json` real
via `install.ps1`.
**Status**: `feito`.

### 14. `/newproject`, `/scanproject`, `/fixproject` + menu "o que você deseja fazer agora?"

**O que é**: três comandos novos que fecham o ciclo de vida de um projeto do ponto de
vista de quem usa o base_project — começar certo, avaliar o que já existe, corrigir o
que estiver errado — mais um menu estilo WhatsApp mostrado em dois momentos (início de
sessão e fim de tarefa substancial) listando tudo que dá pra fazer, em linguagem
simples. Ligado à direção "modo leigo" levantada na mesma conversa.

**Por que pode importar**: os 5 comandos existentes até aqui cobrem ações pontuais
(mapear, auditar, instalar plugin, decidir, ver painel), mas nenhum deles responde "por
onde eu começo" ou "o que está faltando no meu projeto" — que são exatamente as
perguntas que travam alguém sem saber usar a ferramenta corretamente. O menu ataca o
mesmo problema pelo lado da descoberta: sem ele, um usuário leigo só descobre que
`/plugins` existe se alguém contar.

**Arquitetura**: os três comandos compartilham uma única fonte de verdade —
`source/claude/references/project-standards.md` (+ par opencode) — um checklist de 9
categorias (identidade, controle de versão, segredos, dependências, testes,
qualidade de código, CI, segurança básica, estrutura) do que é "um projeto bem
formado". `/newproject` usa o checklist como forma do plano (é read-only, como
`architect` — nunca cria arquivo sozinho). `/scanproject` usa o mesmo checklist como
critério de avaliação, reporta achados com severidade e arquivo/linha (mesmo formato
que `reviewer` já usa), também read-only — nunca corrige nada, pra garantir que o
resultado é confiável antes de qualquer correção agir sobre ele. `/fixproject` roda
`/scanproject` primeiro (ou reaproveita achados recentes da mesma conversa), corrige
cada achado (`architect`→`coder` pra mudanças não-triviais, direto pra correções de
uma linha), e reverifica cada um de verdade depois (re-rodar o comando que originou o
achado, não assumir pela forma do diff) — mesma régua de 4 gates do `reviewer` aplicada
aqui a "a correção realmente resolveu, não só existe".

O menu (`source/claude/references/command-menu.md` + par opencode) é outra fonte única
— uma instrução em `CLAUDE.md`/`opencode-instructions.md` manda renderizar esse arquivo
verbatim (nunca redigitar a lista de memória, pra não divergir do conjunto real de
comandos). Gatilho restrito a dois momentos (início de sessão sem pedido específico já
dado, e fim de tarefa substancial) — deliberadamente não a cada turno, pra não virar
ruído em uso de power-user.

**Status**: `feito`. Instalado e sincronizado via `install.ps1` real nesta máquina
(`~/.claude/commands/{newproject,scanproject,fixproject}.md`,
`~/.claude/base_project/references/{project-standards,command-menu}.md`, e os
equivalentes opencode). `install.ps1`/`install.sh`/CI atualizados pra sincronizar a
pasta `references/` nova. Validado: `npm test` (39/39), `tsc` (limpo), `validate:plugins`
(catálogo válido). `biome check` aponta só warnings pré-existentes em arquivos `.js` não
tocados nesta mudança (todos os arquivos novos desta entrega são `.md`) — candidato
real pro `/scanproject` rodar contra o próprio repo base_project no futuro.

### 15. `/cleanproject` e alias `/wpp`

**O que é**: dois complementos pequenos ao trio 14. `/cleanproject` audita organização
de arquivo/pasta (arquivo morto, estrutura fora de convenção, duplicação) — categoria
distinta de `/scanproject` (que audita qualidade/segurança/CI), mas mesmo contrato
read-only e mesmo consumidor de correção (`/fixproject`, que agora aceita achados de
qualquer um dos dois). `/wpp` é um alias que renderiza o menu "o que você deseja fazer
agora?" sob demanda, além dos dois gatilhos automáticos já existentes.

**Contexto da decisão**: nasceu de uma ideia do usuário de criar uma pasta vazia
`PROJETO/` dentro do repositório do base_project pra isolar projetos pessoais dele — a
causa raiz real, depois de perguntar, era achar que a estrutura deste repositório
(`base_project` em si) estava bagunçada, não um risco genuíno de vazamento entre
projetos (que já não existe, dada a regra "zero pegada": nada do base_project é escrito
dentro de um projeto consumidor — ver "Decisões já tomadas"). A pasta `PROJETO/` foi
descartada como solução (não resolvia a causa raiz, e criava um risco novo de
confusão entre o histórico git do instalador e o de um projeto pessoal, caso fossem
commitados no mesmo repositório) — `/cleanproject` ataca a causa raiz de verdade.

**Implementação real**: `source/claude/commands/cleanproject.md` +
`source/opencode/command/cleanproject.md` (mapeia a árvore real via
graphify/repomix quando disponível, verifica achado por grep real — nunca por nome de
arquivo isolado — e propõe estrutura-alvo sem executar nada). `fixproject.md` (ambos
os engines) atualizado pra aceitar achados de `/cleanproject` também, com a regra
explícita de que mover um arquivo inclui atualizar toda referência/import no mesmo
passo. `wpp.md` (ambos os engines) — mesma renderização verbatim de
`references/command-menu.md` que os dois gatilhos automáticos já usam.
`command-menu.md` (ambos) ganhou a entrada de `/cleanproject`.

**Status**: `feito`. Instalado e sincronizado via `install.ps1` real
(`~/.claude/commands/{cleanproject,wpp}.md` + equivalentes opencode). `npm test`
(39/39), `tsc` limpo, `validate:plugins` ok — nenhum código novo (arquivos são todos
`.md`), então nada para o Biome cobrir além do que já existia. CI atualizado pra
conferir os 2 artefatos novos nos dois jobs.

### 13. Remover o dashboard

**O que é**: o dashboard local (`/dashboard`, `source/dashboard/*.js`, servidor em
`http://127.0.0.1:4317`) foi útil enquanto validávamos manualmente a lógica de detecção
de plugin instalado/usado, mas você avaliou que ele não é mais necessário no uso real do
projeto hoje.

**Execução real**: removido por completo. `source/dashboard/` inteiro apagado (server.js,
lib/snapshot.js, launch.js, opencode-usage-logger.js, log-usage.js — o coletor foi
removido junto com o dashboard, não mantido separado: sem consumidor, vira código morto,
decisão confirmada explicitamente antes de executar). Comando `/dashboard` removido dos
dois engines (`source/claude/commands/dashboard.md` + par opencode). `install.ps1`/
`install.sh`: removida toda a lógica de sincronização do dashboard (diretórios
`claudeDashboardDir`/`opencodeDashboardDir`/`opencodePluginsDir`, a seção inteira de sync
de arquivos) e o merge de hooks `PostToolUse` (entrada `log-usage.js`), `Stop` e
`UserPromptExpansion` (ambos ficaram vazios sem o dashboard, removidos do objeto de
settings inteiramente — `loop-detect`/`post-edit-format`/`SessionStart` preservados
intactos). `biome.json`/`tsconfig.json`: removido `source/dashboard/**/*.js` do escopo.
`ci.yml`: removidos os checks de artefato `dashboard/server.js`/`dashboard/lib/
snapshot.js` nos dois jobs de instalação. Testes: `tests/snapshot.test.js` e
`tests/log-usage.test.js` apagados por completo (39 → 25 testes). `command-menu.md`
(ambos os engines): entrada `/dashboard` removida.

Máquina real limpa também, não só o repositório-fonte: `~/.claude/base_project/dashboard/`
e `~/.config/opencode/base_project/dashboard/` removidos, `~/.config/opencode/plugins/`
removido (só existia pro `opencode-usage-logger.js`), comandos `/dashboard` instalados
apagados, `settings.json` real editado à mão pra remover a entrada `log-usage.js` de
`PostToolUse` e as seções `Stop`/`UserPromptExpansion` (validado como JSON ainda válido
depois), `~/.base_project/usage.jsonl` e `~/.base_project/state.db` apagados
(`repo-path.txt` mantido — ainda é usado pra localizar o repositório). Validado: `npm
test` (25/25), `tsc` limpo, `validate:plugins` ok, `install.ps1` re-rodado sem erro e sem
nenhuma menção a `dashboard` na saída.

**Status**: `feito`.

### 16. Versionamento (`package.json` + git tag) e `/status`

**O que é**: até aqui o base_project não tinha número de versão nenhum — nenhuma forma
de responder "que versão eu tenho instalada" sem ler o git log inteiro. Junto,
`/status`: um comando que mostra a versão e uma lista simples (só nomes, sem explicar
nada) de tudo que está ativo de verdade na máquina agora — agentes, comandos, hooks,
plugins instalados.

**Decisão de versionamento**: sem publicar pacote/app nenhum, `git tag` já é suficiente
pra marcar pontos no histórico (aparece automaticamente na página do repositório no
GitHub, sem nenhum fluxo de "release"). Campo `version` em `package.json` (que já
existe na raiz por causa do item 8) é a fonte formal e fácil de ler programaticamente;
a tag git ancora esse número a um commit específico. Primeira tag: `v1.0.0` — criada
localmente, sem push (decisão explícita: dar push é uma ação visível/compartilhada que
merece confirmação separada, não empacotada dentro de uma tarefa maior).

**Implementação real**: `package.json` ganhou `"version": "1.0.0"`.
`source/claude/commands/status.md` + `source/opencode/command/status.md`: lê a versão
via `git describe --tags` no repositório do base_project (localizado via
`~/.base_project/repo-path.txt`) + `package.json`, lista agentes/comandos ativos via
marcador `base_project:managed` nos arquivos `.md` instalados, hooks ativos lendo
`settings.json` real, e plugins do catálogo detectados como instalados (mesma lógica de
detecção que já existia — `claude plugin list --json` pro lado Claude Code,
`mcp.json`/`mcpServers` pro lado opencode). Deliberadamente **sem nenhuma explicação**
no output — só nomes, formato compacto, porque o objetivo é inventário rápido, não
documentação (isso já existe em ARCHITECTURE.md). `command-menu.md` (ambos os engines)
ganhou a entrada.

**Status**: `feito`. Instalado e sincronizado via `install.ps1` real
(`~/.claude/commands/status.md` + equivalente opencode). `npm test` (25/25), `tsc`
limpo, `validate:plugins` ok (mostrando `base_project@1.0.0` — confirma que o campo foi
lido). CI atualizado pra conferir o artefato novo.

### 17. Reorganizar a raiz do repositório: pasta `dev/` pra separar admin de produto

**O que é**: você perguntou se dava pra separar o que é "admin-only" (só quem desenvolve
o base_project precisa) do que é "produto" (o que qualquer usuário do base_project usa,
mesmo sem saber que existe) — como alternativa à ideia descartada de criar uma pasta
`PROJETO/` vazia (a causa raiz real era a raiz deste repositório parecer bagunçada, não
risco de vazamento entre projetos, que já não existe pela regra "zero pegada").

**Decisão**: criar `dev/` na raiz e mover pra dentro dela tudo que só interessa a quem
desenvolve o instalador: `scripts/` (o instalador de verdade + utilitários),
`schemas/`, `tests/`, `ROADMAP.md`. `source/` (o produto real) e `README.md`/
`ARCHITECTURE.md` (docs de usuário) continuam na raiz.

**Achado real durante a execução — Biome 2.x não permite `includes` escapando o
diretório do próprio config via `../`**: a primeira tentativa moveu `biome.json`/
`tsconfig.json` pra dentro de `dev/` também (já que eram "config de tooling", mesma
categoria admin). Rodar `npx biome check .` depois disso quebrou com "Found a nested
root configuration, but there's already a root configuration" — Biome 2.x trata o
diretório de onde é invocado como uma raiz implícita de projeto, e um `biome.json`
alojado numa subpasta (`dev/`) vira uma "segunda raiz aninhada" em conflito. Pior:
mesmo contornando esse erro, um `includes: ["../source/hooks/**/*.js"]` relativo ao
config em `dev/` é rejeitado ("path ignored") — Biome 2.x não deixa um config escapar
pra fora do próprio diretório via `../` de jeito nenhum, mesmo com `--config-path`
explícito. Como o lint precisa cobrir `source/hooks/**/*.js` (fora de `dev/`) *e*
`dev/scripts/*.js`/`dev/tests/**/*.js` (dentro), o único lugar que os dois configs
conseguem enxergar as duas árvores é a raiz — `biome.json`/`tsconfig.json` foram
revertidos pra lá. `tsconfig.json` tecnicamente não tem essa restrição de boundary (o
`tsc` aceita `../` sem reclamar), mas foi junto por consistência (os dois configs do
mesmo par de diretórios devem morar no mesmo lugar).

**Implementação real**: `git mv` preservando histórico pra
`dev/{scripts,schemas,tests}/` e `dev/ROADMAP.md`. Corrigido: `$repoRoot`/`REPO_ROOT`
em `install.ps1`/`install.sh` (agora sobem 2 níveis, não 1, já que os scripts moveram
uma pasta mais fundo); `scanSkillSrc` no `install.ps1` (referenciava `scripts\` direto
a partir do `repoRoot`, não do próprio `$PSScriptRoot` como o `.sh` já fazia
corretamente); ícone de pasta do Windows Explorer (aplicava a `source/scripts/assets`,
agora `source/dev/assets`); `validate-plugins.js` (ganhou `DEV_ROOT`/`REPO_ROOT`
separados, já que schema e catálogo agora vivem em árvores diferentes); os 5 arquivos
de teste que fazem `require("../source/hooks/...")` (ganharam um `../` a mais);
`package.json` (`scripts.*` apontando pra `dev/`); `ci.yml` (invocação de
`dev/scripts/install.sh`/`.ps1`, os asserts de artefato instalado ficaram inalterados
— esses são destinos em `~/.claude/base_project/`, não mudam com o reorg da fonte).

**Validado de verdade, não só editado**: `install.ps1` re-rodado a partir do novo
local (`dev\scripts\install.ps1`) sincronizou tudo sem erro; `npx biome check .` e
`npx tsc` rodados da raiz — **mesma contagem de arquivo processada de antes do reorg**
(`Checked 11 files`, idêntico ao baseline), confirmando que o escopo do lint não
encolheu nem cresceu por acidente; `npm test` 25/25; `npm run validate:plugins` ok;
`/scanproject` rodado contra o repositório reorganizado depois de tudo, sem achado
novo além dos já conhecidos (1 warning de Biome pré-existente, não relacionado).

**Status**: `feito`. Raiz do repositório reduzida de ~15 entradas rastreadas pra ~10
(`source/`, `dev/`, `README.md`, `ARCHITECTURE.md`, `CLAUDE.md`, `package.json`,
`package-lock.json`, `biome.json`, `tsconfig.json`, `.github/`).

### 18. `/update`, `/uninstall`, e sugestão de `fallbackModel` — pesquisa de "o que falta"

**O que é**: com a v1.0.0 próxima do fechamento, pedimos pesquisa real (web, não só
comparação com o ECC já minerado) sobre o que mais valeria acrescentar. Achados
relevantes, verificados contra documentação/artigos reais, não estimativa:

- **`/recap`** (nativo do Claude Code, lançado recentemente, ligado por padrão):
  sintetiza git status + mudanças de arquivo ao voltar de um período ocioso na sessão,
  sugerindo "o que fazer a seguir". Overlap conceitual real com o
  `session-start-git-context.js` (nosso hook) — mas o gatilho parece ser diferente
  (retorno de ociosidade dentro da sessão vs. `startup|resume|clear` do nosso hook).
  **Decisão**: manter o hook como está, sem alteração — não temos certeza suficiente
  do overlap real pra justificar mexer, e o uso contínuo vai revelar isso melhor que
  especulação. Reavaliar se ficar claro que é redundante de verdade.
- **`/doctor`** (nativo, ganhou um upgrade recente — virou checkup completo com
  autocorreção de settings/skills/MCP/hooks/memória). Confirma que não vale construir
  um health-check próprio pro base_project — mesma armadilha que já rejeitamos com o
  skill-router (redundante com algo nativo melhor).
  **Decisão**: não construir nada — `/status` (item 16) já cobre a parte
  catalog-aware que o `/doctor` nativo não sabe (o que do *base_project* está ativo).
- **`fallbackModel`** (nativo, `settings.json`): até 3 modelos de reserva tentados em
  cadeia quando o principal está sobrecarregado (erro 529). Zero dependência, encaixa
  na filosofia do projeto.
  **Decisão**: sugerir, nunca aplicar sozinho — mesma regra do "Plugin
  auto-suggestion" (item 4): mencionar uma vez, nunca editar `settings.json` sem
  pedido explícito, porque é uma mudança de comportamento real (qual modelo responde).
- **`/update`**: gap real, não coberto por nada nativo — o auto-update nativo do
  Claude Code só cobre plugin de marketplace, e base_project não é isso (é um clone
  git com installer manual). Padrão bem estabelecido (é o modelo `omz update` do
  oh-my-zsh). Também reaproveita `~/.base_project/repo-path.txt`, que ficou órfão
  desde a remoção do dashboard (item 13) — era usado só pelo `/api/update-check` que
  não existe mais.
  **Decisão**: construir.
- **`/uninstall`**: também não coberto por nada nativo. Baixo risco de implementar
  (é leitura + confirmação antes de apagar), alto valor pra "modo leigo" — poder sair
  de forma limpa sem caçar arquivo por arquivo em `~/.claude/`.
  **Decisão**: construir, com confirmação em 3 camadas por pedido explícito do
  usuário (ver implementação abaixo) — não um único "tem certeza?" genérico.

**Implementação real — `/update`**: `source/claude/commands/update.md` +
`source/opencode/command/update.md`. Lê `~/.base_project/repo-path.txt`, confere
`git status --porcelain` no repo do base_project primeiro — **para e não faz nada** se
houver mudança não commitada (nunca `stash`/`reset` por conta própria), `git fetch` +
compara `HEAD` com `@{u}`, mostra o log do que há de novo, pede confirmação, só então
`git pull` (nunca `--force`/`--rebase`) + reroda o installer certo pro SO, reporta
versão antes→depois. Nunca dá push nem mexe no remoto.

**Implementação real — `/uninstall`**: `source/claude/commands/uninstall.md` +
`source/opencode/command/uninstall.md`. Inventário real primeiro (nunca por suposição
de memória), depois 3 tiers de confirmação **separados**, cada um só executado se
confirmado:
- **Tier A** (reversível 100% reinstalando, sem efeito fora do namespace do
  base_project): arquivos `.md` marcados, `plugins.json`, hooks em
  `~/.claude/base_project/`, bloco delimitado no `CLAUDE.md`, `~/.base_project/`.
- **Tier B** (muda comportamento de toda sessão futura, não só do base_project): os 3
  registros de hook em `settings.json`, as chaves `instructions`/`mcp.file` do
  `opencode.jsonc`.
- **Tier C** (maior raio de impacto — afeta todo projeto Claude Code/opencode da
  máquina, não só quem usa base_project): os 4 registros de MCP server via `claude mcp
  remove --scope user`, e o `mcp.json` do opencode se for 100% nosso.
Nunca toca em arquivo sem o marcador `base_project:managed`/`_managed_by` (mesma regra
"não é nosso, pula" do installer) e **nunca apaga o repositório do base_project em
si** — só os efeitos colaterais instalados globalmente.

**Implementação real — sugestão de `fallbackModel`**: `install.ps1`/`install.sh`,
logo após o merge de hooks em `settings.json` — se a chave `fallbackModel` não existir,
imprime uma dica (`Write-Warn`/`warn`) com o snippet exato pra adicionar, nunca escreve
nada sozinho. Testado de verdade: apareceu corretamente na saída real do installer
nesta máquina.

**Status**: `feito`. `install.ps1` re-rodado, sincronizou `update.md`/`uninstall.md`
nos dois engines + o aviso de `fallbackModel` apareceu certo. `npm test` (25/25), `tsc`
limpo, `validate:plugins` ok, `npx biome check .` mesma contagem de arquivo de sempre
(`Checked 11 files`, nada novo — os 2 comandos são `.md`, não código).

### 19. Descoberta viva + período de teste (catálogo deixa de ser só estático)

**O que é**: mudança de arquitetura maior que qualquer item anterior — não é mais só
sincronizar um catálogo fixo (`plugins.json`), é o `/newproject`/`/plugins` ganharem uma
etapa de **busca ao vivo** (catálogo → marketplace oficial → web aberta, nessa ordem)
antes de recomendar, e um **período de teste com veredito automático** pra tudo que
entra vindo de fora do catálogo. Nasceu de uma conversa longa sobre se o base_project
"faz sentido" dado o tamanho que ganhou em <1 semana sem validação — a conclusão foi que
o pedaço genuinamente diferenciado (nenhum marketplace de Claude Code hoje mede se o que
foi instalado continua sendo usado) é justamente isto, não o instalador em si.

**Por que pode importar**: hoje `plugins.json` só cresce por edição manual (você lembra
de adicionar uma entrada quando acha algo bom) — é curadoria estática disfarçada de
automação, e o catálogo nunca sabe se uma entrada existente ainda serve pra alguma
coisa. A mudança resolve dois problemas ao mesmo tempo: (1) cobre ferramentas que nunca
foram catalogadas manualmente, e (2) aplica ao próprio catálogo a mesma disciplina de
"não confiar no achismo" que já vem sendo aplicada ao resto do projeto (ver decisão do
pipeline de orquestração, acima — reimplementar como instrução magra, não inflar com
dependência nova).

**Desenho acordado (4 fases, nenhuma implementada ainda)**:

1. **Descoberta — generosa, sem eu pré-filtrar.** Ao descrever um projeto novo (ou
   escanear um existente), busco em 3 camadas nessa ordem: `plugins.json` primeiro (já
   validado, mais barato, zero risco), depois marketplace oficial do Claude Code, só
   então web aberta (GitHub/npm) se nada cobrir. Trago **tudo** relevante que achar —
   decisão de corte é sempre do dono do projeto, nunca minha. Regra explícita porque é
   fácil eu errar nisso por padrão: não omitir um achado por eu achar "dispensável".
2. **Decisão — pergunta simples, modo leigo.** "Achei isto que pode ajudar: [lista].
   Baixar tudo, tirar algum, ou nenhum?" — nunca pergunta nada técnico. Cada item fora
   do catálogo passa por `scripts/scan-skill.js` (já existe, item 10) antes de instalar,
   obrigatório, não opcional como é hoje no fluxo do `/plugins`. Credencial pedida na
   hora se `requires_input` existir (mesmo campo que `supabase`/etc já usam).
3. **Período de teste — só para o que veio de fora do catálogo.** Aviso explícito na
   instalação ("existe, parece útil, mas ainda não sei se funciona bem — vou testar").
   Contador de N usos reais (não tempo corrido — decisão explícita, porque tempo
   corrido penaliza ferramenta usada raramente sem relação com qualidade). A cada uso,
   registro sinal técnico (completou sem erro/timeout, formato de resposta válido) +
   meu julgamento (o resultado fez sentido pro que foi pedido, ou só "rodou") +
   ocasionalmente uma pergunta sim/não ao usuário ("isso ajudou aqui?") — nunca pergunta
   nada que exija entender métrica.
4. **Veredito — promoção ou descarte, depois de N usos.** Sinal bom → vira entrada
   permanente em `plugins.json` (mesmo schema do item 8) + ganha uma seção no
   `CLAUDE.md` do projeto onde foi usado, documentando como invocar/convenções —
   fecha o "não basta baixar, precisa saber usar", pedido explícito nesta conversa,
   pra sessões futuras não redescobrirem do zero. Sinal ruim → aviso + pergunta
   sim/não ("testei N vezes, taxa de erro alta — manter ou remover?"), usuário decide.

**Pontos frágeis já identificados, não resolvidos** (registrar antes de esquecer):
- Busca web aberta sem nenhum piso de qualidade pode trazer lixo — precisa de um
  critério mínimo (estrelas/atividade/licença, como já fizemos manualmente pras 4
  referências pesquisadas na seção de pipeline de orquestração), não zero filtro.
- "N usos" não pode ser um número fixo universal — MCP chamado toda hora acumula sinal
  rápido, algo usado 1x/semana leva muito mais tempo corrido pra mesma evidência.
  Precisa de definição por tipo de ferramenta, não uma constante global.
- Instalar a partir de um achado de busca aberta é mais arriscado que o catálogo fixo
  de hoje: o comando de instalação é **inferido** por mim, não testado por alguém antes
  — maior chance de errar o comando ou (pior) instalar algo malicioso. É o único ponto
  onde nenhuma versão desse desenho reduz o risco a zero; scan obrigatório + confirmação
  explícita mitigam, não eliminam.
- `CLAUDE.md` do projeto-alvo pode inchar rápido se muitas ferramentas forem aceitas —
  candidato a virar arquivo de referência separado (mesmo padrão que
  `project-standards.md`/`command-menu.md` já usam aqui) se isso acontecer na prática.

**Status**: `feito` — e o escopo deste item encolheu de propósito. Ele ficou `fazendo` por
dias carregando as Fases 2–4 como promessa; o [item 21](#21-livro-caixa-de-uso-saber-o-que-é-usado-de-verdade)
(livro-caixa de uso) resolveu por outro caminho o que elas existiam pra resolver, então
carregar o desenho antigo aqui só criava dívida imaginária. O que cada fase virou:

- **Fase 1 (descoberta viva)** — feita, ver "Implementação real" abaixo.
- **Fases 2 e 3 (contar usos, registrar sinal técnico)** — **obsoletas**, não pendentes. O
  livro-caixa conta uso e grava sinal (erro, duração, projeto) de graça, via hook, sem
  gastar token. Não há o que implementar aqui além do que já existe.
- **O bloqueio do "N usos"** — **dissolvido**, não resolvido. Ele só existia porque se queria
  um veredito automático. Sem veredito automático, não há N a calibrar: o `/usagebp`
  relata e o dono decide.
- **Fase 4 (promover ao catálogo)** — separada em item próprio, o
  [item 22](#22-promover-ao-catálogo-o-que-o-livro-caixa-mostrar-que-presta), porque é a
  única parte que continua sendo trabalho real e não tinha por que ficar escondida dentro
  de um item marcado como concluído.

**Furo fechado junto (15/08)**: o livro-caixa registrava uso mas não registrava **instalação**,
e o cruzamento "instalado mas nunca usado" do `/usagebp` só sabia consultar o
`plugins.json`. Item vindo da descoberta viva não está em catálogo nenhum — então ficava
invisível exatamente no caso que mais importa (baixado da web aberta e nunca mais usado).
Corrigido com um modo `--install` no `usage-log.js`, chamado pelo `/plugins` depois de cada
instalação real, gravando `id`/`kind`/`origin` (`catalog` vs `discovery`).

**Implementação real (Fase 1 apenas)**: `source/claude/commands/plugins.md` +
`source/opencode/command/plugins.md`. Passo 3 original (avaliar `recommend_if` contra o
catálogo) preservado como "catalog pass", intocado; novo passo 3b faz a busca viva
(marketplace oficial → web aberta, nessa ordem, só para necessidades que o catálogo não
cobriu) com regra explícita de não pré-filtrar por gosto próprio — lista generosa,
decisão de corte é do usuário. Passo 4 (apresentação) atualizado pra separar claramente
"do catálogo" de "descoberta viva, não validado, comando de instalação inferido". Novo
passo 5b (Claude Code) / 4c (opencode) cobre instalação do que vier da descoberta viva —
sempre confirmação explícita do comando exato antes de rodar (nunca reusa a permissão
genérica do passo 4), prefere escopo local quando existe. Passo de scan
(`scripts/scan-skill.js`) tornado **obrigatório**, não mais advisory-only, para qualquer
item vindo da descoberta viva independente do `kind` — cobre o risco já identificado no
desenho (comando de instalação inferido por mim, não pré-testado por ninguém, é o ponto
de maior risco). Nada de `plugins.json` foi escrito automaticamente — promoção de um
achado bom a entrada permanente do catálogo continua sendo trabalho futuro (Fase 4), não
parte desta mudança.

**Deliberadamente fora desta fatia**: período de teste com N usos, avaliação
técnica+julgamento, veredito de promoção/descarte automático, seção gravada no
`CLAUDE.md` do projeto-alvo. Essas são as Fases 2-4 do desenho original — cada uma
precisa da sua própria decisão de execução, não entram junto por padrão.

**Validado**: `dev/scripts/install.sh` sincroniza os dois arquivos sem erro (rodado
de verdade neste ambiente, não assumido). `npm run validate:plugins` ok (catálogo
intocado, ainda válido). `npm test` 25/25. `npx tsc` limpo. Nenhum arquivo de código
tocado (mudança é só nos dois `.md` de comando + este registro no ROADMAP), então o
escopo do Biome não muda.

---

### 20. Guias de erro do `/bootstrap` e limpeza do que o dashboard deixou pra trás

**O que é**: duas entregas que ficaram sem registro aqui e foram fechadas juntas. A
primeira (commit `f85027c`, 14/08) reposicionou os comandos de diagnóstico —
`/scanproject` virou o ponto de entrada, `/audit` e `/cleanproject` viraram
aprofundamentos de uma área cada, acabando com a sobreposição confusa entre os três — e
deu ao `/bootstrap` um guia por erro conhecido em vez de reportar a falha crua. A
segunda (esta sessão) é a consequência de rodar isso de verdade: três execuções reais do
`/bootstrap` neste repositório expuseram dois modos de falha que o guia novo não previa,
e a investigação de "o que ficou pendente" achou um resto do dashboard ainda em execução.

**Por que importa**: o `/bootstrap` é o primeiro comando que qualquer projeto novo roda —
é a porta de entrada do base_project. Um guia de erro que cobre só o caso feliz da falha
("não tem key") transforma a porta de entrada num beco sem saída no primeiro erro fora do
script. E o resto do dashboard é pior que ruído: um hook registrado no `settings.json`
global disparando a cada `PostToolUse`, apontando pra um arquivo de uma feature que foi
deletada do repositório há 3 commits. Nada quebrava visivelmente, e é exatamente por isso
que sobreviveu tanto tempo.

**Os dois modos de falha novos** (nenhum dos dois estava no guia, ambos aconteceram de
verdade aqui, em sequência, na mesma sessão):

1. **Key definida depois do processo iniciar é invisível pra ele.** Variável de ambiente
   é lida uma vez, na criação do processo. A key estava certa no perfil do usuário e o
   `graphify` continuava dizendo "no LLM API key found" — re-rodar `/bootstrap` nunca ia
   resolver, só reiniciar. O guia agora ensina a distinguir os dois casos sem nunca
   imprimir a key (`[bool]` no escopo `User` vs. no processo).
2. **`graphify` instalado sem o extra `[gemini]`.** A key passa a ser lida, e a falha
   troca de cara: `all semantic chunks failed for backend 'gemini'`, porque falta o pacote
   `openai`. `uv tool install "graphifyy[gemini]" --force` resolve. Registrado como comando
   que o *usuário* roda — o classificador de permissões bloqueia instalação global vinda
   do agente, e essa é a resposta certa, não um obstáculo a contornar.

Junto veio um terceiro achado menor: **`graphify .` nem sempre escreve o `graph.html`**.
O passo de abrir o mapa no browser assumia que sim e falhava calado. `graphify cluster-only .`
gera o HTML a partir do `graph.json` que já existe — virou passo explícito.

**Implementação real**: `source/claude/commands/bootstrap.md` +
`source/opencode/command/bootstrap.md` (os dois guias novos, o passo do `cluster-only`, e
o `--code-only` documentado como stopgap com o custo dito na cara — num repo dominado por
`.md`, como este, ele deixa a maior parte do conteúdo de fora). Limpeza do dashboard em
`dev/scripts/install.ps1` e `dev/scripts/install.sh`: prune do hook no `settings.json`
(por marcador `base_project/dashboard/`, nos dois eventos), remoção do diretório
`base_project/dashboard/` instalado e do `dashboard.md` órfão nos dois engines — este
último só quando carrega o marcador `base_project:managed`, mesma garantia do
`Sync-Managed`, pra nunca apagar arquivo escrito à mão. `source/claude/commands/status.md`
parou de procurar hooks em `base_project/dashboard/`.

**Por que a limpeza mora no instalador, e não foi só um `rm` nesta máquina**: apagar uma
feature do `source/` só impede que ela seja *instalada de novo* — quem já instalou continua
com os arquivos em disco e com o hook ativo, e um `git pull` nunca desfaz isso, porque o
instalador só sabia adicionar. Remoção precisa ser um passo explícito, ou não chega em
máquina nenhuma. Confirmado na prática: a execução real encontrou e removeu *cinco* restos
(hook + 2 comandos + 2 diretórios), incluindo um do lado opencode que a inspeção manual
não tinha achado.

**Status**: `feito`.

**Validado**: `dev\scripts\install.ps1` re-rodado de verdade nesta máquina (não assumido) —
saída confirmou os 5 restos removidos, e o `settings.json` depois disso não contém mais a
string `dashboard`, com `model`/`permissions`/demais hooks intactos. `npm test` 25/25,
`npx tsc` limpo, `npm run validate:plugins` ok, `npx biome check .` exit 0 (as infos de
`useNodejsImportProtocol` em `dev/scripts/scan-skill.js` são anteriores e ficam de fora
desta mudança — arquivo não tocado). Nota de ambiente: `node_modules/` não existia neste
clone e as duas primeiras tentativas de `npm test`/`validate:plugins` falharam por
`Cannot find module 'ajv'` — `npm ci` resolveu, não era regressão.

---

### 21. Livro-caixa de uso: saber o que é usado de verdade

**O que é**: um hook grava uma linha por chamada de ferramenta (mais a linha do prompt que
abriu a cadeia) num arquivo JSONL por sessão, e um comando novo `/usagebp` lê tudo e
relata o que está instalado e nunca foi usado, o que é usado e em quais projetos, o que dá
erro e o que é lento. Analogia do dono do projeto, que é o desenho inteiro em uma frase: a
empresa não escreve no para-brisa do carro — tem uma planilha na portaria, e o carro é uma
coluna.

**Por que importa**: `plugins.json` só sabe o que foi **instalado**. Nada no projeto sabia se
alguma coisa instalada continuou sendo usada — que era exatamente a pergunta em aberto das
Fases 2–4 do [item 19](#19-descoberta-viva--período-de-teste-catálogo-deixa-de-ser-só-estático).

**Como isso destrava o item 19**: a Fase 3 estava parada num ponto registrado como frágil —
*"N usos não pode ser um número fixo universal"*. Com o livro-caixa, **o N deixa de existir**:
não há veredito automático a calibrar. O `/usagebp` relata ("instalado dia tal, 0 usos em
3 semanas") e o dono decide. O problema era consequência de querer automatizar a decisão;
tirando a decisão automática, ele evapora.

**Decisão: sem banco de dados.** Foi levantado se um SQLite local evitaria escrita concorrente
(inclusive de graça — o Node 24 traz `node:sqlite` embutido, então não custaria dependência).
Descartado: com um arquivo por sessão **não existe escrita concorrente a resolver**. O banco
resolveria uma disputa que o desenho elimina, e cobraria por isso no pior lugar — o hook roda
em toda chamada de ferramenta de toda sessão, e com duas sessões simultâneas uma trava vira
`SQLITE_BUSY`. Quando reabrir: se a **leitura** ficar lenta, nunca a escrita — e aí nada se
perde, porque o formato de escrita não precisa ser o de leitura (dá pra compactar o JSONL em
SQLite na hora do relatório sem tocar no hook). Ordem de grandeza: ~500 bytes/linha, dia
pesado ~2000 chamadas = ~1 MB/dia.

**A regra que vem de um bug real deste projeto: escreve burro, lê esperto.** O hook grava fato
cru e não classifica nada. O antecessor (`log-usage.js`, morto junto com o dashboard) decidia
na escrita a qual entrada do catálogo um comando Bash pertencia, e o **erro #1 recorrente**
documentado em `dev/scripts/NPInstructions.md` era plugin instalado e funcionando que nunca
aparecia como usado, porque a regra não casava e falhava calada. Toda interpretação agora mora
no `/usagebp`, onde um palpite errado é visível em vez de silenciosamente ausente.

**Verificado ao vivo antes de escrever qualquer código** (não assumido da documentação — a
lição de "documentação mentiu, teste ao vivo não" já custou caro aqui): hook instrumentado
temporariamente, 28 payloads reais capturados, hook restaurado por hash. O que o teste mostrou:

- `agent_type`/`agent_id` chegam de verdade dentro de subagente (confirmado com `Explore` e
  `general-purpose`), e **na thread principal vêm ausentes, não nulos** — checar `=== null`
  teria classificado tudo errado.
- `prompt_id` presente em 100% dos payloads (exige Claude Code ≥ 2.1.196; a máquina roda 2.1.226).
- `duration_ms` vem de brinde, e a documentação não mencionava.
- **O achado que mudou o desenho**: o hook é global e capturou uma **outra sessão do usuário,
  rodando em outro projeto ao mesmo tempo**, no mesmo arquivo. Daí o arquivo por sessão — e daí
  a ausência de necessidade de banco.

**Implementação real**: `source/hooks/usage-log.js` (um script, dois eventos — `PostToolUse` e
`UserPromptSubmit` se distinguem pelo `hook_event_name` do próprio payload, sem flag a manter
sincronizada; `async: true` porque nada no turno espera a escrita, diferente do `loop-detect`).
Ledger em `~/.claude/base_project/usage/<dia>-<sessão>.jsonl`. Campos de entrada e resposta
truncados (300/150 chars) pra um único `Write` grande não transformar o ledger numa segunda
cópia do transcript. `source/claude/commands/usagebp.md` + equivalente opencode.
Registro nos dois instaladores pelo mesmo padrão de merge por marcador dos hooks existentes.
`dev/tests/usage-log.test.js` (7 testes) usa payloads copiados da captura real, não inventados.

**Limitação declarada, não contornada**: o ledger cobre **só o Claude Code**. O opencode não
tem arquivo equivalente de registro de hooks (o próprio `/status` já registrava isso), então
atividade feita lá fica de fora. O `/usagebp` é obrigado a dizer isso em todo relatório —
senão um zero vira conclusão errada. Já existiu um `opencode-usage-logger.js` via
`tool.execute.after`, removido com o dashboard e **nunca testado ao vivo**; se o lado opencode
importar, é trabalho próprio, não uma linha a mais aqui.

**Atribuição: exata para MCP, busca para CLI.** Ferramenta MCP se identifica sozinha
(`mcp__<servidor>__<tool>`). Ferramenta CLI chamada via `Bash` só aparece procurando o nome do
comando no campo `input` — é busca, não fato, e o `/usagebp` tem instrução explícita de
dizer isso em vez de apresentar um zero como prova de não-uso.

**Status**: `feito` (Fase 1 do livro-caixa: registrar e relatar). Promoção automática de um
achado bom a entrada permanente do catálogo continua sendo a Fase 4 do item 19, não entra aqui.

**Validado**: instalador re-rodado de verdade — `usage-log.js` sincronizado e registrado nos
dois eventos (`async=True`), `model`/`permissions`/demais hooks intactos. Ledger conferido em
produção: **duas sessões simultâneas geraram dois arquivos separados** (esta em `base_project`,
outra em `ERP`), com `agent_type` distinguindo thread principal de subagente e `cwd` separando
os projetos — exatamente o comportamento que dispensa o banco. `npm test` 32/32 (era 25),
`npx tsc` limpo, `npm run validate:plugins` ok, `npx biome check .` exit 0.

---

### 22. Promover ao catálogo o que o livro-caixa mostrar que presta

**O que é**: a antiga Fase 4 do [item 19](#19-descoberta-viva--período-de-teste-catálogo-deixa-de-ser-só-estático),
extraída para item próprio. Quando uma ferramenta que entrou pela descoberta viva acumular
uso real no livro-caixa, ela vira entrada permanente no `plugins.json` (mesmo schema do item
8) **e** ganha uma seção documentando como invocá-la — fechando o "não basta baixar, precisa
saber usar", pedido explícito na conversa que originou o item 19.

**Por que importa**: sem isso, uma ferramenta boa achada na web aberta continua sendo
redescoberta do zero a cada sessão, e o catálogo nunca aprende nada com o uso — que era
metade do argumento original de por que o base_project se diferencia de um marketplace.

**Por que não entra agora**: só faz sentido depois que existir histórico suficiente pra
promover algo. O livro-caixa começou a gravar em 15/08/2026 — hoje ele tem minutos de dados.
Implementar a promoção antes de ter o que promover seria construir contra um caso
hipotético, exatamente o que o item 19 já tinha errado ao carregar 4 fases de uma vez.

**Onde a decisão fica fácil quando chegar a hora**: o `--origin discovery` das linhas de
`install` já separa o que veio de fora do catálogo, e o `/usagebp` já cruza isso com uso
real. A entrada da decisão está pronta; falta só o ato de escrever no catálogo.

**Ponto em aberto**: onde a documentação de "como usar" mora. O desenho original dizia
`CLAUDE.md` do projeto-alvo, mas isso conflita com o princípio de zero pegada — e o próprio
item 19 já previa que ele incharia rápido. Candidato natural: um arquivo de referência no
escopo global, mesmo padrão de `project-standards.md`/`command-menu.md`.

**Status**: `ideia` · **escopo: fora por enquanto** (bloqueado por dados, não por decisão).

---

### 23. Multi-engine: sair de "só Claude Code" sem fingir paridade

**O que é**: o base_project passa a instalar também no **Codex CLI** e no **Kimi Code CLI**,
além de Claude Code e opencode. Não como paridade — como **níveis declarados**, porque as
quatro ferramentas não têm as mesmas capacidades e prometer que têm seria mentira que só
aparece na hora de usar.

**Por que importa**: a decisão veio do dono do projeto — "tem que funcionar em qualquer IA,
ou pelo menos nas mais populares". A tensão real que isso expõe: o valor do base_project está
concentrado justamente no que **não** porta (comandos, hooks, subagentes), e o item 21
(livro-caixa) tinha acabado de aprofundar ainda mais no que é exclusivo do Claude Code. Vale
registrar que os dois puxam para lados opostos — não é um detalhe técnico, é escolha de
produto.

**Portabilidade real, verificada na documentação de cada ferramenta (ago/2026), não presumida**:

| Capacidade | Claude Code | opencode | Codex CLI | Kimi Code CLI |
| - | - | - | - | - |
| Arquivo de instruções | `~/.claude/CLAUDE.md` | inline no `opencode.jsonc` | `~/.codex/AGENTS.md` | `~/.kimi/AGENTS.md` |
| MCP | `claude mcp add` | `mcp.json` | `[mcp_servers.X]` em `~/.codex/config.toml` | `kimi mcp add` / `--mcp-config-file` |
| Comandos próprios | ✅ `~/.claude/commands/` | ✅ `~/.config/opencode/command/` | ❓ formato não confirmado | ❌ só `/skill:` e `/flow:` |
| Skills | `~/.claude/skills/` | — | `~/.codex/skills/` | lê os três + `~/.config/agents/skills/` |
| Hooks | ✅ | plugin API | ⚠️ citado em feature flags, sintaxe não confirmada | ❌ |

**Níveis implementados**:

- **Nível 1 (completo)** — Claude Code, opencode: regras + comandos + agentes + hooks.
- **Nível 2 (regras + MCP)** — Codex CLI, Kimi Code CLI: recebem o mesmo bloco de regras e o
  catálogo de MCP. Sem comandos, sem hooks, sem subagentes.

**Implementação real**: a lógica de bloco delimitado do `CLAUDE.md` virou função reusável
(`Sync-InstructionBlock` / `sync_instruction_block`) chamada três vezes — nada foi duplicado
para ganhar os dois engines novos. MCP do Codex é emitido como TOML **append-only, com guarda
de existência**: o instalador não tem parser de TOML, então nunca reescreve um arquivo que não
consegue entender por inteiro — e tabela anexada no fim de um TOML não altera as de cima, que
é o que torna append a operação segura aqui. Servidor MCP remoto (`github`, que é `url`) é
**recusado com aviso** em vez de emitido com sintaxe adivinhada.

**O que foi deliberadamente não feito, e por quê**: o MCP do Kimi **não** é escrito no
`~/.kimi/config.toml`. O schema de MCP daquele arquivo não foi verificável na documentação, e
chutar a forma de um config do qual o usuário depende é como se corrompe um. Em vez disso o
`mcp.json` padrão é escrito e a flag exata (`kimi --mcp-config-file ...`) é impressa — a
escolha fica com ele.

**Regra de zero surpresa**: nada é escrito se a ferramenta não estiver instalada. Criar um
`~/.codex/` numa máquina sem Codex seria exatamente o efeito colateral que este projeto evita;
o instalador avisa e segue.

**A pista para o futuro (não implementada)**: **skills são a unidade que porta de verdade**. A
documentação do Kimi diz explicitamente que ele lê skills de `~/.claude/skills/` e
`~/.codex/skills/`, e chama isso de "cross-tool shared capability extensions (compatible with
Kimi CLI, Claude, Codex, and others)" — com `~/.config/agents/skills/` como local genérico
recomendado. Distribuir os comandos do base_project **como skills** cobriria as três
ferramentas de uma vez, sem escrever uma integração por ferramenta. É uma reestruturação
grande (comandos viram skills) e merece decisão própria, não entra de carona aqui.

**Status**: `feito` (Nível 2 para Codex e Kimi).

**Validado ao vivo, não só no caminho de skip**: nenhuma das duas ferramentas está instalada
nesta máquina, então o caminho de escrita foi exercitado criando `~/.codex` e `~/.kimi`
temporariamente, com um `config.toml` pré-existente contendo `model` e `[tui]` do "usuário".
Resultado: as duas chaves sobreviveram intactas, as 3 tabelas `[mcp_servers.*]` foram anexadas
com TOML válido, o servidor remoto foi recusado com aviso, `AGENTS.md` saiu com os marcadores
e em UTF-8 sem BOM, e a **segunda execução foi idempotente** (`already in config.toml - left as
is`). Diretórios de teste removidos depois. `npm test` 34/34, `npx tsc` limpo,
`npm run validate:plugins` ok, `npx biome check .` exit 0.

---

### 24. `/newgoal`: plano de construção 0-a-100%, disparado em segundo plano pelo `/newproject`

**O que é**: comando novo que produz `GOALS.md` na raiz do projeto-alvo — um plano de
construção denso, cobrindo backend, frontend, conectividade, banco de dados, auth, deploy,
testes e segurança, pesquisado de verdade (web, não achismo) numa única passada. Pensado
como a entrada que o `/execgoals` (item 29) consome para executar o projeto do zero.

**Por que importa**: pedido direto do dono do projeto — hoje o `/newproject` produz um plano
de alto nível em prosa; `/newgoal` aprofunda isso até virar itens checáveis por área, prontos
pra automação ler depois, sem precisar redescobrir nada.

**Como o disparo em background funciona**: `/newproject` já reúne o contexto (stack, tipo de
projeto, estado inicial) no seu próprio passo 1. Depois de apresentar o plano, ele despacha a
pesquisa do `/newgoal` como tarefa em segundo plano, repassando esse contexto pra nunca
perguntar de novo — e instrui explicitamente a **não narrar o progresso**, só uma linha
avisando que começou e, ao terminar, o caminho do arquivo. É o pedido explícito de "economizar
tokens": a pesquisa pesada fica no arquivo, não na conversa.

**Onde o arquivo mora, e por quê não é gitignored**: `GOALS.md` na raiz do projeto-alvo,
rastreado no git como `README.md`/`ARCHITECTURE.md` — é documentação de planejamento que o
usuário guarda e itera, não artefato regenerável como `graphify-out/`. Diferente do princípio
de zero pegada que rege o *instalador* (nada do base_project em si é escrito no projeto), aqui
o comando existe justamente para escrever no projeto-alvo — é o produto do comando, análogo a
como `/newproject` já produz plano (só que agora persistido em arquivo, não só na conversa).

**Idioma: inglês por pedido explícito**, mesmo sendo conteúdo renderizado ao usuário — exceção
deliberada à regra geral do projeto (texto pro usuário = idioma dele). `GOALS.md` é lido tanto
pelo usuário quanto por uma automação futura, e o usuário pediu inglês nominalmente.

**Reuso, não reinvenção**: o comando lê `project-standards.md` primeiro e usa a checklist como
base das seções de teste/CI/segurança, em vez de redefinir "projeto bem formado" do zero.

**Deliberadamente fora desta entrega**: o comando que executa contra o `GOALS.md` —
combinado explicitamente para depois, entrada separada. Construído no item 29 como
`/execgoals` (nome escolhido ali, não `/buildproject` como cogitado aqui).

**Status**: `feito` (o comando `/newgoal` e sua conexão com `/newproject`; a execução ficou
pro item 29).

**Validado**: `npm test` continua verde (nenhum teste novo — comando é só instrução em
markdown, mesma natureza dos demais comandos, sem lógica própria em JS a testar), `npx tsc`
limpo, `npm run validate:plugins` ok, `npx biome check .` exit 0. Sincronizado nos dois
engines via instalador re-rodado de verdade.

---

### 26. `/council` ganha portão de confirmação obrigatório; `/newgoal` aprende a chamá-lo por decisão

**O que é**: duas mudanças pequenas e ligadas. Primeiro, `/council` agora sempre pergunta antes
de rodar — não importa se foi chamado sozinho, junto com outro comando na mesma mensagem, ou
disparado de dentro da instrução de outro comando — porque roda ~6x o custo de uma resposta de
passe único (5 conselheiros + síntese). Segundo, `/newgoal` ganhou o passo 4a: se `/council` foi
invocado junto na mesma mensagem (`/newgoal /council`), cada decisão genuinamente contestada do
passo 4 (monolito vs. microserviço, SQL vs. NoSQL — não "qual test runner" quando só existe uma
escolha óbvia) passa pelo `/council` antes de virar item no `GOALS.md`, em vez de só escrever a
escolha direto.

**Por que importa**: pergunta direta do dono do projeto sobre se chamar `/newgoal` e `/council`
juntos seria entendido como "quero uma meta cujas decisões difíceis o conselho resolve" — a
resposta honesta foi que não, hoje não existe esse mecanismo, comandos aqui são corpos de
instrução isolados sem semântica combinada. A resposta virou pedido explícito de implementação,
mais um pedido à parte, independente do primeiro: `/council` sozinho também devia sempre
perguntar antes de gastar o token extra, com a frase-modelo *"chamar o council vai fazer você
gastar mais tokens para ter um resultado melhor, deseja realmente usar isso?"* — dita no idioma
do usuário, não copiada literalmente do inglês do arquivo de instrução.

**Por que o portão de confirmação não se aplica ao disparo em segundo plano do `/newproject`**:
esse caminho já é definido como silencioso — "no progress narration, no intermediate
questions" (mesma regra usada pro próprio `/newgoal` quando `/newproject` o dispara). Pausar pra
perguntar sobre `/council` ali quebraria essa garantia. Por isso o passo 4a do `/newgoal` só se
aplica ao modo direto/narrado, nunca ao modo em segundo plano — registrado explicitamente no
próprio arquivo pra não virar uma inconsistência descoberta mais tarde.

**Efeito colateral limpo**: a frase antiga do passo 4 do `council.md` ("Reserve this for
decisions that are actually worth 5x the thinking...") virou redundante com o novo passo 0 e
foi removida, não duplicada.

**Status**: `feito`.

**Validado**: `npm test` continua verde (mudança é só instrução em markdown nos dois comandos,
sem lógica própria em JS), `npx tsc` limpo, `npm run validate:plugins` ok, `npx biome check .`
exit 0. Aplicado direto nos 4 arquivos (source + cópias instaladas desta máquina em
`~/.claude/commands/` e `~/.config/opencode/command/`) por já terem o marcador
`base_project:managed`, sem precisar re-rodar o instalador.

---

### 27. `/goals` renomeado para `/newgoal`

**O que é**: o comando criado no item 24 e ajustado no item 26 trocou de nome — arquivo
(`goals.md` → `newgoal.md`) e toda referência interna (`/goals` → `/newgoal`) nos 4 comandos
que o mencionam (`newgoal.md`, `newproject.md`, `council.md`, `status.md`) e nos 4
`command-menu.md`. `GOALS.md`, o arquivo de saída que o comando produz no projeto-alvo, **não**
mudou de nome — só o comando que o gera.

**Por que importa**: pedido direto do dono do projeto: *"parece que goals ja existe, mas eu
quero criar o meu"*. Registrado sem inventar motivo além do que foi dito — o pedido em si já é
suficiente pra justificar o rename.

**Status**: `feito`.

**Validado**: `npm test` continua verde, `npx tsc` limpo, `npm run validate:plugins` ok.
Aplicado nos 4 arquivos-fonte + 4 cópias instaladas desta máquina (mesmo padrão dos itens
anteriores — marcador presente, editado direto, sem esperar reinstalação).

---

### 28. `/designreview`: crítica de design com base em pesquisa, dois pontos de entrada

**O que é**: comando novo que critica um design — mockup/screenshot/URL externo, ou algo que o
próprio Claude acabou de gerar — contra uma rubrica com base em pesquisa real (Nielsen Norman,
UICrit/UIST 2024, Criticmate/CHI 2026, UXBench 2026), reportando achados acionáveis no mesmo
formato do `ReportFindings` que o `/code-review` já usa. Camada determinística
(`dev/scripts/contrast-check.js`, sincronizado para `~/.claude/base_project/scripts/`) calcula
contraste WCAG e tamanho mínimo de alvo de toque antes de qualquer julgamento por LLM — o resto
(hierarquia visual, espaçamento, clareza de copy) fica pro julgamento mesmo, por não ter
resposta objetiva única.

**Por que importa**: pedido direto do dono do projeto — "queria criar uma skill de melhoria de
design". Antes de escrever qualquer instrução, rodou `/newgoal` de verdade nesta sessão (ver
`GOALS.md` na raiz do repo), incluindo duas perguntas via `AskUserQuestion` que só o usuário
podia responder: o que a skill checa (decidiu: as duas coisas — crítica externa e auto-checagem
do que o Claude gera) e onde ela mora (decidiu: dentro do próprio base_project, distribuída a
todo mundo, não uma skill pessoal). `GOALS.md` documenta a pesquisa completa e as fontes.

**Duas divergências entre o plano e o que foi construído, registradas no próprio `GOALS.md`**:
1. "Spacing-scale adherence" saiu da camada determinística — não existe uma escala de
   espaçamento universalmente "correta" pra checar sem conhecer os tokens de design do projeto
   específico; virou parte do julgamento na passada local, não código.
2. Os caminhos de entrada por URL/artifact viva não hardcodeiam `mcp__Claude_Browser__*` — esse
   nome de ferramenta é específico do Claude Code, e o comando também vai para o opencode, onde
   esse nome não resolveria. A instrução ficou genérica ("qualquer ferramenta de browser/preview
   disponível nesta sessão"), no mesmo espírito de como o `bootstrap.md` já abre o `graph.html`
   sem referenciar uma ferramenta específica.

**Por que a auto-checagem nunca vira hook**: hooks neste repositório (`post-edit-format.js`,
`usage-log.js`) são scripts determinísticos, não chamadas de LLM. Forçar uma passada de crítica
completa via hook em toda geração de UI adicionaria latência/custo real na maioria das vezes em
que não vale a pena — a auto-checagem fica como decisão de julgamento do próprio Claude, mesma
contenção que `/council` e o passo 4a do `/newgoal` já aplicam.

**Status**: `feito`.

**Validado**: 12 testes novos em `dev/tests/contrast-check.test.js` (contraste preto/branco =
21:1 exato, ordem fg/bg não importa, limiares AA/AAA normais vs. texto grande, alvo de toque
44x44 passa e 43x44 falha, parsing de argumentos) — todos verdes, mais os 34 já existentes.
`npx tsc` limpo, `npm run validate:plugins` ok. Sincronizado nos 2 instaladores (`install.ps1`/
`install.sh`, seção 8c-2, mesmo padrão do `scan-skill.js`) e aplicado direto nos arquivos já
instalados nesta máquina (comando + script), sem esperar reinstalação.

---

### 29. `/execgoals`: executa o `GOALS.md` que o `/newgoal` produziu

**O que é**: o contraponto de execução do item 24 — comando que lê `GOALS.md`, exige que ele
já exista (nunca improvisa um plano), mostra um resumo (quantos itens já `[x]`, quais dos
abertos são mais pesados/difíceis de reverter — instalar dependência, inicializar banco,
rodar CLI de scaffolding externa, `git init`) e pede uma única confirmação pra rodar a
sequência inteira, não confirmação por item. Depois, percorre os itens não marcados na ordem
em que `/newgoal` já os escreveu ("o que precisa existir antes do quê"), usando o fluxo
`architect` → `coder` pra mudanças não-triviais e aplicando direto o que é trivial. Cada item
só é marcado `[x]` depois de verificado de verdade (arquivo existe, teste passa, servidor
sobe) — mesmo padrão "exists/substantive/wired" que o `reviewer` já aplica em code review,
não só editar o checkbox porque a edição aconteceu.

**Por que importa**: pedido direto do dono do projeto — "eu tenho um newgoals, mas não tenho
um comando execgoals para executar as metas que fizemos". O nome `/execgoals` veio dele mesmo
(diferente de `/buildproject`, que era o nome provisório usado nos itens 19/24 antes deste);
mantido sem questionar, mesmo padrão do rename do item 27.

**Por que é o primeiro comando deste projeto que de fato constrói coisa do zero, e o que isso
muda no desenho**: todo comando anterior deste repositório é read-only (`/newproject`,
`/newgoal`, `/scanproject`, `/audit`) ou edita/critica algo que já existe em escopo pequeno
(`/fixproject`, `/designreview`). `/execgoals` pode instalar dependências reais, inicializar
banco, rodar `git init` — superfície de risco maior que qualquer coisa construída nesta sessão
até aqui. Resposta de desenho: uma confirmação única e informativa no início (não por item, que
seria lento demais pra um plano 0-a-100%, mas também não zero confirmação, dado o blast radius),
nunca fabricar credencial/placeholder que pareça real (segredo sempre vai pro `.env` gitignored
do projeto-alvo, mesma regra de sempre), e nunca perguntar decisão que o comando pode decidir
sozinho — só pra decisão que é genuinamente do usuário (provedor OAuth, região de cloud).

**Resumível por construção**: como cada item vira `[x]` no próprio `GOALS.md` conforme é
verificado, rodar `/execgoals` de novo depois de uma sessão interrompida lê o estado atual e
continua do primeiro item aberto — nunca reconstrói do zero, nunca repete trabalho já
verificado.

**Referências a `/buildproject` atualizadas**: `newgoal.md`, `newproject.md` e o `GOALS.md`
desta própria entrega do repositório (a do item 28) citavam o nome provisório `/buildproject`
— todas trocadas para `/execgoals` nos 8 arquivos-fonte + instalados relevantes, pra não deixar
um nome morto documentado como se fosse o real.

**Status**: `feito`.

**Validado**: `npm test` continua verde (comando é só instrução em markdown, sem lógica
própria em JS — mesma natureza de `/council`/`/newgoal`, não testável automaticamente por ser
julgamento, não cálculo), `npx tsc` limpo, `npm run validate:plugins` ok. Aplicado nos 2
arquivos-fonte + 2 cópias instaladas desta máquina, e nas 8 referências a `/buildproject`
corrigidas (4 arquivos-fonte + 4 instalados).

---

### 30. `/newgoal` ganha tipos de meta (`build`/`fix`/`feature`/`process`/`research`), classificação por fluxograma e grafo de dependência no `GOALS.md`

**O que é**: `/newgoal` sempre forçou todo plano pelo mesmo template — áreas de stack
(Backend/Frontend/Database/Auth/Deploy/Testing/Security), pensado pra construir um projeto do
zero. Isso já tinha mostrado rachadura real: a seção "Public Release Readiness" (item G deste
mesmo `GOALS.md`, produzida por este projeto sobre si mesmo) não é um plano de stack — é
licenciamento, CI, governança — e teve que forçar o template de Build, marcando a maioria das
áreas "não se aplica" e inventando uma estrutura A-G ad hoc por fora do que o comando sabia
gerar. A mudança: um passo novo (3) classifica o tipo da meta por um fluxograma Mermaid
(código/config vs. documento; comportamento quebrado vs. capacidade nova vs. plano de stack
inteiro vs. mudança organizacional) antes de pesquisar ou escrever qualquer coisa, e lê o
módulo correspondente em `references/goal-types/<tipo>.md` — cada um define dono padrão
(`coder`/`architect`/`(manual)`), as áreas daquele tipo, a convenção de "done-when", e a regra
de ordenação. Pedidos puramente de pesquisa sem nada pra executar depois pulam `GOALS.md`
inteiramente (viram o documento direto) em vez de virar um checklist de um item só. O passo 5
(escrever `GOALS.md`) também ganhou instrução pra gerar um `flowchart` Mermaid logo abaixo de
cada cabeçalho `GOALS N`, mostrando a ordem de dependência entre áreas/itens principais daquela
seção — GitHub renderiza nativo, e erro de ordenação fica mais fácil de ver num grafo do que
numa lista.

**Por que importa**: pedido direto do dono do projeto — "quero melhorar o newgoals 100%,
tornar ele com o escopo mais profissional da área" — seguido de uma pergunta específica sobre
se `"pense como um engenheiro sênior..."` funciona como técnica. Resposta discutida em
conversa (não implementada como código, é só contexto de design): role-prompting sozinho tem
evidência fraca — o que muda resultado é estrutura explícita (critério de pronto, quem
executa, o que bloqueia o quê), não invocar uma persona. Por isso os módulos codificam um
schema 5W1H (what/why/who/where/how + done-when) como disciplina de quem escreve o plano, em
vez de uma instrução de personagem. A modularização em si (arquivo por tipo em vez de tudo
dentro de `newgoal.md`) replica um padrão que já existe no repo — `project-standards.md` como
referência única lida por vários comandos — em vez de inventar um mecanismo novo.

**Achado colateral real, não hipotético**: os dois scripts do instalador (`install.sh` linha
~488, `install.ps1` linha ~595) sincronizavam `references/*.md` sem recursão — um glob de
nível único. A nova subpasta `goal-types/` teria sido silenciosamente ignorada em qualquer
instalação real, inclusive as asserções de CI que este item também adiciona. Corrigido nos
dois scripts pra recursar preservando a subpasta relativa (`find ... -name "*.md"` +
`dirname`/`mkdir -p` no bash; `-Recurse` + `Substring`/`Split-Path` no PowerShell), e validado
de verdade: instalação limpa contra `$HOME` de teste em ambos os scripts (bash e PowerShell),
confirmando os 5 arquivos de `goal-types/` presentes nos dois engines depois — não assumido
só pela ausência de erro.

**Status**: `feito`.

**Validado**: `npm test` 46/46, `npx tsc --noEmit` limpo, `npx biome check .` (1 warning + 12
infos pré-existentes, nenhum nos arquivos tocados aqui), `npm run validate:plugins` ok.
Instalação real testada contra `$HOME` de teste isolado (bash: instalação limpa + segunda
rodada idempotente; PowerShell: instalação limpa), confirmando os 5 módulos presentes em
`references/goal-types/` nos dois engines depois de rodar. Instalador também rodado contra
esta própria máquina (`~/.claude`, `~/.config/opencode`) pra sincronizar de verdade, não só
editar `source/`. CI (`.github/workflows/ci.yml`) ganhou as mesmas 5 asserções por engine, nos
dois runners (Linux/macOS via bash, Windows via PowerShell) — ainda não confirmado num run
real do GitHub Actions, só localmente; próximo push cobre isso.

---

### 31. `/newgoal`: "feeding" de contexto melhorado antes de classificar/pesquisar

**O que é**: ideia levantada pelo dono do projeto, ainda crua — "`/newgoal` fazer um
feeding para contexto melhorado". Ainda não especificado com precisão; melhor palpite
antes de decidir junto: hoje o passo 1 do `/newgoal` só pergunta stack/tipo/estado ao
usuário quando nada foi estabelecido na sessão, e o passo 2 lê só
`project-standards.md` — nunca lê o estado real do projeto em si (código existente,
`graphify-out/` se já existe, `GOALS.md` de sessões anteriores além do merge do passo 6).
Um "feeding" poderia significar: antes de classificar o tipo (passo 3) ou pesquisar
(passo 4), ingerir contexto real do projeto — reaproveitando o artefato que `/bootstrap`
já produz (`repomix-output.xml`/`graphify-out/`, mesmo mecanismo citado no
`CLAUDE.md` global: "antes de escanear um projeto desconhecido, checar `graphify-out/`;
se faltando, rodar `/bootstrap` primeiro") — em vez de decidir o tipo/áreas só com base
no que o usuário descreveu em texto.
**Por que pode importar**: um plano gerado sem olhar o projeto real corre o risco de
reinventar o que já existe, ou classificar errado (ex: tratar como `feature` algo que já
está parcialmente implementado, ou como `build` um projeto que já tem stack decidida no
código). Contexto melhor no `/newgoal` reduz isso.

**Decisão de forma (2026-08-17, dono do projeto)**: não deve virar mais um passo interno
do `/newgoal` — deve ser um **comando externo próprio**, que se mescla ao `/newgoal`
quando chamado junto na mesma mensagem, exatamente o mecanismo que já existe pro
`/council` (passo 4a de `newgoal.md`: `/newgoal /council` roda `/council` por decisão
contestada antes de escrever o item). Ou seja: `/newgoal` sozinho continua como está hoje
(passo 1/2 normais); `/newgoal /<nome-do-comando>` na mesma mensagem dispara essa
ingestão de contexto primeiro, e `/newgoal` usa o resultado ao classificar (passo 3) e
pesquisar (passo 4). Vantagem sobre embutir direto: fica opcional/composável, e outros
comandos poderiam invocar o mesmo mecanismo depois sem duplicar lógica.

**Status**: `feito` — o dono do projeto refinou o conteúdo em 2026-08-18: não é sobre
reaproveitar artefato de código (`repomix`/`graphify`), é sobre pesquisar o *domínio* do
projeto (base científica, cultural, regulatória, midiática) pra dar mais repertório antes
de planejar — algo que `/newgoal`'s próprio passo 4 nunca cobriu (ele pesquisa *como
construir*, não *sobre o que é o projeto*). Nome final: `/repertoire`. Planejado via
`/newgoal` (GOALS 3 — feature-type) e construído via `/execgoals`, não implementado
ad-hoc como `/pr`/`/undo` foram — decisão do próprio dono do projeto de rotear essa pela
disciplina de planejamento normal.

Mecanismo: decompõe em até 5 "lentes" de referência (científica, regulatória, cultural,
mídia, mercado) — não todas obrigatórias por projeto, julgadas caso a caso, nunca uma
tabela fixa por indústria (mesmo erro que forçar `build.md` num goal não-Build já causou
nesta própria história, ver GOALS 2). Mostra o plano de lentes e confirma antes de gastar
orçamento de pesquisa (mesma disciplina do `/council`, e a estratégia que a pesquisa real
de agentes de deep-research mostrou ser a mais robusta — "unified intent-planning").
Produz `REPERTOIRE.md` na raiz do projeto-alvo. Combina só via invocação junto
(`/newgoal /repertoire`), nunca embutido como passo obrigatório do `/newgoal` — exatamente
a "Decisão de forma" já travada acima, agora implementada como tal.

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46, `npm run
validate:plugins` ok. Wired em `command-menu.md`, README.md (tabela + contagem 19→20),
`ARCHITECTURE.md` (§1/§4/§5.2), `status.md` (exemplo, os dois engines), CI
(`install-test`, bash + PowerShell, os dois engines), `newgoal.md` passo 4b (os dois
engines). Instalador ainda não rerodado nesta entrada — ver validação final da sessão.
**Não testado invocando `/repertoire` de verdade** contra um projeto real com domínio
próprio (científico/cultural/etc.) — a régua acima é a especificação escrita e pesquisada
via `/newgoal` (`GOALS.md` GOALS 3), não uma execução observada.

---

### 32. `/newproject` + `/newgoal`: mecanismo de disparo em segundo plano nunca foi nomeado nem validado ao vivo

**O que é**: achado de uma auditoria pedida pelo dono do projeto sobre todos os 17
comandos. `/newproject` (passo 6) e `/newgoal` (introdução, "Dispatched from
`/newproject`... it must run as a background task") instruem rodar a pesquisa do
`/newgoal` "em segundo plano, sem narrar", mas nenhum dos dois arquivos nomeia a
primitiva real que faria isso — Claude Code não tem um "rodar slash command em
background" nativo; isso só existe hoje via a tool `Agent`/`Task` com
`run_in_background: true`. Conferido no próprio item 24 deste ROADMAP: a seção
"Validado" registra só testes/`tsc`/lint/sync — nenhuma execução real observando se o
comportamento (zero narração, só o path no fim) de fato acontece.

**Por que pode importar**: sem a primitiva nomeada explicitamente no texto do comando, o
risco real é o modelo simplesmente executar os passos do `/newgoal` inline dentro da
mesma resposta, narrando tudo — exatamente o oposto do que foi desenhado ("economizar
tokens: a pesquisa pesada fica no arquivo, não na conversa").

**Status**: `feito` (só o lado Claude Code). `newproject.md` passo 6 e a introdução de
`newgoal.md` agora nomeiam explicitamente a tool `Agent` com `run_in_background: true`
carregando as instruções do `/newgoal` como prompt, e instruem não rodar os passos
inline. Lado opencode: **não nomeei uma primitiva específica** — não achei evidência no
próprio repositório (`opencode-instructions.md`, `source/opencode/agent/*.md`) de que
opencode tenha um mecanismo de subagente assíncrono/backgrounded equivalente ao `Agent`
tool do Claude Code (o que existe documentado é `@agent-name`, que parece síncrono). Os
dois arquivos opencode foram ajustados pra dizer "use o que a sessão expuser pra isso, ou
diga explicitamente que não há tal mecanismo" em vez de inventar um nome de tool não
verificado — mais honesto que uma afirmação errada, mas ainda deixa em aberto se opencode
de fato consegue background real aqui.

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46. **Não
validado ao vivo** — não rodei `/newproject` de verdade observando o comportamento, meu
fix ainda descreve o *mecanismo pretendido*, não confirma que a tool `Agent` se comporta
exatamente como descrito quando chamada de dentro da execução de um comando (versus
sendo chamada diretamente por mim, como fiz nesta mesma sessão pra outras tarefas). Se
quiser essa confirmação de verdade, precisaria rodar `/newproject` numa sessão nova e
observar se a conversa fica livre de narração até o path final do `GOALS.md` aparecer.

---

### 33. `/ship`: scan de segredo antes de commitar é só por nome de arquivo, não por conteúdo

**O que é**: achado da mesma auditoria. O passo 4 de `ship.md` flagra `.env`, `*.pem`,
`*_rsa`/`*_ed25519`, `credentials.json`, `*.key` — tudo por **nome** do arquivo. Uma API
key hardcoded dentro de um `.js`/`.ts`/`.py` comum (nome normal) passa direto pro commit
sem ser pega.

**Por que pode importar**: o `CLAUDE.md` global do próprio base_project proíbe
explicitamente "commit or hardcode real API keys, tokens, or credentials" — mas `/ship`,
o comando que efetivamente commita, não tem nenhuma checagem que pegue esse caso comum.
`/audit` já sabe usar `gitleaks`/`trufflehog`, mas só como scan pós-fato (rodado sob
pedido), nunca reaproveitado no pré-commit do `/ship`.

**Status**: `feito`. Passo 4 do `ship.md` (nos dois engines) agora roda
`gitleaks protect --staged --no-banner` se `gitleaks` estiver instalado, senão faz grep
do conteúdo do que vai ser staged por padrões de alto sinal (`AKIA[0-9A-Z]{16}`,
`sk-[a-zA-Z0-9]{20,}`, `ghp_[A-Za-z0-9]{36}`, cabeçalho `-----BEGIN...PRIVATE KEY-----`) —
tratado com a mesma severidade que um match por nome de arquivo (exclui do staging, nunca
"só dessa vez").

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46. **Não
validado ao vivo** — é instrução em markdown (mesma natureza dos demais comandos, sem
lógica própria em JS a testar); não rodei `/ship` de verdade contra um arquivo com um
segredo hardcoded pra confirmar que o grep pega o caso.

---

### 34. `/audit`: fallback de vulnerabilidade de dependência só cobre JS e Python

**O que é**: achado da mesma auditoria. Sem Strix instalado, `audit.md` cai para
`npm audit`/`pip-audit` — nada previsto pra Go (`govulncheck`), Rust (`cargo audit`),
Ruby (`bundle audit`), ou outro ecossistema.

**Por que pode importar**: inconsistente com o resto do projeto, que é deliberadamente
agnóstico de stack (`CLAUDE.md`: "detect... do not assume a specific stack or
toolchain", regra que `/scanproject`, `/ship`, `reviewer` já seguem).

**Status**: `feito`. Passo 1 do `audit.md` (nos dois engines) agora detecta o manifesto
presente (`go.mod` → `govulncheck`, `Cargo.toml` → `cargo audit`, `Gemfile` → `bundle
audit`, além dos fallbacks JS/Python já existentes), roda todos os aplicáveis se houver
mais de um manifesto no repo, e avisa em vez de pular silenciosamente se a ferramenta
certa não estiver instalada.

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46. Não testado
ao vivo contra um repo Go/Rust/Ruby real (não há nenhum neste projeto pra testar contra).

---

### 35. `/pr`: comando novo pra abrir PR depois do `/ship`

**O que é**: ideia levantada na mesma auditoria. `/ship` (passo 9) já menciona que
"`gh pr create` está disponível como próximo passo" quando a branch atual não é
`main`/`master`, mas explicitamente não roda — "esse comando faz o shipping da branch,
não abrir o PR". Hoje ninguém fecha esse loop: o usuário tem que lembrar de rodar
`gh pr create` manualmente.

**Por que pode importar**: mesmo padrão que o resto do projeto já usa em todo lugar
(`/ship`, `/update`, `/uninstall`) — confirma antes, nunca força, guia passo a passo em
vez de deixar cru. Um `/pr` rascunharia o título/corpo a partir do commit range (mesma
lógica que `/ship` já usa pra Conventional Commits) e pediria confirmação antes de abrir.

**Status**: `feito` — pedido diretamente pelo dono do projeto depois de registrado. Comando
novo `source/claude/commands/pr.md` (+ espelho opencode): inventário read-only (`gh`
instalado/autenticado, branch não é a base, nada não commitado/não enviado pendente, sem
PR já existente pra essa branch), descobre a branch base de verdade (`gh repo view`),
rascunha título/corpo do range de commits real (`git log`/`git diff --stat` contra a
base, convenção Conventional Commits igual `/ship`), mostra e confirma antes de
`gh pr create`. Nunca commita/sobe nada sozinho (aponta pro `/ship` se houver pendência),
nunca merge.

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46 (comando é só
instrução em markdown, sem lógica própria em JS a testar — mesma natureza dos demais
comandos), `npm run validate:plugins` ok. Wired em `command-menu.md`, README.md (tabela +
contagem 17→19), `ARCHITECTURE.md` (§1/§4/§5.2), `status.md` (exemplo, os dois engines), e
nas asserções do CI (`install-test`, bash + PowerShell, os dois engines). Instalador
rerodado de verdade nesta máquina — `pr.md` confirmado presente em
`~/.claude/commands/` e `~/.config/opencode/command/`. **Não testado invocando `/pr` de
verdade** (precisaria de uma sessão nova pro comando recém-instalado ficar disponível, e
um repo com PR real pra abrir — não fiz isso).

---

### 36. `/undo`: comando novo pra reverter o último lote de mudança automatizada

**O que é**: ideia levantada na mesma auditoria. `/execgoals` e `/fixproject` fazem
mudanças reais (arquivos, dependências, em alguns casos estado de serviço) sem commitar
automaticamente — mas se o resultado não agradar, hoje o usuário precisa saber git puro
(`git diff`, `git restore`, `git reset`) pra reverter, sem nenhum comando deste projeto
guiando isso.

**Por que pode importar**: é o único ponto cego na filosofia "guiar, nunca cru" que
`/ship`/`/update`/`/uninstall` já aplicam em toda outra operação sensível deste projeto.

**Status**: `feito` — pedido diretamente pelo dono do projeto depois de registrado.
Comando novo `source/claude/commands/undo.md` (+ espelho opencode), com o escopo que
ficou em aberto na primeira versão deste item resolvido via tiers de risco separados:
inventário read-only primeiro (mudança não commitada? último commit já foi enviado pro
upstream?), decide o alvo por prioridade (mudança não commitada > commit local não
enviado > commit já enviado) a menos que `$ARGUMENTS` nomeie um alvo específico. 4 tiers
com confirmação **separada** cada um: 1 (arquivo rastreado modificado → `git restore`),
1b (arquivo novo não rastreado → `git clean` só nos paths listados, nunca `-fd` cego), 2
(commit local não enviado → `git reset --soft` como padrão, `--hard` só com segunda
confirmação nomeando o que se perde), 3 (commit já enviado → nunca `reset`, só
`git revert HEAD`, já que reescrever história aqui exigiria force-push — coisa que este
projeto nunca faz em comando nenhum). Nunca encadeia tiers automaticamente mesmo se
`$ARGUMENTS` parecer confiante ("desfaz tudo").

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46, `npm run
validate:plugins` ok. Wired em `command-menu.md`, README.md (tabela + contagem 17→19),
`ARCHITECTURE.md` (§1/§4/§5.2), `status.md` (exemplo, os dois engines), e nas asserções
do CI (`install-test`, bash + PowerShell, os dois engines). Instalador rerodado de
verdade nesta máquina — `undo.md` confirmado presente em `~/.claude/commands/` e
`~/.config/opencode/command/`. **Não testado invocando `/undo` de verdade** contra um
repo com mudança real em cada um dos 4 tiers — a régua acima é a especificação, não uma
execução observada.

---

### 37. `/designreview`: calibração contra exemplares reais nomeados + 2 entradas novas no catálogo

**O que é**: pedido direto do dono do projeto — `/designreview` julgava sem nenhum ponto de
referência concreto (impressão do modelo, sem âncora). Planejado via `/newgoal` (GOALS 4,
feature-type) e construído via `/execgoals`.

**Pesquisa real**: o próprio dataset UICrit (já citado no GOALS 1) mostrou que exemplares
few-shot/visuais elevam a qualidade do feedback de LLM em crítica de design; pesquisa geral
de LLM-as-judge confirma que 2-4 exemplos nomeados ancoram a escala do julgador melhor que
critério abstrato sozinho. Achei também o **StyleSeed** (`bitjaru/styleseed` — engine de
julgamento de design open-source, MIT, 100+ estrelas, feito pra Claude Code/Cursor, com
skins de referência compiladas de Stripe/Linear/Vercel/Notion/Toss — a escolha das 4 marcas
nomeadas no `/designreview` vem dessa curadoria independente) e o **UX/UI Agent Skills**
(`plugin87` — 138 design systems de referência, tokens DTCG, WCAG 2.2, geração de código
pra qualquer framework).

**O que mudou**:
- `designreview.md` (os dois engines) ganhou o passo 2b: nomeia 1-2 exemplares reais
  (Stripe/Linear/Vercel/Notion) antes de julgar, e opcionalmente abre uma galeria de
  referência ao vivo (Mobbin/Awwwards/Godly/Land-book) se já houver tooling de browser
  disponível na sessão — nunca obrigatório, só um aprofundamento quando sai de graça.
  Passo 6 (relatório) ganhou uma linha mencionando o `/plugins` quando o achado pedir
  reconstrução de verdade, não só ajuste.
- `plugins.json`: 2 entradas novas (`styleseed`, `ux-ui-agent-skills`), `claude_only: true`
  nas duas — os READMEs reais de ambas não mencionam opencode em lugar nenhum, então não
  inventei suporte (mesma regra que `/plugins` step 5b já aplica pra descoberta ao vivo).
  Comando de instalação confirmado direto do README de cada repo via `gh api .../readme`,
  não inventado: `npx skills add bitjaru/styleseed` e `npx ux-ui-agent-skills init`.
  Adicionadas aos perfis `design` e `full`.

**Status**: `feito`.

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 46/46, `npm run
validate:plugins` ok (as 2 entradas novas passam no schema). Wired em `README.md` (tabela
`/designreview` + lista "Currently cataloged"), `ARCHITECTURE.md` §5.2. **Não testado
invocando `/designreview` de verdade** com o passo 2b novo, nem instalando StyleSeed/
UX-UI-Agent-Skills de verdade — a régua é a especificação escrita e pesquisada via
`/newgoal` (`GOALS.md` GOALS 4), não uma execução observada.

---

### 38. `/diario`: diário de contribuições por projeto, fora de todo repositório

**O que é**: pedido direto do dono do projeto — manter um diário de contribuições por projeto
(no formato do template de projeto de extensão que ele precisa preencher), centralizado em
`D:\ProjetosPessoais\Diarios_contribuicao`, acumulando conforme o trabalho acontece. Com um
requisito absoluto: *"coloque de um jeito que isso não apareça quando subir para o github, não
pode aparecer isso lá de jeito nenhum."* Planejado via `/newgoal` (GOALS 5, feature-type) e
construído via `/execgoals`.

**A garantia de segurança é arquitetural, não uma promessa de `.gitignore`** — e foi verificada,
não assumida: `D:\ProjetosPessoais` **não é repositório git** (`git rev-parse
--is-inside-work-tree` → fatal), enquanto os 6 projetos abaixo dele **são**, com remotes ativos
no GitHub. Os diários ficam numa pasta irmã de todos os repos, dentro de nenhum, então o git
não os enxerga nem em princípio. Por cima disso, mais duas travas independentes: `.gitignore`
com `*` dentro da pasta (caso alguém rode `git init` ali um dia) e um guard no próprio comando,
que se recusa a escrever se o destino resolvido estiver dentro de uma work tree. Verificado ao
vivo depois de escrever os 5 diários: `git status` de cada um dos 5 repos não enxerga nenhum
arquivo de diário.

**Reuso em vez de mecanismo novo**: o hook `usage-log.js` já vinha gravando tudo desde
17/08/2026 — 2826 eventos com `cwd`, `ts`, `tool` e prompt. A captura já existia; faltava só a
síntese. É isso que torna "vai acrescentando automaticamente" verdade no sentido honesto: os
fatos são capturados continuamente, e `/diario` sintetiza qualquer período depois, mesmo sem
rodar o comando naquele dia.

**Comando, não hook** — precedente já fixado neste repo pelo `designreview.md`: hook aqui é
script determinístico, nunca chamada de LLM. Redação narrativa precisa de LLM, então é comando.
A regra em `source/CLAUDE.md`/`opencode-instructions.md` apenas *sugere* rodar `/diario` ao
fechar tarefa substancial, no mesmo formato da sugestão de plugin ("suggest only, never
auto-install") — sugere, nunca escreve sozinho.

**Split determinístico/narrativo**, terceiro uso do mesmo padrão (`contrast-check.js` +
`/designreview`, `scan-skill.js` + `/plugins`): `dev/scripts/diary-source.js` extrai fatos
(agrupamento por projeto/dia, duração com corte de ociosidade acima de 30min, arquivos tocados,
commits) e tem 26 testes reais; o comando só redige.

**Dois achados reais durante a execução, nenhum previsto no plano**:
1. **Nome de projeto ≠ nome de pasta.** A pasta é `ERP_HK`, mas o projeto é `ERP` (nome do
   remote, e como o dono se refere a ele) — apontado pelo próprio dono do projeto durante o
   `/execgoals`. `diary-source.js` passou a resolver identidade pelo remote, com fallback pro
   nome da pasta.
2. **O ledger guarda `input` como string JSON truncada, não objeto.** Meu código lia como
   objeto e extraía **zero** arquivos — defeito silencioso que os fixtures não pegavam, só
   apareceu ao rodar contra o ledger real. Corrigido com parse + fallback por regex (a
   truncagem quebra o JSON justamente nos eventos maiores), com casos de regressão adicionados.

**Exceção de idioma registrada**: os dois `diario.md` passam a casar na verificação de drift de
português documentada no `CLAUDE.md`, porque contêm um *bloco de exemplo* do formato de saída,
que é português por design (o diário é lido por pessoas). A verificação no `CLAUDE.md` foi
atualizada pra nomear essa exceção — português fora do bloco de exemplo continua sendo drift.

**Status**: `feito`.

**Validado**: `npx tsc` limpo, `npx biome check` exit 0, `npm test` 72/72 (46 → 72, +26 novos),
`npm run validate:plugins` ok. 5 diários escritos de verdade (base_project, ERP, TunelSSH,
Personal_app, MGGP_Vmatlab) a partir de evidência real — ledger desde 17/08 e histórico git
desde 29/07. Guard de segurança exercitado ao vivo (recusa/permite), e ausência dos diários
confirmada no `git status` dos 5 repos. **Não testado**: invocar `/diario` como comando de
verdade numa sessão nova (os diários desta entrega foram escritos executando o plano, com o
mesmo script e formato que o comando usa), nem o caminho de *append* incremental — o primeiro
append real só acontece na próxima vez que o comando rodar.

**Fora de escopo, deliberado**: versionar os diários num repositório privado (reintroduziria
exatamente o risco que o pedido eliminou); exportar pro PDF da universidade com assinaturas; e
retenção do ledger — se aqueles `.jsonl` forem apagados, história não sintetizada se perde, e a
mitigação é rodar `/diario` com alguma regularidade.

**Decisão do dono do projeto**: diários criados para 5 projetos — `Personal APP`, `TunelSSH`,
`MGGP_Vmatlab`, `base_project` e `ERP`. `IC` foi excluído explicitamente; `ponto_csh` não foi
selecionado.

---

### 39. `/diario`: entregável vira `.docx`, `.md` some pra dentro de `_source/`

**O que é**: pedido direto do dono do projeto, depois de ver o item 38 pronto — o entregável
devia ser `.docx`, "igual eu te entreguei" (referência ao template PDF de diário de contribuição
que ele mostrou originalmente, assinado via gov.br — claramente autorado em Word). Mudança de
formato de saída, não de mecanismo: `diary-source.js` (extração determinística) continua
igual, intocado.

**Decisão de arquitetura: sem dependência nova nem script permanente pra gerar `.docx`.**
Cogitei manter um `dev/scripts/diary-render.js` no repositório, mas isso exigiria a dependência
`docx` (npm) no `package.json` do base_project — que hoje é só tooling de dev/CI
(`ajv`+`ajv-formats`, `biome`, `typescript`), e quebraria a portabilidade que
`scan-skill.js`/`contrast-check.js`/`diary-source.js` têm hoje (só Node built-in, funcionam
soltos depois de copiados pra `~/.claude/base_project/scripts/`, sem `node_modules` por perto).
O skill `docx` já resolve isso do jeito certo: é pensado pra escrever um script docx-js
descartável na hora, não pra instalar uma ferramenta permanente. `diario.md` passou a instruir
isso como passo 10, em vez de apontar pra um script commitado.

**Dois arquivos por projeto, papéis diferentes**: `_source/<projeto>.md` (cópia de trabalho
interna, é nela que `/diario` acrescenta) e `<projeto>.docx` na raiz da pasta de diários (o
entregável, regenerado do zero a cada execução a partir do `.md` completo). Regenerar do zero
em vez de tentar corrigir o XML de um `.docx` existente incrementalmente — editar XML de Word
é frágil (`unzip`/editar/`zip`, precisa de `merge_runs.py` porque o Word fragmenta texto em
vários `<w:r>`); regenerar é determinístico e mais simples pro tamanho de documento envolvido.
A prosa das entradas já escritas nunca muda de verdade — só é lida de volta do `.md` fonte, não
reconstruída a cada vez.

**Bug real encontrado ao verificar, não ao rodar sem erro**: o primeiro conversor tratava cada
*linha* do markdown como um parágrafo — mas os diários deste projeto quebram parágrafo em
várias linhas (convenção de ~88-90 caracteres já usada em todo o resto do repositório). Um
`**negrito**` que começa numa linha e termina na próxima nunca casava com o regex por-linha,
deixando os `**` literais no texto final. **O script rodou sem exceção nas 5 conversões** — só
foi pego abrindo o `.docx` como ZIP e fazendo grep por `**` residual no `document.xml`. Corrigido
juntando linhas consecutivas não-vazias num parágrafo antes de interpretar o inline; `diario.md`
passou a instruir essa mesma checagem pós-render como passo 11, obrigatório mesmo sem
LibreOffice disponível pra render visual.

**Limite real desta máquina, registrado por transparência**: nem `pandoc` nem `soffice`
(LibreOffice) estão instalados aqui — o passo de "converter pra PDF e olhar a página" que o
skill `docx` recomenda como verificação final não pôde rodar. A verificação que rodou de fato:
XML bem-formado (`xml.dom.minidom`), contagem de "Dia N" no XML batendo com o número de entradas
da fonte, e zero `**` residual — real, mas mais fraca que inspeção visual.

**Status**: `feito`.

**Validado**: os 5 diários já escritos no item 38 foram movidos pra `_source/*.md` e
re-renderizados como `.docx` na raiz — `base_project` (13 dias), `ERP` (13), `TunelSSH` (11),
`Personal_app` (6), `MGGP_Vmatlab` (3), todos com a contagem de dias no XML batendo com a fonte
e zero `**` residual depois do fix. `npx tsc`/`npx biome check`/`npm test` (72/72, sem mudança —
nenhum código de `dev/` foi tocado) continuam verdes. **Não validado**: renderização visual real
(sem LibreOffice nesta máquina) e o caminho de *append* — regenerar um `.docx` que já tinha um
`.docx` anterior de uma execução de verdade do comando (o que aconteceu aqui foi conversão do
formato antigo, não um segundo `/diario` incremental).

---

### 40. `/ship`: avisar explicitamente quando o push não vai aparecer na página inicial do repo

**O que é**: incidente real reportado pelo dono do projeto, ocorrido no `Personal_app_android`
(21-22/08/2026). Trabalho de KMP/iOS inteiro foi commitado e enviado só pra
`feature/kmp-ios` — `git push` funcionou, mas o GitHub continuava mostrando `main` (branch
padrão) 4 commits atrás, e o repositório parecia "não atualizado" mesmo com o push real
confirmado. O banner amarelo "Compare & pull request" do GitHub não era um PR de verdade
(`gh pr list` retornava `[]`) — só sugestão automática de branch à frente, facilmente
confundida com "já tem PR aberto".

**Correção aplicada pelo usuário, real**: `gh pr create --base main --head feature/kmp-ios`
→ PR #1, `gh pr merge 1 --merge` → `main` avançou, `git pull` local sincronizou.

**Causa raiz do lado do `/ship`**: o passo 9 já existia e mencionava `gh pr create` quando a
branch não era `main`/`master`, mas (a) o texto era uma menção genérica, não uma explicação
de *por que* isso importa — não dizia que a página inicial do GitHub renderiza especificamente
a branch padrão e simplesmente não mostra push numa branch diferente até merge; (b)
`main`/`master` estava hardcoded em vez de checar a branch padrão real do repositório; (c) o
relatório final (passo 10) não repetia esse aviso, então ficava fácil de passar batido.

**O que mudou**: `ship.md` (os dois engines) passo 9 agora detecta a branch padrão de verdade
(`gh repo view --json defaultBranchRef`, mesma checagem que o `/pr` já faz — reuso, não
reinvenção), e se a branch enviada não for a padrão, avisa explicitamente que a página inicial
do GitHub não vai refletir esse push até merge — nomeando esse exato tipo de confusão como já
tendo acontecido de verdade, não um "pode acontecer" hipotético. Passo 10 agora exige repetir
esse aviso no relatório final, não deixar só no passo 9. Os dois passos apontam pro `/pr`
(criado no item 35 deste ROADMAP) como próximo passo concreto, em vez do genérico
`gh pr create`.

**Status**: `feito`.

**Validado**: mudança é só texto de instrução (mesma natureza de todo comando deste projeto,
sem lógica própria em JS a testar) — `npx tsc`/`npx biome check`/`npm test` não são afetados
por edição em `.md`, mas rodados mesmo assim por hábito antes do commit. **Não testado
rodando `/ship` de verdade** numa branch não-padrão pra confirmar que o aviso aparece como
esperado — o incidente original já foi resolvido manualmente pelo usuário antes desta correção
existir; a régua acima é a especificação, a próxima vez que `/ship` rodar numa feature branch
é o teste real.

---

### 41. `/repertoire`: ampliado pra cobrir pesquisa de tópico avulso, não só domínio de projeto

**O que é**: feedback direto do dono do projeto depois de eu ter pedido pra pesquisar
"harness engineering" e "loop engineering" (conceitos de engenharia de agentes de IA) via
`/repertoire` — respondi que não se encaixava, porque as 5 lentes do comando eram descritas
em termos de "o domínio real do projeto sendo construído" (base científica, regulatória,
cultural, mídia *sobre o produto*), não de um tópico avulso ouvido em algum lugar. O dono
discordou: "o repertoire era pra ter capacidade de ter esse escopo de pesquisa... isso era
a função dele desde o início", e pediu explicitamente pra reestruturar o comando existente
em vez de criar um novo — "temos que parar de querer ficar criando comando sem necessidade".

**Decisão de design**: as 5 lentes (científica, regulatória, cultural, mídia, competitiva)
já generalizam bem pra qualquer assunto, não só pra "produto sendo construído" — o gap não
era de mecanismo, era de enquadramento na descrição do comando. `repertoire.md` (os dois
engines + a variante lite) ganhou um novo passo 1 que ramifica entre dois modos: pesquisa
de domínio de projeto (alimenta `/newgoal`, como antes) ou pesquisa de tópico avulso
(independente de construir algo), sem duplicar a lógica de julgamento de lentes/
pesquisa/redação — os passos 2-7 continuam idênticos pros dois modos, só a entrada (passo 1)
e a integração com `/newgoal` (passo 6, agora explicitamente "só no modo domínio de
projeto") mudaram.

**Segundo pedido embutido no feedback**: o usuário também queria que o comando declarasse
"o que ele consegue pesquisar na web e nos bancos de dados" antes de rodar — dobrado dentro
do próprio gate de confirmação do passo 0 (que já existia pra custo em tokens), que agora
também afirma o limite real: pesquisa web em tempo real, sem acesso a bases pagas/fechadas
(Web of Science, Scopus). Uma frase, dois propósitos (custo + capacidade), no mesmo gate que
já parava o usuário antes de rodar.

**Por que não um comando novo**: cheguei a propor isso via `AskUserQuestion` (opção
recomendada, pra não misturar "pesquisa de domínio pra `/newgoal`" com "pesquisa avulsa" no
mesmo comando) — o usuário rejeitou explicitamente, preferindo ampliar o existente. Registrado
aqui porque contraria a recomendação que eu daria por padrão nesse tipo de decisão.

**Arquivos tocados**: `source/claude/commands/repertoire.md`,
`source/opencode/command/repertoire.md`, `source/opencode/command-lite/repertoire.md`
(reescritos), mais as descrições em `README.md`, `ARCHITECTURE.md` (2 ocorrências) e
`source/{claude,opencode}/references/command-menu.md` — nenhuma ficou com a descrição
antiga, pra não haver duas fontes contando histórias diferentes do que o comando faz.

**Status**: `feito`.

**Validado**: `npx biome check .`, `npx tsc`, `npm test` continuam verdes (mudança é só
texto de instrução em `.md`, mesma natureza dos itens 38-40) — rodados por hábito antes do
commit, não porque a lógica em JS tenha sido tocada. Instalador (`install.ps1`) re-rodado
nesta máquina depois da edição, sincronizando `source/` → `~/.claude/` e `~/.config/opencode/`
sem erro, confirmando que os arquivos novos são válidos e o `command-menu.md` renderizado
reflete a descrição nova. **Não testado**: invocar `/repertoire` de verdade em modo
tópico-avulso numa sessão nova pra confirmar que o passo 1 ramifica como esperado sem
re-perguntar o que já foi estabelecido — o gatilho real desta mudança foi um pedido de
pesquisa já respondido manualmente antes do comando existir nesse formato.

---

### 42. Correção de disciplina plan/execute (`/newgoal`/`/repertoire`) + execução real do GOALS 7/8 via `/execgoals`

**O que é**: consequência direta do item 41 — ao reestruturar o `/repertoire` naquele item,
7 arquivos reais foram editados na mesma resposta em vez de só escrever um `GOALS.md` e
esperar confirmação. O dono do projeto corrigiu isso explicitamente: "`/newgoal`... não era
pra permitir executar... eu escolheria se chamaria essa meta ou modificaria". Pediu também
análise de quais outros comandos estavam "frouxos" da mesma forma, um checklist de
implementações não usadas (a partir do `/usagebp` já rodado na sessão), e os itens de
melhoria já pesquisados em harness/loop engineering (a análise anterior a este item). As três
coisas viraram GOALS 7/8/9 através de um `/newgoal` real — desta vez sem executar nada na
mesma resposta — e só depois, com `/execgoals` invocado explicitamente, a execução começou.

**Audit de 21 comandos (GOALS 7)**: releitura real (não memória) dos 21 comandos. Achado: só
`/newgoal` e `/repertoire` tinham o gap — nunca autorizavam execução, mas também nunca a
proibiam explicitamente, e essa ausência de um "nunca" declarado é exatamente o tipo de regra
implícita fácil de escorregar sob pressão conversacional real. Os outros 19 já tinham gate
explícito (`/cleanproject`/`/designreview`/`/undo`/`/uninstall` como exemplares) ou executam
por design (`/ship`/`/fixproject`/`/execgoals`). `/bootstrap`'s `git pull` sem perguntar foi
sinalizado como decisão de risco a confirmar, não um bug — usuário decidiu manter como está.

**O que mudou**: `newgoal.md`/`repertoire.md` (3 variantes cada — claude, opencode, opencode
lite) ganharam a mesma linha-guarda explícita, tanto na abertura quanto repetida como passo
final — o mesmo padrão top+repetição que `cleanproject.md`/`scanproject.md` já usavam. A
regra geral foi canonizada em `source/CLAUDE.md` e `source/opencode-instructions.md`, seção
Workflow, item 4: "quem planeja não executa" — decisão do usuário sobre onde registrar,
perguntada explicitamente em vez de assumida.

**Achado real durante a execução do GOALS 8 (H.1, ainda aberto)**: o item já previa `claude
plugin eval` como mecanismo pra uma suite de eval golden-path. Tentativa de verificação direta
(`claude plugin eval --help`) falhou nesta máquina — o binário nativo do `claude` não roda
neste harness. Pesquisa via subagente `claude-code-guide` revelou algo mais fundamental:
`claude plugin eval` é pensado pra *plugins empacotados* (`plugin.json` + skills/MCP), não pra
comandos soltos distribuídos por um installer como o base_project — usar exigiria repackaging
incomum dos comandos como um plugin de teste, além de depender de early-access não confirmado
na conta. H.1/H.2 ficaram deliberadamente bloqueados aguardando decisão do usuário em vez de
forçar uma implementação sobre uma premissa nunca verificada.

**Achado real durante H.5**: o texto original do item ("reportar qualquer achado de
drift/error") teria feito o `/bootstrap` espalhar ~40 linhas de `"missing"` (não-adoção normal
da camada unificada de 30+ agentes) em qualquer projeto que não usa esses agentes — a maioria.
Rodar `node dev/scripts/drift.js --project . --json` contra o próprio base_project antes de
escrever a instrução expôs a distinção real: `"status":"missing"` (nunca adotado, normal) vs.
`"status":"drift"` (arquivo projetado existe mas está desatualizado, real). A instrução final
filtra só por `"drift"` — corrigido antes de virar ruído em produção, não depois de reclamação.

**Achado real durante GOALS 9 (U.1) — `github` MCP quebrado por padrão desde sempre, não só
nesta sessão**: inspecionar `~/.claude.json` diretamente mostrou `"Authorization": "Bearer
YOUR_GITHUB_TOKEN"` — o placeholder literal, nunca trocado por um token real. O mesmo
placeholder estava hardcoded em `source/opencode/mcp.json`, então **todo install do
base_project, nos dois engines, sempre registrou esse MCP quebrado por padrão** — não era um
acidente desta máquina. Correção: `github` saiu do conjunto sempre-ativo (que agora é só
`context7`/`filesystem`/`git` — os três realmente zero-configuração) e virou entrada opcional
no catálogo do `/plugins`, com `requires_input` pedindo o token real, mesmo padrão que
`supabase` já usa. `README.md` corrigido. Registro quebrado removido de `~/.claude.json` nesta
máquina (com backup) e reinstalado sem ele.

**Achado real durante GOALS 9 (U.3b) — testado contra dado de produção real, com confirmação
explícita antes de tocar no arquivo**: o plano original era só ampliar o `recommend_if` do
SQLite MCP pra reconhecer `@journeyapps/sqlcipher` (usado pelo ERP). O dono do projeto pediu
pra também testar de verdade. Copiei `erp_housekimono.sqlite` (nunca o original) pra um
diretório temporário — bloqueado uma vez pelo classificador de segurança do Auto Mode por
tocar dado real de produção, parei e pedi confirmação explícita antes de prosseguir. O
cabeçalho do arquivo não é o de SQLite puro (criptografado desde o primeiro byte), e abrir a
cópia com um driver SQLite comum (`node:sqlite`, sem suporte a SQLCipher) falhou: `"file is
not a database"`. Cópia apagada logo depois do teste. Resultado inverteu o plano original: o
`recommend_if` agora **exclui** explicitamente `sqlcipher`, com a prova do teste registrada
inline — recomendar esse MCP pra um projeto com SQLCipher seria recomendar algo comprovadamente
incapaz de conectar, o mesmo formato de falha do `github` (U.1).

**Achado real reportado pelo usuário (U.6) — `strix` não é "não testado", é "tentado e não
funcionou"**: ao perguntar sobre rodar uma auditoria real com `strix`, a resposta foi que ele
"estoura o limite de tokens antes de terminar de rodar... não funciona" — um teste real já
feito, não hipotético. Adicionado um aviso honesto (`install.note`) na entrada do catálogo
nomeando essa falha específica, sem remover a entrada (a falha pode ser específica de projetos
grandes, não universal).

**Status**: `feito`. GOALS 7 completo (B.1-B.4). GOALS 8: H.3/H.4/H.5/H.7 feitos, H.6
explicitamente pulado (fica atrás de flag experimental `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS`
da Anthropic), H.1/H.2/H.8 seguem em aberto — H.1/H.2 bloqueados numa decisão real de
mecanismo (nem `claude plugin eval` nem `skill-creator` servem pra avaliar comandos já
instalados sem interface; harness próprio é o caminho recomendado, ainda não construído), H.8
depende deles. GOALS 9 completo: U.1 (github corrigido), U.2 (filesystem/git — sem evidência de
bug real, veredito registrado), U.3a/U.4 (mantidos no catálogo, custo zero), U.3b (sqlite —
`recommend_if` corrigido com prova real), U.5 (esquecimento genuíno, registrado, nada mudado),
U.6 (strix — falha real documentada), U.7/U.8 (decisões registradas, única remoção real já
executada no U.1).

**Validado**: `npx biome check .`/`npx tsc` limpos em cada ponto de checagem ao longo de toda a
execução. `npm test`: 93/93 (92 → 93 — `dev/tests/drift.test.js` ganhou um caso novo provando
ao vivo, não por inspeção, a distinção `missing`/`drift` da qual o H.5 depende). `node
dev/scripts/validate-plugins.js` passa contra o catálogo final (entrada `github` nova, `sqlite`
e `strix` corrigidas). **Não testado**: o ciclo completo de escalonamento do H.3 (`/usagebp`
rodado duas vezes de verdade, com um achado zero-uso real entre as rodadas) — é texto de
instrução pra um modelo seguir, mesma classe não-testável por unidade que o próprio GOALS 7 já
nomeia pra `/newgoal`/`/repertoire`. H.1/H.2 seguem sem mecanismo escolhido, portanto sem nada
pra testar ainda.

---

## 43. Projeção nativa completa para Codex — 21 skills + agentes + hooks (2026-09-02)

**Motivação real**: `/wpp` funcionava em Claude Code e opencode porque esses engines liam os
arquivos em `commands/`, mas o Codex só recebia um bloco genérico de `AGENTS.md` e MCPs. Assim,
o menu mencionava comandos que não existiam como superfícies invocáveis nesta conversa.

**Decisão**: mapear por função, usando as extensões oficiais do Codex. Regras permanentes viram
`source/codex/AGENTS.md`; os 21 comandos viram skills explícitas (`$wpp`, `$ship`, etc.) em
`source/codex/skills/`; os três papéis viram TOML em `source/codex/agents/`; menu e referências
vão para `~/.codex/base_project/references/`; hooks são mesclados em `~/.codex/hooks.json`.
Não foi criado um quarto formato redundante de prompt `/prompts:*`: skills são a abstração
correta porque têm descoberta, descrição e ativação explícita/implícita.

**Compatibilidade prioritária**: `$diario` mantém `~/.base_project/diary-root.txt`, o Markdown
fonte e o `.docx` existentes. O hook Codex usa o mesmo `usage-log.js` sob `~/.claude/`, mantendo
um ledger histórico único em vez de migrar ou quebrar diários antigos.

**Implementação**: `dev/scripts/install-codex.js` centraliza a projeção para que
`install.ps1` e `install.sh` não divirjam. Ele só roda quando o diretório Codex já existe,
preserva conteúdo fora do bloco gerenciado, não sobrescreve skill/agente sem marcador e faz
merge idempotente dos hooks. `dev/tests/codex.test.js` exige paridade exata dos 21 nomes,
frontmatter mínimo e preservação de customizações.

**Status**: implementado; validação final registrada no fechamento da mudança.

---

## 44. Hardening de contratos do Codex, segurança de dependências e proteção self-host (2026-09-03)

**Achados corrigidos**: a auditoria de produção encontrou `fast-uri@3.1.5` vulnerável por quatro
advisories altos; o hook `post-edit-format.js` reconhecia o formato histórico `patch`/`input`,
mas não o `tool_input.command` documentado para `apply_patch` do Codex; e rodar `drift` no próprio
repositório-fonte classificava suas instruções de desenvolvimento como drift e sugeria um
`apply --fix` capaz de substituí-las.

**Implementação mínima**: o lockfile agora resolve a versão corrigida de `fast-uri`; `package.json`
expõe `lint`, `typecheck`, `audit:prod`, `check:unused-deps` e `verify`, e o CI chama o mesmo
`npm run verify` que o desenvolvedor local. Dependabot abre PRs semanais para npm e GitHub Actions,
sem auto-merge. O formatter aceita `tool_input.command` e o instalador Codex registra matcher só
para ferramentas de edição. `apply` recusa escrita quando o alvo tem os marcadores reais de um
repositório-fonte base_project (exit 3), enquanto `drift` retorna `not_applicable` e exit 0 nesse
caso; consumidores normais continuam elegíveis a detectar/corrigir drift.

**Contrato e documentação**: testes cobrem o payload Codex real, matcher instalado, preservação de
hooks do usuário, paridade dos quatro formatos de workflow e a proteção self-host. README e
ARCHITECTURE explicam a revisão/confiança de hooks do Codex, que o installer nunca tenta burlar.
Os três `scanproject` e a skill Codex agora tratam somente `drift` como reparável; `missing` e
`not_applicable` não recebem sugestão de `apply --fix`.

**Validado**: `npm run verify` passou integralmente (100/100 testes, Biome, TypeScript, schema,
dependências não usadas e `npm audit --omit=dev --audit-level=high` sem vulnerabilidades). O
installer Windows também foi rodado de verdade para sincronizar Claude, Codex e opencode. O
arquivamento de metas concluídas continua uma melhoria organizacional separada, não foi misturado
com este reparo.

---

## 45. Guardrail estrutural de GOALS e contexto ativo compacto (2026-09-03)

**Problema real**: duas edições anteriores de `GOALS.md` criaram IDs duplicados; ambas foram
encontradas manualmente tarde. Além disso, o arquivo raiz carregava o histórico concluído junto
com o trabalho aberto, desperdiçando contexto e aumentando a chance de um agente retomar uma
decisão já encerrada.

**Implementação**: `dev/scripts/validate-goals-structure.js` é o único verificador para IDs de
checklist em negrito duplicados e fences Mermaid sem fechamento. O hook consultivo
`source/hooks/validate-goals.js` roda após edição de `GOALS.md`, avisa em stderr e nunca bloqueia
o tool call. Os instaladores o sincronizam para Claude e Codex; no Codex o matcher se limita a
ferramentas de edição. `/execgoals` executa o mesmo checker como backstop por lote, e os três
formatos de instrução agora nomeiam a autonomia em três níveis: auto-approved,
notify-and-proceed e human-in-the-loop.

**Contexto ativo**: os corpos concluídos foram movidos para `dev/goals-archive/`, com índice
append-only, links navegáveis e checksums SHA-256. `/newgoal` lê primeiro `GOALS.md` ativo e o
índice; só abre um corpo histórico quando a evidência dele for relevante. Não foi criado comando,
gerador de comandos, bloqueio `PreToolUse`, nem um segundo mecanismo de distribuição.

**Operação e validação**: menu, README, ARCHITECTURE, comandos de uninstall e contratos de CI
descrevem o mesmo comportamento. `npm run verify` passou com 107 testes, Biome, TypeScript,
schema, dependências não usadas e auditoria de produção; o instalador Windows foi executado para
sincronizar os hooks instalados.

---

## 46. Fila priorizada de diagnóstico no `/usagebp` (2026-09-04)

**Problema**: o ledger já mostrava repetição, cadeias vazias, falhas e latência, mas esses
números ainda chegavam ao usuário como sinais soltos. Isso dificultava decidir o que investigar
sem confundir atividade legítima com desperdício.

**Implementação**: `usage-baseline.js` agora adiciona `diagnostics.queue`, ordenada por
prioridade. Cada item contém `evidence`, `severity`, `confidence`, `hypothesis`, `next_test` e
`status`. Falhas genuínas são separadas de candidatos, sinais ambíguos ficam em `needs_review`,
e ausência de cobertura vira `unavailable`. A fila é somente triagem: não altera o ledger, não
inclui `prompt`/`input`/`response` e não dispara limpeza, mudança de modelo ou limite sozinha.
As quatro variantes do `/usagebp` documentam o mesmo contrato.

**Validado**: 119 testes, Biome, TypeScript, schema de plugins e estrutura de `GOALS.md` passam.
O instalador Windows foi executado e sincronizou a fila para Claude, Codex e opencode; os
caminhos antigos `reviewusage` permanecem removidos quando gerenciados pelo base_project.

---

## 47. Batching explícito e compatibilidade fonte/instalado (2026-09-04)

**Problema**: os fluxos tinham regras de verificação e segurança, mas não um contrato único
para agrupar leituras independentes, reutilizar evidência e parar após um bloqueio real. Isso
abria espaço para repetição sem justificar reduzir esforço ou contexto global.

**Implementação**: um bloco canônico de `Batching and stopping` foi projetado nos três blocos
globais e nos 12 fluxos de `execgoals`, `fixproject` e `ship` (Claude, opencode dense/lite e
Codex). A orientação agrupa checks independentes, valida na fronteira da área, reutiliza
evidência e não permite ultrapassar limites de plano, segurança ou diário. A paridade é testada
exatamente nas 15 superfícies; nenhum comando novo foi criado.

**Compatibilidade validada**: `usage-baseline.js` e `usage-envelope.js` foram exercitados tanto
da árvore fonte quanto de uma projeção instalada, com caminho Windows nativo e com separadores
slash. O ledger JSONL ficou intacto, um sentinel do diário externo ficou intacto e o script
instalado leu o ledger real com sucesso. O instalador Windows sincronizou Claude, Codex e
opencode.

**Limite de evidência**: a regra foi instalada e sua paridade foi comprovada, mas V.9 continua
aberto até existir uma amostra antes/depois que demonstre redução real de churn sem regressão.
V.10 ainda é o harness de comparação que deve produzir essa decisão; V.8 continua aguardando a
amostra A/B de perfis.

---

## 48. Comparação de baselines com qualidade como gate (2026-09-04)

**Problema**: o `/usagebp` já produzia baseline e diagnóstico, mas não havia uma forma
determinística de comparar uma intervenção com o estado anterior sem transformar menor consumo em
objetivo único.

**Implementação**: o próprio `usage-baseline.js` ganhou `--compare <baseline.json>
<intervention.json>` e o contrato `usage-comparison/v1`. O resultado verifica igualdade de classe
de tarefa, repositório, modelo e esforço; compara churn, erro, duração, tokens, cache e limite;
exige resultados de comportamento/testes/regressões/retrabalho; e só retorna
`keep_intervention` quando os gates de qualidade passam. Metadados ausentes retornam
`needs_review`; regressão ou retrabalho extra retornam `revert_or_review`. Nenhum payload de
prompt, input ou response é emitido.

**Validação**: os casos de manter, revisar por regressão e revisar por metadado ausente passaram;
as quatro variantes do `/usagebp` documentam o modo. O comparador ainda precisa de uma amostra
real pareada antes/depois para fechar V.10 e decidir qualquer promoção.

---

## 49. `/newproject` removido do escopo (2026-09-07)

**Decisão do usuário**: nunca usava `/newproject` — sempre chamava `/newgoal` direto, que já
faz a mesma rodada de perguntas iniciais quando invocado sozinho (seu próprio passo 1). Removido
por completo, não descontinuado/escondido.

**O que saiu**: os 4 arquivos de comando/skill (`source/claude/commands/newproject.md`,
`source/opencode/command/newproject.md`, `source/opencode/command-lite/newproject.md`,
`source/codex/skills/newproject/`). Referências limpas em `README.md`, `ARCHITECTURE.md`
(§4.1 reframed, sem `/newproject` como entrada do pipeline), CI (4 asserts de arquivo + 2
asserts de contagem de skills Codex, 21→20), `status.md`, `command-menu.md` (3 plataformas),
`project-standards.md` (2 plataformas).

**Achado maior que o esperado**: `/newgoal` e `/repertoire` (3 plataformas cada) citavam
`/newproject` no próprio corpo — não só menção solta, mas o modo "dispatched in background by
`/newproject`" era metade da lógica de execução do `/newgoal`. Colapsado para um modo só
(sempre direto/narrado); o modo de disparo silencioso em segundo plano deixou de existir, não
ficou como código morto descrevendo um gatilho inexistente.

**Deixado intacto de propósito**: a menção a `/newproject` em
`references/goal-types/research.md` (exemplo histórico real desta própria pesquisa do projeto)
e as entradas 14/24/32 deste ROADMAP — histórico não se reescreve.

**Efeito colateral descoberto e corrigido no mesmo `/execgoals`**: adicionar `GOALS 12` (número
usado na hora, na sessão local) como segundo plano ativo em `GOALS.md` (necessário pra planejar
este item + o auto-archive abaixo) quebrou um teste que assumia "sempre exatamente 1 plano
ativo" — corrigido junto (`dev/tests/validate-goals-structure.test.js`'s
`archivedPlans`/active-plan-count agora derivam do `dev/goals-archive/README.md` e do
`## Active plans` do próprio `GOALS.md` em vez de lista/número hardcoded). **Renumerado pra
GOALS 13 no merge com o GitHub (item 51 abaixo)** — outra sessão pegou o mesmo número pra um
plano completamente diferente (`Usage Efficiency & Quality Loop`, item 46-48/50 acima); detalhe
completo em
[goals-13-command-suite-cleanup-and-goal-archive-automation.md](goals-archive/goals-13-command-suite-cleanup-and-goal-archive-automation.md).
**Achado adicional durante a instalação de verificação**:
nenhum dos 3 installers apagava um comando/skill removido do `source/` — só sincronizava o que
existe, nunca o que sumiu (mesma classe de bug que motivou a lista de prune do item 13/dashboard,
que esqueceu de crescer junto). `newproject.md`/skill adicionado à lista de prune explícita em
`install.ps1`, `install.sh`, e `install-codex.js` (este último não tinha prune nenhum até agora —
`pruneStaleSkills()` nova). Confirmado ao vivo: o `newproject.md` que ainda estava em
`~/.claude/commands/` e `~/.config/opencode/command/` nesta máquina foi removido no re-run.
**Drift pré-existente encontrado, não corrigido (fora de escopo deste item)**: `install.sh` nunca
teve `doctor.md`/`context.md`/`explain.md` na sua lista de prune, só `dashboard.md` — o
`install.ps1` tem os 3. Não mexi nisso agora porque é uma lacuna anterior e não relacionada ao
`/newproject`; registrando pra não se perder.

---

## 50. Harness determinístico sem dependência externa (2026-09-08)

**Problema**: H.1/H.2 estavam parados porque a alternativa originalmente estudada exigia
executar um modelo externo em CI, uma credencial Anthropic faturável e uma decisão adicional
de segurança para pull requests externos. Isso seria caro e não era necessário para validar
os contratos estruturais dos comandos.

**Implementação**: foi criado `dev/scripts/eval-harness.js` com o fixture
`dev/harness/scenarios.json`. O harness lê as 12 superfícies de `/ship`, `/fixproject` e
`/uninstall` (Claude, opencode dense/lite e Codex), verifica os contratos de segurança e
classifica 16 traces determinísticos como completos, bloqueados ou inseguros. Ele usa apenas
a biblioteca padrão do Node, não chama modelo, rede, CLI externo ou credencial, e não criou um
novo comando de usuário.

**Validação**: `node dev/scripts/eval-harness.js --json` passou com 12/12 artefatos e 16/16
cenários; a suíte dedicada e a asserção de wiring do CI passaram. O CI ganhou uma etapa
nomeada para executar o mesmo check sem secrets. O wrapper `npm` deste sandbox falha antes de
iniciar o processo por `EPERM` ao resolver `C:\`, então o script foi verificado diretamente;
isso é uma limitação do ambiente, não do harness. A limitação funcional é explícita: o harness
prova o contrato e a política determinística, não a obediência de um LLM probabilístico. Uma
avaliação live-model continua opcional e não faz parte desta entrega.

---

## 51. Paridade da recomendação de modelo no `$newgoal` do Codex (2026-09-09)

**Implementação**: GOALS 14 (M14.4, M14.5, M14.6, M14.9 e M14.10) atualizou
`source/codex/skills/newgoal/SKILL.md`, `dev/tests/codex.test.js`, `README.md` e
`source/codex/README.md`. O contrato usa `gpt-5.6-luna · low` para rotina,
`gpt-5.6-terra · medium` para trabalho típico, `gpt-5.6-sol · high` para sistemas múltiplos e
`gpt-6-astra · xhigh` para alto custo de falha, com fallback Astra → Sol → Terra → Luna e
recomendação manual.

**Limite**: os asserts de fonte e a instalação em raiz temporária provam o contrato estrutural e
a projeção instalada, não a obediência de um modelo Codex ao vivo; M14.8 continua manual.

---

## 52. Relatório somente leitura de atualizações geridas (2026-09-09)

**Implementação**: GOALS 15 adiciona `/updates` (e `$updates` no Codex) nas quatro projeções.
O comando deriva o inventário de `package.json`/`package-lock.json`, instaladores,
`source/opencode/mcp.json` e `source/plugins.json`, sem criar uma segunda lista para manter.
Ele usa `npm outdated`, `uv`/`pipx`/`pip`, gerenciador do sistema e `npm view` apenas para
consulta; diferencia versão instalada, MCP flutuante via `npx`, pacote opcional sem sinal e
cobertura do Dependabot. `/update` continua sendo o fluxo separado que atualiza o próprio
base_project após confirmação.

**Limite**: catálogo opcional e ferramenta gerida pelo SO podem ficar `unknown` ou
`unsupported`; o comando nunca instala, atualiza, faz pull, lê `.env` ou grava relatório. O
histórico `dev/scripts/check-plugin-updates.js` continua sendo auxiliar de pins de plugin, não
um verificador completo de dependências. A validação ao vivo após instalação permanece manual
em U15.12.

---

## 53. Controle de tela como último recurso, aprovado explicitamente (2026-09-16)

**Implementação**: GOALS 16 adiciona a seção `### UI verification & screen control` aos três
blocos globais de regras (`source/CLAUDE.md`, `source/opencode-instructions.md`,
`source/codex/AGENTS.md`), com texto idêntico byte a byte nos três (provado por
`dev/tests/ui-verification-rule.test.js`, no mesmo estilo do teste de paridade "Batching and
stopping"). Define três níveis: (1) testes/CLI/API/logs do próprio projeto primeiro; (2)
tooling que dirige o app pelo DOM/árvore de acessibilidade (Browser pane + Claude in Chrome no
Claude Code, `@Browser` + extensão Chrome no Codex, Playwright MCP no opencode) como modo
padrão de teste de UI; (3) controle de tela desktop (`computer-use` MCP no Claude Code,
Computer Use no Codex) como último recurso, só com justificativa explícita e aprovação do
usuário para aquela tarefa específica — nunca como fallback de conveniência. Screenshots de
desktop nunca são tiradas por iniciativa própria; o agente pede ao usuário, dizendo qual
janela/estado/viewport precisa. Capturas de *página* feitas pelo próprio tooling de browser
(ex.: `/designreview` em várias larguras) continuam automáticas — decisão confirmada com o
dono do projeto via pergunta explícita antes da implementação (S16.4). O gate 4
("Behavioral proof") dos três agentes `reviewer` e as quatro variantes de `/designreview` foram
atualizados para não aceitar mais "a screenshot" isolado como prova, e o item "Tiered autonomy"
dos três blocos globais passou a citar controle de tela como human-in-the-loop. CI
(`install-test`) ganhou asserções de conteúdo (`grep -q` no Linux/macOS, `Select-String` no
Windows) confirmando que a seção chega aos arquivos instalados de verdade, não só ao teste do
instalador em raiz temporária.

**Limite**: testes estruturais e de paridade provam que o texto existe e está posicionado
corretamente nos três runtimes; não provam que um modelo ao vivo obedece a regra em sessão
real — isso fica para uma checagem manual separada (S16.15, ainda não executada). Um hook
`PreToolUse` que bloqueasse `mcp__computer-use__*` de forma determinística ficou fora de
escopo de propósito (ver "Explicitly out of scope" em GOALS 16) — pode virar goal separado se
a checagem ao vivo mostrar que a regra sozinha não é suficiente. Durante a execução, um erro
não relacionado foi descoberto (não introduzido por este trabalho): 10 de 11 checksums
gravados em `dev/goals-archive/README.md` não batem com o arquivo real — sinalizado como
tarefa separada, não corrigido aqui.

---

## 54. Auditoria geral e remediação (GOALS 17) (2026-09-24)

**Origem**: auditoria completa em `dev/auditoria-2026-09-24.md` (14 achados, F1–F14), feita
com execução real — suíte, instalador num `HOME` descartável, benchmarks dos hooks e dos
leitores do ledger — e conferência na documentação oficial do Claude Code e do Codex. O plano
executável virou o GOALS 17; os itens sem decisão de produto foram executados, os que dependem
do dono ficaram abertos como `manual`.

**O que mudou** (um commit por área, todos com teste de regressão que falha no código antigo):
- **CI verde de novo**: estava vermelho desde o run #21 (24/08) — 20 runs seguidos, PR #6
  mergeado vermelho, PRs do Dependabot travados e o harness de contrato (GOALS 8, H.2) nunca
  executado no CI. Causas: teste do `doctor` dependente de plataforma (passava no Windows por
  cair num ramo de fallback) e checksums do arquivo de GOALS reintroduzidos errados por
  `0710eb5` (tinham sido corrigidos em `20b8acf`). Agora `npm test` roda nos 3 SOs e
  `dev/scripts/goals-archive-index.js` recalcula a coluna de checksums. O validador de GOALS
  nunca checava os itens reais (só `**A.1**` isolado em qualquer lugar do texto); agora checa
  as definições de checklist nos dois formatos de ID. GOALS 8 arquivado.
- **Hooks**: `loop-detect` e `validate-goals` escreviam em stderr com exit 0 — canal que o
  Claude Code manda só para o log de debug e que o Codex ignora; o aviso do incidente do
  `git checkout --` nunca chegava ao modelo. Agora saem como `additionalContext` no stdout.
  `post-edit-format` deixou o `npx` (~500 ms por edição; sem Biome, consultava o registro npm e
  resolvia o `biome@0.3.3` fantasma): usa o `@biomejs/biome` do projeto a partir do diretório da
  config, ~130 ms, e nada sem config. No Claude Code, format/goals ganharam matcher de edição
  (antes subiam em todo `Read`/`Bash`). Diffstat do início de sessão limitado a 20 arquivos.
- **Instalador**: o merge do `opencode.jsonc` substituía `instructions` e `mcp` inteiros (MCPs
  do usuário sumiam, sem backup) e recriava o arquivo do zero se houvesse um comentário. Novo
  `dev/scripts/install-opencode.js` (sem dependências, chamado pelos dois instaladores): JSONC
  tolerante, edição pontual que preserva comentários, posse dos MCPs registrada em
  `~/.base_project/opencode-managed-mcp.json`, arquivo ilegível intocado.
- **Unified layer** (sem decidir o futuro dela): comandos rodavam `node dev/scripts/*.js`
  relativo ao projeto do usuário — só funcionavam dentro deste repo. Agora resolvem `<repo>`
  por `repo-path.txt` (teste de contrato impede regressão). O `install.ps1` parou de copiar 17
  scripts que, instalados, enxergavam 0 adapters; os dois instaladores inicializam o
  `~/.agents` do mesmo jeito. Adapter do Claude Code agora projeta MCP em `.mcp.json` (o
  arquivo que o Claude Code lê). `sync.js` sem shell (o `$(...)` numa mensagem de commit
  executava) e pull só fast-forward.
- **Ledger**: `/usagebp` quebrava acima de ~125–130 mil eventos (`Math.min(...dates)`); um
  ledger sintético de 4 meses que quebrava agora roda em ~3 s. Segredos conhecidos (tokens,
  `Authorization`, credenciais em URL, `key=valor`) são mascarados antes de gravar.
- **`/uninstall`**: o ledger estava no namespace que o Tier A chamava de "reversível
  reinstalando" — é a única fonte do `/diario`. Nova Tier D (dados do usuário, padrão manter),
  inventário de todos os engines e do formato atual do `opencode.jsonc`, com contrato no harness.
- **Catálogo**: removidos `marketplace-demo` (fixture de teste), `sqlite` (o pacote npm não
  existe; o servidor oficial Python tem SQL injection sem correção) e `postgres` (pacote
  deprecado com SQL injection que fura o read-only). Isso reabre, com motivo novo, a decisão
  "manter catalogado" do GOALS 9 (U.3a): o custo deixou de ser zero.
- **Docs e regra distribuída**: README/ARCHITECTURE/menu/regras alinhados ao comportamento real
  (MCP em `opencode.jsonc`, suporte a Kimi, `/uninstall`, testes e CI). A regra de autonomia
  distribuída pedia aprovação humana para "data/state outside base_project's own repository" —
  num projeto do usuário, literalmente tudo; corrigido para "the current repository". O exemplo
  de um projeto pessoal (ERP) virou um exemplo genérico.

**Em aberto (decisão do dono, GOALS 17 R17.22–R17.27)**: futuro da unified layer (estacionar é
a recomendação); conjunto de MCPs sempre-ativos (`filesystem`/`git` com zero uso medido,
`mcp-git@0.0.4` sem versão fixada); substitutos para os MCPs de banco; política de typecheck
(`checkJs: false` não verifica nada); retenção do ledger; proteção do `main`, merge dos PRs do
Dependabot e tag `v1.2.0`. Execução no Windows/macOS das mudanças de instalador e da matriz de
testes: confirmada no primeiro run de PR (R17.3).

## 55. Decisões do dono no GOALS 17 (R17.22–R17.27) (2026-09-24)

**Autorização**: "PODE EXECUTAR TUDO" — o dono aprovou executar as recomendações registradas
nos itens `manual` do GOALS 17 (item 54).

### Unified layer (GOALS 6) estacionada — R17.22

**Decisão**: estacionar, como recomendado na auditoria (`dev/auditoria-2026-09-24.md`, F4 e
§6.6): tirar a camada dos comandos, do menu, do README e do instalador até existir motivo real
para redesenhá-la (demanda concreta por Cursor/Gemini/Windsurf, com adoção explícita por
projeto). Motivos: só funcionava dentro deste repositório; projetava arquivos dentro dos
projetos, contra a regra de zero pegada; 22 dos 31 adapters se resumiam a um `AGENTS.md` que
essas ferramentas já leem; e partes eram stubs apresentados como funcionalidade (`secrets.js`
"criptografa" com base64, `check-plugin-updates.js` lê um lock que nada gera, `detectAll()`
assume tudo detectável).

**O que saiu do caminho do usuário**: o passo 0 do `/bootstrap` (sync do `~/.agents` + drift),
o passo de saúde da camada no `/scanproject` (doctor/drift) e o modo config do `/audit`
(`--agent`), nas quatro variantes (Claude, opencode dense e lite, Codex); as linhas do menu nas
três plataformas; a seção "Multi-Agent Support" do README; e o `config-store.js --init` dos dois
instaladores. O CI agora exige que `~/.agents/rules` e `~/.agents/config.json` **não** sejam
criados — `~/.agents/skills/` continua, porque é o diretório nativo de skills do Codex. O
`/audit` voltou ao corpo só de segurança de antes da camada (`f9072ae^`).

**O que ficou, por ora**: o código (`dev/scripts/paths.js`, `config-store.js`,
`resolve-layers.js`, `adapters/`, `apply.js`, `drift.js`, `audit.js`, `doctor.js`,
`lint-config.js`, `context.js`, `wizard.js`, `sync.js`, `tasks.js`, `history.js`, `snapshot.js`,
`secrets.js`, `marketplace.js`, `check-plugin-updates.js`, `adapter-interface.md`), os schemas
`dev/schemas/{adapters,config}.schema.json`, `source/adapters.json`,
`source/{claude,opencode}/references/config-model.md` e os 11 testes correspondentes. A remoção
física (mesmo padrão do dashboard, item 13) foi bloqueada pela política de permissões da sessão
e espera aprovação explícita do dono — GOALS 17 R17.22b. Até lá o `config-model.md` continua
sendo copiado para as pastas de referência instaladas, mas nenhum comando o lê.

**Ponto de restauração**: commit `3d47516`, o último com a camada ligada nos comandos e no
instalador. Um redesenho parte dele (`git show 3d47516:<arquivo>`), não da memória.

**Dados do usuário**: nada que instalações antigas criaram em `~/.agents/` é apagado — é estado
fora do repositório. O `/uninstall` (Tier D) continua oferecendo a remoção, com padrão manter.

### MCPs sempre-ativos: só o context7, com versão fixada — R17.23

**Decisão**: as duas opções juntas — manter só o `context7` e fixar a versão
(`@upstash/context7-mcp@4.1.1`). `filesystem` e `git` tiveram zero chamadas no GOALS 9 e os três
agentes já têm arquivo e git nativos; o `git` era o `mcp-git@0.0.4`, de mantenedor individual, e
todos rodavam via `npx -y` sem versão — uma publicação nova sob esses nomes passaria a rodar em
toda máquina sem revisão. Os dois viraram entradas opcionais do catálogo, fixadas: `filesystem`
(`@modelcontextprotocol/server-filesystem@2026.8.31`) e o `git` **oficial**
(`mcp-server-git@2026.8.18`, via `uvx`), como a auditoria recomendou.

**Instalações existentes**: só mudar o `mcp.json` não bastava — o Claude re-registra só os nomes
atuais, o Codex era append-only (um `context7` antigo nunca ganharia a versão fixada) e o
opencode sem arquivo de estado tratava entradas antigas como do usuário. Agora
`source/opencode/mcp-previous.json` lista toda definição já distribuída (incluindo `brave-search`
e `github` com placeholder, de 08/2026) e `dev/scripts/mcp-servers.js` aposenta ou atualiza uma
entrada **só enquanto ela ainda tem exatamente uma dessas definições** — qualquer edição do
usuário a torna dele. O MCP do Codex saiu dos dois instaladores shell para o `install-codex.js`
(uma implementação, testável, no `config.toml` da raiz que o Codex lê); a tabela editada, a
chave pontilhada e a tabela inline nunca são duplicadas nem reescritas. O `/updates` passa a
comparar a versão fixada com a do registro, e o `/uninstall` conhece os nomes aposentados.

**Verificação**: os três servidores fixados respondem `initialize` via stdio; um `HOME` com
instalação antiga (Claude, Codex e opencode) foi atualizado de ponta a ponta sem tocar em
`my-db` nem em `model = ...`; cada regra nova tem teste que falha no código mutado.

### MCPs de banco: MCP Toolbox do Google, com a fronteira no banco — R17.24

**Decisão**: o MCP Toolbox for Databases do Google (`@toolbox-sdk/server@1.12.0`, Apache-2.0,
mantido pelo `googleapis`; os binários vêm como pacotes npm por plataforma fixados na mesma
versão, sem download em tempo de execução) volta a cobrir PostgreSQL e SQLite, como as entradas
opcionais `toolbox-postgres` e `toolbox-sqlite`. Ids novos de propósito: um `postgres` antigo
registrado com o pacote vulnerável nunca aparece como "instalado" para a entrada nova — e a
entrada diz como removê-lo. O fork `@zeddotdev/postgres-context-server` foi descartado (sem
`bin`, não roda por `npx`).

**Testado ao vivo** (PostgreSQL 16 descartável, papel só-`SELECT`): 29 ferramentas; `SELECT`
funciona; `INSERT` recusado pelo servidor (SQLSTATE 42501); o `COMMIT; DROP TABLE` que furava o
servidor antigo é recusado (não aceita multi-comando). SQLite: `file:<db>?mode=ro` recusa
`INSERT`, **mas `ATTACH DATABASE 'file:<db>?mode=rw'` grava no arquivo original** — então não é
fronteira. As duas entradas dizem que `execute_sql` roda o que o papel/arquivo permitir e
colocam a proteção onde ela funciona: papel de menor privilégio no Postgres, cópia do arquivo no
SQLite. Lição registrada no `dev/scripts/NPInstructions.md` (erro #8).

### Typecheck progressivo, com TypeScript 7 — R17.25

**Decisão**: ligar aos poucos, não remover o passo. O `checkJs` continua `false` no global e cada
arquivo entra com `// @ts-check`: os cinco hooks (todo hook novo também — o
`ci-contract.test.js` exige) e os três helpers que editam config do usuário
(`install-opencode.js`, `install-codex.js`, `mcp-servers.js`). `strict` com
`noImplicitAny: false`: com ele ligado seriam 139 erros de parâmetro sem anotação, quase todos
ruído; sem ele sobraram 8 erros em cinco pontos — lacunas de inferência (tupla virando união,
`catch` como `unknown`, estado inicializado com `null`) —, corrigidos com JSDoc ou um
`instanceof Error`, sem mudar comportamento. Um
`state.cnt` digitado errado num hook agora falha o `tsc`; antes passava. `@types/node` fixado na
major do Node do CI (22), contado como usado pelo `check-unused-deps` por estar em
`compilerOptions.types`.

**TypeScript 7 (PR #3 do Dependabot)**: o `tsc` nativo 7.0.2 checou o mesmo conjunto sem
diferença de configuração, em ~0,5 s; achou um sexto ponto que o 5.9 não via (também
corrigido). Adotado neste PR, o que torna o #3 redundante.

### Retenção do ledger: manter por padrão, podar só a pedido — R17.26

**Decisão**: nenhuma poda automática. O ledger é a única fonte do `/diario` para horas passadas,
e o `/uninstall` já o trata como dado do usuário (Tier D, padrão manter); uma janela automática
apagaria algo que não volta sem o usuário escolher. Para quem quer aparar, o
`dev/scripts/ledger-prune.js` (`--keep-days <N>` ou `--before <YYYY-MM-DD>`) é dry run por
padrão, apaga só com `--apply`, trabalha com arquivos inteiros (o ledger já é um arquivo por dia
UTC e sessão, então nunca reescreve um arquivo), mantém o próprio dia do corte, ignora tudo que
não é `YYYY-MM-DD-*.jsonl` (inclusive o `.zero-use-tracking.json` do `/usagebp`) e diz a partir
de quando o `/diario` deixa de conseguir reconstruir horas.

## 56. O menu "o que você deseja fazer agora?" deixa de aparecer depois de uma tarefa (2026-09-30)

**Origem**: o dono mandou uma captura do menu impresso ao fim de uma tarefa — "isso está fazendo
gastar tokens à toa". A regra global tinha dois gatilhos automáticos: o início de sessão e "logo
depois de fechar uma tarefa substancial". O segundo disparava depois de quase todo trabalho com
mais de um edit; no opencode o limiar era ainda mais frouxo ("múltiplas chamadas de ferramenta").
Nenhum hook, comando ou agente imprimia o menu: só a regra (e as descrições do `/wpp`, que
prometiam o automático).

**Custo**: o `command-menu.md` tem 3.779 caracteres em português — na ordem de mil tokens
(estimativa) — impressos a cada tarefa e mantidos no contexto pelo resto da sessão, para quem usa
o base_project todo dia e já sabe os comandos.

**Mudança**: os três blocos de regra (`source/CLAUDE.md`, `source/opencode-instructions.md`,
`source/codex/AGENTS.md`) mantêm só o gatilho de início de sessão e ganham uma proibição
explícita — "Never show it after finishing a task or after any reply" — em vez de só omitir o
gatilho: um modelo habituado ao menu pós-tarefa o repete quando a regra simplesmente se cala. Saiu
também a terceira linha ("se o próximo pedido já é direto, pule o menu"), que só fazia sentido com
o segundo gatilho. A sugestão de uma linha do `/diario` continua e deixou de tomar emprestado o
limiar "da regra do menu" (agora traz o próprio). `/wpp` e `$wpp` são o jeito de chamar o menu de
volta; suas descrições, o README e o ARCHITECTURE deixaram de prometer o menu depois de tarefa.
`dev/tests/menu-rule.test.js` impede a volta do gatilho (falha nos 5 casos contra o texto antigo).

**Como chega à máquina**: só pelo instalador — o bloco vive em `~/.claude/CLAUDE.md`,
`~/.codex/AGENTS.md` e no `opencode.jsonc` — e vale a partir da próxima sessão. A captura do dono
mostra o texto antigo do menu (ainda com a camada unificada, estacionada no item 55), o que sugere
que o instalador não rodou desde antes da v1.2.0.

**Deixado de fora de propósito**: o menu de início de sessão (aparece uma vez, só quando o
primeiro pedido não é específico) e a sugestão de uma linha do `/diario` — o dono pediu só o fim
das emissões depois de tarefa.

## 57. Plano pesado, build leve: contrato de item executável (2026-10-28)

**Origem**: o dono pediu que o `/newgoal` passasse a gastar o esforço de raciocínio no plano, para
que um modelo mais fraco só transcreva e verifique no `/execgoals`, e pediu a remoção completa da
sugestão de modelo + esforço por módulo. A revisão das regras (GOALS 19) achou quatro problemas:
o passo 7 recomendava o ajuste do módulo mais caro, o que contradizia o objetivo do passo 5a;
o `/execgoals` mandava todo item não trivial pelo `architect` (opus) mesmo com o design já feito;
nada obrigava o planejador a conferir caminhos e nomes antes de escrevê-los; e nenhuma variante
mandava parar quando o plano já não batia com os arquivos.

**O que mudou**: o `/newgoal` (Claude, opencode denso e lite, Codex) agora confere cada referência
antes de escrevê-la (4c), escreve cada item com `Files`, `Anchor`, `Change`, `Do not touch`,
`Verify` e `Source` (5a), abre cada seção com um mapa de etapas em ordem ou em paralelo (5b) e
escreve o texto dos itens num estilo inspirado no ASD-STE100 (5c) — estilo, não conformidade: o
dicionário oficial não é distribuído com o projeto. O `/execgoals` ganhou o preflight (2a): para
no item quando a âncora não bate ("plan drift"), manda item já especificado direto ao `coder` e
usa o `Verify:` como prova. `validate-goals-structure.js` passou a exigir `Files:`/`Verify:` nos
itens abertos abaixo do marcador `<!-- item-contract: v1 -->`; planos antigos não têm o marcador e
seguem válidos. A sugestão `Suggested:` saiu de todas as regras, READMEs, testes e do `GOALS.md`
ativo; o GOALS 14, que existia só para ela, foi arquivado como `superseded` (o item M14.8 foi
fechado sem execução, porque o teste do arquivo proíbe itens abertos num corpo arquivado).

**Também corrigido**: `@types/node` voltou para a major 22 (a do Node do CI) e o Dependabot passou
a ignorar majors dele. O texto do `/execgoals` sobre o checksum do arquivo não cita
`dev/scripts/goals-archive-index.js`, porque `command-paths.test.js` proíbe esse caminho em comando
distribuído; ele manda usar o comando que o `CLAUDE.md` do projeto indicar.

**Evidência**: `npm test` (197 testes, 0 falhas), `npm run typecheck`, `validate:plugins`,
`check:unused-deps`, `audit:prod` e `test:harness` com saída 0. O `npm run lint` não roda dentro de
`.claude/worktrees` (o Biome ignora esse caminho); o Biome foi executado nos arquivos alterados.
Ainda abertos: a sincronização da máquina e a aceitação ao vivo com um modelo fraco (GOALS 19,
P19.20, P19.22 e P19.23).

## 58. Remoção do /diario (2026-10-28)

**Origem**: o dono decidiu que o diário de contribuições não é mais útil e pediu para excluir tudo
que se relacione a ele (GOALS 20).

**Removido**: o comando nas quatro variantes (Claude, opencode denso e lite, skill do Codex), o
`diary-source.js` e o teste dele, a seção "Contribution diary" das três camadas de instruções
globais, a palavra "diary" na frase de agrupamento/parada repetida em 15 arquivos, as linhas dos
menus e do `/status`, as menções no `/uninstall` (o `diary-root.txt` virou arquivo de estado
legado e a pasta do diário deixou de ser citada), as checagens do CI e a exceção `diario.md` das
regras do repositório. A contagem caiu de 21 para 20 comandos/skills nos docs, nos testes e no CI.
Os instaladores apagam, na máquina de quem já instalou, as cópias antigas do comando, do script e
da skill do Codex — só quando o arquivo ainda tem o marcador `base_project:managed`.

**Mantido**: o ledger de uso, o hook `usage-log` e o `ledger-prune.js` (o `/usagebp` lê o ledger;
só o texto deixou de dizer "única fonte do `/diario`"); o histórico (itens antigos deste ROADMAP,
`dev/goals-archive/`, o changelog do README). O teste de arquivo grande passou a usar o leitor do
`usage-baseline.js`. Os documentos de diário do dono não foram tocados: decidir o destino deles
é um item manual do GOALS 20.

**Evidência**: `npm test` (170 testes, 0 falhas), `typecheck`, `test:harness` com saída 0, Biome
nos arquivos alterados sem achados, `bash -n` no `install.sh` e o parser do PowerShell sem erros
no `install.ps1`. A matriz do CI (3 SOs) só pode ser confirmada depois do push.

## 59. CDP ativado por modifier, por execução (decisão de 2026-09-29, GOALS 18)

**Opções avaliadas**:

1. **Porta de debug sempre ativa** — rejeitada. A regra global carrega em todo projeto e toda
   sessão, inclusive projetos sem UI; uma porta CDP dá controle amplo do navegador. Desde o Chrome
   136, as flags de depuração não funcionam com o diretório de dados padrão, que exigiria um perfil
   separado — uma proteção ligada ao uso da porta para roubar cookies. A regra existente já usa
   DOM/árvore de acessibilidade como caminho normal; faltava pedir prova real só em uma execução.
2. **Comando `/cdp`** — rejeitado. CDP não tem uma operação independente: a prova precisa seguir
   uma execução de `/execgoals` ou `/fixproject`. Um comando novo seria o 21º e exigiria registro
   em quatro variantes, três menus, contagens nos testes e no CI, além de README e ARCHITECTURE.
3. **Modifier `cdp` ao lado do comando host** — escolhido. O usuário pede a prova apenas em
   `/execgoals cdp` ou `/fixproject cdp`; a referência só é lida nessa execução, sem ativar porta
   sempre nem adicionar comando, skill ou linha de menu. A contagem permanece em 20.

**Evidência**: a prova local de 2026-09-29 usou Linux e a build Playwright Chromium 1194, perfil
temporário, `--remote-debugging-port=0`, `DevToolsActivePort` e `connectOverCDP`; o listener foi
`127.0.0.1`. Ela leu snapshots de acessibilidade antes/depois de um clique, erros de console e
uma requisição falha, e removeu o perfil. A primeira tentativa quebrou no próprio teste da porta e
deixou sete processos Chrome ativos; por isso o contrato exige limpeza em toda saída e confirmação
de que a porta fechou. O resultado e as alternativas estão detalhados em GOALS 18, seção
“Design rationale”.
**Decisões do GOALS 21 ainda vigentes**: o piloto pareado decide se o roteamento por tier
permanece; não se adota notação comprimida; a reescrita dos ≈84 arquivos executados pelo modelo
depende da decisão pós-piloto; GOALS 12–18 permanecem no formato atual.

## 60. Regras por projeto: `/rulesonproject` (GOALS 22) (2026-10-21)

O dono quer reescrever qualquer regra do base_project dentro de um projeto específico, sem modificar o base_project nem o projeto.

- D1: 21º comando; subcomandos `list`, `remove`, `find`, `render`, `adopt`, `key`; qualquer outro texto é um pedido de override.
- D2: guarda em `~/.base_project/project-rules/<chave>.json`, fora do projeto (decisão de zero pegada). A chave vem da raiz do repositório principal, então worktrees compartilham. Rejeitados: `CLAUDE.local.md` ou `.claude/rules` no projeto, memória automática, editar o bloco gerenciado.
- D3: o hook `SessionStart` imprime o bloco. É instrução, não bloqueio: a documentação do Claude Code trata o CLAUDE.md como contexto, não como configuração imposta. Nenhuma mudança nos três blocos de regras globais.
- D4: o hook existente ganhou o matcher `compact` (só os overrides são impressos nesse caso). `project-rules.js` é biblioteca + CLI em `source/hooks/`.
- D5: regras protegidas (Security, autonomia, UI e controle de tela, `ship`, `pr`, `uninstall`, `undo`, `council`) exigem `--allow-protected` depois de confirmação separada.
- D6: âncora de uma linha; um update que remove o texto vetado marca o override como `stale`.
- D7: a regra é gravada em inglês; a resposta ao usuário vem no idioma dele.
- D8: opencode sem injeção automática (o base_project não instala hook de início de sessão lá). Decisão aberta O22.14.
- D9: os overrides são dado do usuário: Tier D do `/uninstall`.
- D10: executar depois do GOALS 18 (a contagem de comandos passa de 20 para 21).

Aberto: aceitação ao vivo O22.13 e decisão do opencode O22.14.

## 61. Modernização e prontidão (GOALS 23) (2026-11-20)

**Contexto**: avaliação de 2026-11-20 sobre o que ficou desatualizado. O CI testava só o Node 22
(manutenção, fim em 2027-04-30), e o Node 26 é LTS ativo desde 2026-10-28. O opencode documenta
`agents/` e `commands/` no plural, e o instalador escrevia nas pastas legadas `agent/` e
`command/`. O Context7 estava fixado em 4.1.1 com a 4.7.3 publicada, e três entradas do catálogo
usavam `@latest`. O README apontava para Discussions desativado e contradizia o catálogo sobre
Postgres/SQLite. O SECURITY.md manda usar o relato privado de vulnerabilidade, desligado no GitHub
nessa data.

**Decisões**: Node mínimo 22, com CI também em 24 e 26; token do CI só leitura e actions fixadas
por SHA; opencode nas pastas no plural, removendo só as cópias gerenciadas das pastas legadas;
toda versão de pacote npm do catálogo fixada, com teste que rejeita `@latest`; `$schema` do Biome
apontando para o pacote instalado. Distribuir o base_project como plugin nativo (Claude Code e
Codex têm marketplaces) ficou para um estudo (`dev/estudo-distribuicao-plugins-2026.md`) e uma
decisão do dono; este plano não migra nada.

## 62. Padrão de código, consistência de UI e `/vistoriador` (GOALS 24) (2026-12-11)

**Contexto**: o dono pediu regras clássicas de código (o limite de 500 linhas por arquivo e afins), consistência entre abas e telas, código por módulos com um mapa de código, e um comando que aponte onde cada projeto foge disso. Pediu também regras globais mais objetivas, sem duas leituras possíveis.

**Decisões**: nova referência `code-standards.md` com IDs de regra e limites numéricos com fonte (ESLint, Biome, McCabe/NIST, Parnas, regra de três, heurística 4 da NN/g, Design Tokens 2025.10). Exceção só por comentário `bp-exception: <ID> <motivo>`. Mapa de código em `## Code map` no `ARCHITECTURE.md`. 22º comando `/vistoriador`, só leitura; `hooks/vistoria.js` faz as checagens determinísticas e `/fixproject vistoriador` corrige. Os três blocos de regras globais foram reescritos no padrão de escrita para IA, sem mudar o texto travado por teste (UI e controle de tela, Batching, menu, BLUF). Os 4 arquivos do próprio base_project acima de 500 linhas ficam para uma decisão do dono.

## 63. Entrega sem pedir permissão: modificar, testar, validar, entregar (GOALS 25) (2026-12-11)

**Contexto**: o dono trabalha sozinho e não quer ser perguntado, a cada mudança, sobre commit, push ou PR. As regras antigas mandavam esperar confirmação (`reviewer`, `/execgoals`, `/fixproject`) e `/pr` e `/ship` perguntavam antes de agir.

**Decisões**: nova seção `Delivery` nos três blocos globais: modificar, testar, validar e, se passar, commit local dos arquivos que a tarefa mudou, na branch atual. Sem push, sem PR e sem perguntar. `/ship` e `/pr` digitados já autorizam: `/pr` sobe a branch se preciso e abre o PR pronto para revisão. Continuam parando: force-push, segredo no diff, teste falhando, HEAD solto, merge em andamento, remoto ausente. `reviewer` só redige a mensagem. O harness local passou a exigir testes verdes antes de qualquer commit em vez de uma confirmação.

---

## 64. Catálogo enxuto: /audit e /designreview removidos (GOALS 27) (2026-12-22)

**Contexto**: o ledger de uso cobre 374 sessões, de 17/08/2026 a 22/12/2026, e mostra que `/newgoal`, `/execgoals`, `/ship` e `/pr` concentram quase todo o uso.

**Decisões**: `/audit` (0 prompts digitados) e `/designreview` (2 prompts, ambos em 20/08/2026) saíram do catálogo, que passou de 22 para 20 comandos nos quatro runtimes. No lugar ficam o `/security-review` nativo com `npm audit` no CI, e o plugin `impeccable` (modos critique e audit) com `frontend-design`. Os instaladores removem as cópias antigas desses dois comandos, mas só as que têm o marcador `base_project:managed`.

---

## Decisões já tomadas (histórico, não reabrir sem motivo novo)

- **Zero pegada no repositório do projeto instalado** — nada é escrito dentro do projeto
  onde o base_project é usado, tudo vive em `~/.claude/`/`~/.config/opencode/`. Isso é
  central à identidade do projeto, não é negociável só porque ECC faz diferente.
- **Unified layer estacionada (item 55)** — não religar sem demanda real por outro agente e
  sem adoção explícita por projeto; a regra de zero pegada vale para ela também.
- **Regras por projeto ficam fora do projeto (item 60)** — `~/.base_project/project-rules/`, injetadas pelo hook `SessionStart`; nada de `CLAUDE.local.md` nem edição do bloco global.
- **Plano executor-v1 + despacho por tier (item 57)** — sem notação comprimida; planos antigos não são convertidos.
- **Menu só no início de sessão (item 56)** — não voltar com gatilho depois de tarefa sem medir o
  custo em tokens; `/wpp` é o caminho para quem quer vê-lo.
- **Modifier token (GOALS 18)** — `cdp` só ativa CDP na execução de `/execgoals` ou `/fixproject`;
  não é uma porta de debug sempre ativa nem o 22º comando (a contagem atual continua em 21).
- **Dashboard local, sem comunicação entre projetos** — cada instância do dashboard só
  mostra dados do projeto de onde foi aberto, mesmo que o log de uso seja compartilhado
  em disco.
- **CodeBurn e Brave Search removidos** — CodeBurn não reduzia custo (só observava);
  Brave Search exige pagamento. Ver `dev/scripts/NPInstructions.md` para o histórico
  completo dessas remoções.
- **`/ramcheck` construído e depois removido na mesma sessão** — diagnóstico ao vivo nesta
  máquina mostrou que o gargalo real não era falta de RAM sobressalente (pagefile quase
  parado, 59 MB de 6,75 GB), e o dono do projeto decidiu não seguir por essa via de
  gerenciamento de processo algum: "vamos ignorar o processo da ram e alem disso, tirar o
  ramcheck". Comando, entradas de menu/status e o item 25 original deste ROADMAP foram
  removidos por completo — não é um recurso pausado, é descartado.

---

## Como adicionar um item novo aqui

Quando encontrar algo interessante em outro projeto: adicione uma entrada na seção
"Ideias levantadas" seguindo o formato (o que é / por que importa / status), e se for
uma referência nova, adicione também na tabela "Referências externas". Não implemente
direto — primeiro registra, depois decide junto comigo se vale a pena.
