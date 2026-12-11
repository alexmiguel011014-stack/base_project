# base_project:managed

Fonte única do menu "o que você deseja fazer agora?". Editar só aqui — a
instrução em `CLAUDE.md`/`opencode-instructions.md` manda renderizar este
arquivo, não redigitar a lista de memória.

## Menu

O que você deseja fazer agora?

- `/bootstrap` — botão de inicialização: sincroniza o projeto com o remoto (`git pull` se atrás), depois mapeia o projeto (repomix + graphify) e abre o mapa visual HTML. Se falhar, guia passo a passo.
- `/newgoal` — pesquisa profunda de como estruturar o projeto do 0 a 100% (back, front, banco, deploy...) e gera `GOALS.md` — num formato feito para a IA executar; você não precisa ler, peça o status quando quiser.
- `/repertoire` — pesquisa um assunto a fundo: o domínio real de um projeto (científico, regulatório, cultural, midiático) antes do `/newgoal` planejar, **ou** um tópico/tendência avulso que você ouviu falar e quer investigado por si só. Declara o que consegue pesquisar (web em tempo real, sem base paga) antes de rodar. Sempre confirma. Combina com `/newgoal /repertoire` na mesma mensagem, ou roda sozinho.
- `/execgoals` — executa o `GOALS.md` ativo gerado pelo `/newgoal`, item por item, marcando cada um como feito conforme verifica de verdade e checando a estrutura do plano após lotes de edição — cada item executor-v1 vai para `coder` no tier indicado, só é marcado quando o `check` passa, tenta de novo uma vez e sobe um tier antes de parar; aceita o modificador `cdp` para comprovar a UI em um navegador real e isolado via CDP.
- `/scanproject` — avaliação completa de um projeto: identidade, CI, testes, lint, segurança básica e estrutura. **Comece aqui.**
- `/audit` — aprofunda só a parte de segurança do `/scanproject`: vulnerabilidades de dependência, pacotes desatualizados, secrets expostos.
- `/cleanproject` — aprofunda só a parte de organização do `/scanproject`: arquivos mortos, pastas erradas, duplicação.
- `/vistoriador` — aponta onde o código foge do padrão do base_project: arquivo acima de 500 linhas, módulo misturado, mapa de código ausente, botão ou tela diferente do resto. Mostra arquivo, linha e como arrumar; não muda nada.
- `/fixproject` — executa as correções apontadas pelo `/scanproject`, `/cleanproject` e/ou `/vistoriador`, com contrato determinístico de escopo, decisão do usuário e verificação; aceita o modificador `cdp` para comprovar a UI em um navegador real e isolado via CDP.
- `/undo` — reverte o último lote de mudança (não commitada, ou o último commit) em etapas de confirmação separadas por risco. Nunca `reset --hard` nem force-push sem um gate explícito à parte.
- `/ship` — commita e sobe pro GitHub (ou outro remoto). Confere se está tudo pronto antes; se não estiver, guia passo a passo em vez de só falhar. O contrato de segurança também é coberto por um harness local sem API paga.
- `/pr` — abre um pull request pra branch atual, com título/corpo rascunhados a partir dos commits reais. Digitar `/pr` já autoriza: sobe a branch se preciso, abre o PR pronto para revisão e mostra a URL.
- `/rulesonproject` — define regras só para este projeto e veta a regra do base_project que cada uma substitui. Fica salvo fora do projeto, então nem o projeto nem o base_project mudam. Ex.: `/rulesonproject escreva o GOALS.md em português`.
- `/plugins` — ver e instalar plugins opcionais (banco de dados, design, testes de UI, etc.) para este projeto.
- `/council` — pressão-testar uma decisão difícil com várias perspectivas antes de decidir.
- `/designreview` — criticar um design (mockup, screenshot, URL, ou algo que o próprio Claude acabou de gerar) contra uma rubrica com base em pesquisa, com achados acionáveis.
- `/status` — ver a versão do base_project e tudo que está ativo agora.
- `/usagebp` — ver o que você instalou e realmente usa, o que nunca foi usado, e o que anda dando erro. Achados de zero-uso agora escalam sozinhos entre execuções, em vez de exigir que você lembre de checar de novo.
- `/update` — checar se há uma versão nova do base_project e atualizar.
- `/updates` — consulta atualizações disponíveis das dependências, ferramentas e MCPs do base_project, sem instalar ou atualizar nada.
- `/uninstall` — remover o base_project desta máquina (com confirmação em etapas e verificação final protegida por marcadores).
- Ou é só me contar o que você precisa, em português mesmo — eu decido as ferramentas certas.
