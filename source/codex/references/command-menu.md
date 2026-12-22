# base_project:managed

Fonte única do menu “o que você deseja fazer agora?”. Editar só aqui — a instrução em `AGENTS.md` manda renderizar este arquivo, não redigitar a lista de memória.

## Menu

O que você deseja fazer agora?

- `$bootstrap` — sincroniza o projeto com o remoto e mapeia o código com repomix + graphify.
- `$newgoal` — pesquisa e escreve o plano executável em `GOALS.md`, num formato feito para a IA executar (você não precisa ler; peça o status quando quiser); nunca implementa o plano.
- `$repertoire` — pesquisa profundamente o domínio de um projeto ou um assunto avulso; declara limites e sempre confirma antes.
- `$execgoals` — executa o `GOALS.md` ativo item por item, só marca o que foi verificado e checa a estrutura após lotes de edição; itens executor-v1 vão para `coder` no tier indicado, executam o `check:`, tentam de novo uma vez e sobem um tier antes de parar; aceita o modificador `cdp` para comprovar a UI em um navegador real e isolado via CDP.
- `$scanproject` — audita identidade, CI, testes, lint, segurança básica e estrutura. Comece aqui.
- `$audit` — aprofunda a parte de segurança: vulnerabilidades de dependência, pacotes desatualizados, secrets expostos.
- `$cleanproject` — procura arquivos mortos, pastas erradas e duplicação sem alterar nada.
- `$vistoriador` — aponta onde o código foge do padrão do base_project: arquivo acima de 500 linhas, módulo misturado, mapa de código ausente, botão ou tela diferente do resto; mostra arquivo, linha e como arrumar, sem mudar nada.
- `$fixproject` — corrige os achados de `$scanproject`, `$cleanproject` e `$vistoriador` e verifica cada correção; os contratos de escopo e decisão são testados localmente; aceita o modificador `cdp` para comprovar a UI em um navegador real e isolado via CDP.
- `$undo` — reverte o último lote de mudanças com confirmações separadas por risco.
- `$ship` — valida, commita e envia as mudanças sem force-push nem resolução automática de conflitos; a segurança é coberta por um harness local sem API paga.
- `$pr` — prepara e abre um pull request da branch atual sem perguntar: digitar `$pr` já autoriza.
- `$rulesonproject` — define regras só para este projeto e veta a regra do base_project que cada uma substitui; fica salvo fora do projeto, então nem o projeto nem o base_project mudam.
- `$plugins` — recomenda e instala capacidades opcionais adequadas ao projeto.
- `$council` — testa uma decisão com cinco perspectivas independentes antes de sintetizar um veredito.
- `$designreview` — revisa um design, screenshot, URL ou interface produzida contra uma rubrica verificável.
- `$wpp` — mostra este mesmo menu novamente quando você quiser.
- `$status` — mostra a versão e tudo que o base_project ativou no Codex.
- `$usagebp` — mostra o que foi instalado, usado, nunca usado, lento ou está falhando.
- `$update` — verifica e aplica uma atualização do próprio base_project após confirmação.
- `$updates` — consulta atualizações disponíveis das dependências, ferramentas e MCPs do base_project, sem instalar ou atualizar nada.
- `$uninstall` — remove a integração em camadas, com confirmação proporcional ao impacto e verificação final por marcadores.
- Ou apenas descreva o que precisa em português; o Codex escolhe as ferramentas adequadas.
