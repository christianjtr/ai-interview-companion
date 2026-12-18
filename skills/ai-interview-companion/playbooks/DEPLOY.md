# Enabling the Companion

Use the CLI only when the interview permits AI assistance. It asks for the exercise kind and time budget, then prints a prompt to paste into the coding agent you already use.

## Install and run

With Node.js 22+ and npm:

```bash
npx ai-interview-companion
```

Until the first npm release, install directly from GitHub (requires Git):

```bash
npx github:christianjtr/ai-interview-companion
```

The CLI asks for kind (`feature`, `bug`, `review`, or `design`) and time budget. Non-interactive use:

```bash
npx ai-interview-companion --kind bug --timebox 45m
```

Paste the printed prompt into your agent. It includes the selected kind and budget, reminds the agent that setup did not start the timer, and asks it to get the actual task and acceptance criteria before proposing work.

## Session notes

When running inside a Git checkout, the CLI adds `.ai-interview-companion/` to `.git/info/exclude`, then checks that `SESSION.md` is ignored and untracked. If safe, it creates one file:

```text
.ai-interview-companion/
  SESSION.md
```

The file stores kind, time budget, and later decisions. Reruns reuse saved settings and never replace existing notes. Explicit `--kind` or `--timebox` flags override settings for that run only; edit the file to make the change permanent.

If Git cannot safely hide the file, the CLI still prints the prompt with the chosen settings and asks the agent to keep notes in the conversation. Outside a Git checkout, it prints the prompt without writing files. It does not edit `.gitignore`, create an `AGENTS.md`, or install playbooks into the exercise.

Sessions from older versions in `.interview-companion/` are not imported. Copy any notes you still need into the current session file.

## Optional skill

Agents that load skills can use [`skills/ai-interview-companion/`](../skills/ai-interview-companion/SKILL.md) and its sibling playbooks. This is optional; the CLI prompt stands on its own.
