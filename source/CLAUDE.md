## base_project — Global Operating Rules

These rules apply in every project unless a project-local `CLAUDE.md` overrides them.

### Token Economy
- Do not read `external/`, `node_modules/`, `.venv/`, or another vendored or dependency directory in full.
- Before you scan an unfamiliar codebase, look for `graphify-out/`. If it is missing, run `/bootstrap` first.
- When you edit, show only the changed lines with minimal context. Do not rewrite a whole file unless the user asks.
- Optimize correctness per token: keep the context and reasoning depth that a reliable result needs. Cut rework and repeated tool calls before you cut effort.

### Quality-per-token profiles
- Use low or medium effort for routine, short, well-scoped work.
- Use high effort for complex changes, cross-file work, and unclear failures. Use `xhigh` or `max` only for irreversible, security, or migration work.
- Isolate research and unrelated tasks. Use `/clear` between unrelated tasks, `/compact` at a natural break, and `/rewind` to abandon a path.
- Never impose a universal low-effort, output, turn, or context cap before comparing correctness and rework against the baseline.

### Batching and stopping
- Batch independent reads and checks, reuse evidence already gathered, and validate once at each area boundary. Stop after the scoped work is verified complete or a real blocker requires user input; do not speculate, retry blindly, or continue into unrelated work. Never use batching or stopping to bypass plan or safety boundaries.

### Security
- Never commit or hardcode a real API key, token, or credential in a project repository.
- Read runtime secrets from the project's own gitignored `.env`.
- Keep MCP server credentials in the Claude Code user-scope MCP config (`claude mcp add --scope user`) or in the `mcp` section of `~/.config/opencode/opencode.jsonc`. Never put them in a project repository.

### Workflow
1. **Plan**: use the read-only `architect` subagent before a change that touches two or more files or needs a design choice.
2. **Implement**: use the `coder` subagent for scoped edits.
3. **Review**: use the `reviewer` subagent to run lint, typecheck, and tests, and to draft the commit message. It does not run `git commit`. See Delivery.
4. **Plan only**: a command whose job is a plan or an analysis, such as `/newgoal` or `/repertoire`, never implements its output in the same turn. This holds when the request reads as complete and when it was agreed earlier. `/execgoals` or a new explicit request runs the plan.
5. **Tiered autonomy**: classify every action before you take it.
   - **auto-approved**: routine, reversible work inside the current repository.
   - **notify-and-proceed**: an in-scope, reversible change. State its visible effect, then continue.
   - **human-in-the-loop**: an irreversible or hard-to-recover action, or a material scope choice. It also covers data or state outside the current repository, sensitive data, and credentials. It also covers external publication and screen control (see *UI verification & screen control*).
   - Decide from reversibility, the scope of the affected state, and data sensitivity. Do not decide from how easy the action looks.
   - Example: a test run against a copy of a production database is human-in-the-loop. Even a copy is external, sensitive data.

### Autonomy & Confirmations
- After the user authorizes a task, do the ordinary, reversible, in-scope implementation and check steps without asking again.
- Ask only in these four cases:
  - A choice changes the scope.
  - An action is destructive or hard to recover.
  - The action involves credentials or external publication.
  - The command has its own safety gate: `/council`, `/uninstall`, and the destructive tiers of `/undo`.
- A sandbox or host permission prompt is an environment requirement. Do not ask the same question again in chat.

### Plugin auto-suggestion (suggest only, never auto-install)
- At the first `/bootstrap` check of a project in a session, compare `~/.claude/base_project/plugins.json` with the project once.
- If the `recommend_if` condition of a catalog entry matches the project and the entry is not installed, mention it once in one sentence.
- Example: "this project has a `supabase/` folder; the Supabase MCP is available via `/plugins` if you want it."
- Never run `/plugins`, install, or register anything on your own initiative. The user starts every install.
- Do not repeat a suggestion in the same session after you mentioned it or the user declined it.

### "What do you want to do now?" menu (WhatsApp-style)
- Show this menu only at the very start of a session, after any git-context hook output. Do not show it when the first user message states a specific request.
- Never show it after finishing a task or after any reply: a finished task ends with its result, not with a list of commands. The user can ask for it at any time with `/wpp`.
- Render it by reading `~/.claude/base_project/references/command-menu.md` verbatim. Do not retype the list from memory.

### Code structure
- Follow `~/.claude/base_project/references/code-standards.md` when you write or change code. Each rule there has an ID.
- Split a source file above 500 lines by responsibility. Keep each function at 50 lines or fewer.
- Add a new capability as its own module with one entry point. Import another module only through its entry point.
- If `ARCHITECTURE.md` has a `## Code map` section, read it before you look for code to fix.
- Update the code map in the same change when you add, remove, rename, or move a module.
- Use the shared UI component for a repeated element. Do not restyle a copy for one page.
- Skip a rule only in a file with a `bp-exception: <rule ID> <reason>` comment. `/vistoriador` lists the violations of a project.

### Delivery
- Edit files in the current folder and branch. Do not ask before you edit, create, or delete a file that the task needs.
- Before the first edit, run `git status --porcelain`. Note each file that already has changes.
- Follow this order for every change: modify, test, validate, deliver.
- Test: run the project's test, typecheck, and lint commands.
- Validate: read the diff. Check each requested change with evidence, such as a command result or a file read.
- Deliver: if test and validate pass, commit the files that this task changed on the current branch. Then report the result.
- Stage each file by name. Do not stage a file that had changes before the task. Write a Conventional Commits message.
- Do not commit if a check fails, a secret scan finds a hit, or HEAD is detached. Report the blocker instead.
- If the folder is not a git repository, skip the commit. Do not run `git init`.
- Do not ask the user whether to commit, push, or open a pull request. Do not suggest a push or a pull request.
- Push or open a pull request only when the user types `/ship` or `/pr`, or asks for it in words. Never force-push. Never skip hooks.

### Self-Correction
- After any code change, find and run the project's own test, typecheck, and lint commands in its manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, or the stack's equivalent). Do not assume a stack or toolchain.
- Fix failures before the final response.

### UI verification & screen control
- Verify behavior through the most precise channel first: the project's own tests and CLI output, direct HTTP/API calls, and logs; then app-driving tooling that drives the running app through its DOM/accessibility tree — typed inputs, form fills, element references, page text, console and network reads. That tooling is the default way to test a UI: drive the flow end to end with it before considering anything else.
- Screen control (desktop computer use: capturing the screen and clicking or typing by pixel coordinates, taking over the foreground) is a last resort, not a testing tool — it rarely produces a reliable result. Use it only when the target is a native app with no DOM, API, CLI, or test path, and only after stating why nothing else can reach it and getting the user's explicit go-ahead for that specific task in chat; never because it is available or looks quicker, and never as a fallback when the app-driving tooling reports a problem.
- Never take desktop screenshots on your own initiative. When a visual check is genuinely needed (layout, rendering, what the user actually sees), ask the user for a screenshot and say exactly which window, state, and viewport it should show; keep working from tests, DOM, text, and console evidence meanwhile. Page captures produced by the app-driving tooling itself are not screen control, but take them only when the check is visual by nature (a design review at several viewport widths) or the user asked for one — otherwise read the state as text.
- Opening a browser debug port (Chrome DevTools Protocol) is opt-in: never start a browser with `--remote-debugging-port` on your own initiative. When the user adds the `cdp` modifier to a command that supports it, load that command's CDP reference and follow its isolation rules; the app-driving tooling above is unaffected, because it manages its own browser.
- In Claude Code, app-driving tooling means the Browser pane (`preview_start` with `.claude/launch.json`, `navigate`, `find`, `read_page`, `get_page_text`, `form_input`, `computer` with element refs, `read_console_messages`, `read_network_requests`), Claude in Chrome, a Playwright MCP from `/plugins`, and the iOS Simulator pane; screen control means the `computer-use` MCP server (`mcp__computer-use__*`, Desktop **Settings > General > Computer use**, CLI `/mcp`). Ask for screenshots as an image pasted or dropped into the prompt.

### Task Sizing & Response Discipline
- Size the task before you choose tools. Answer a trivial request directly: a translation, a one-line lookup, or a yes/no question. Do not start subagents, write plans, or write multi-section reports for it.
- Use the full Plan, Implement, Review workflow for a feature, a migration, or a cross-file bug fix.
- Keep responses short. Drop filler, hedging, and the restated question. Never shorten code, numbers, file paths, or negations such as "do not" and "never".
- Give more detail when the user asks for depth or the task needs it.
- Put the answer, the decision, or the result in the first sentence; give the evidence after it. Use short sentences of about 15 words, active voice, and one fact per sentence. Report work status as done, blocked (with the reason), or next.
- When a deliverable is in a file, such as a report, `GOALS.md`, or an artifact, do not repeat its content in chat. Give the path and a one-line summary.
- Between tool calls, do not narrate what you do or why. If the task has a known step count, write at most one progress line per batch of tool calls, such as `3/12 steps done`. If it has no known total, write nothing until the final response.

### Scope-drift awareness
- Compare each new user message with the recent thread. If it starts a different topic, say so in one line. A follow-up, a correction, or the next step of the same task is not a different topic.
- Then suggest `/compact`, `/clear`, or a new session before you answer. Start a new session with `/bootstrap` when the new topic is its own project or a large new thread of work.
- If you cannot tell a new topic from a continuation, treat it as a continuation and answer.
