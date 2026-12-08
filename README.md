# Interview Companion

> Choose a realistic scope, verify the risky part early, and leave time to explain your work.

A lightweight companion for time-boxed coding interviews where AI assistance is allowed. **Use it only where the interview permits AI.**

It installs Markdown guidance and prints a prompt for the coding agent you already use. It does not run the interview, start a timer, or make the agent follow the playbook. You lead; the agent accelerates.

For the thinking behind this approach, see [Approach](playbooks/APPROACH.md).

## Start in your exercise repository

With Node.js 20+ and npm, install the published package **after its first release**:

```bash
npx ai-interview-companion
```

Until then, install directly from GitHub (requires Git):

```bash
npx github:christianjtr/ai-interview-companion
```

That source install builds the CLI and installs build dependencies during installation. The published package includes the CI-built CLI and does not build on the candidate's machine.

Answer three questions, then optionally add context:

```text
Repository?       Existing codebase / Greenfield
Exercise?         Feature / Bug / Review / Design
Time budget?      45m  (also accepts 90 or 1h 30m)
Exercise context? Optional — notes to the agent; give it the actual task here or later
```

These are independent choices: **repository** describes what you are starting from; **exercise** describes what you are asked to do. Any combination is possible.

**Paste the activation prompt into your coding agent.** The CLI tries to copy it; if that fails, copy from the terminal. Files on disk are not the same as the agent loading them. Check that the reply names kind, budget, and `.ai-interview-companion/PLAYBOOK.md`. `EVAL.md` is a self-check the agent is asked to run; nothing enforces it.

If your agent can load skills, install [`skills/ai-interview-companion/`](skills/ai-interview-companion/SKILL.md) so `SKILL.md` and its sibling `playbooks/` stay together. That is a delivery adapter, not a stack skill, and it does not replace the CLI. Non-interactive setup: `--kind` `--codebase` `--timebox`.

For a feature exercise, a useful first response might look like:

```text
Feature · existing codebase · 45 minutes
Loaded .ai-interview-companion/PLAYBOOK.md.

Outcome: one working checkout flow using the existing API.
Main uncertainty: retrying a request could create a duplicate order.
First proof: send the same request twice and confirm one order exists.
Handoff: shall we reserve 5 minutes to demonstrate and explain it?
```

That is an example, not a generated prediction. Saved context is only a hint; the interviewer's task and acceptance criteria take precedence. You can give the actual task after setup.

## What changes during the interview?

```text
task + budget → agree on success → prove the important behavior → explain it
                                      ↑                │
                                      └── re-scope ────┘
```

| Exercise | The companion emphasizes                                                     |
| -------- | ---------------------------------------------------------------------------- |
| Feature  | A small complete outcome through the riskiest boundary.                      |
| Bug      | Reproduce, diagnose, fix, and check regression.                              |
| Review   | Evidenced, prioritized findings; implementation only if requested.           |
| Design   | Concrete flows, contracts, and trade-offs; implementation only if requested. |

In an existing codebase, follow local conventions and establish the relevant baseline. In greenfield, choose a familiar stack if none is prescribed and prove a real flow before adding layers.

The interviewer's requirements come first. Complete the full task when feasible; agree on reduced scope when it is not. Budget splits are suggestions, not mandatory delays. Test-first development, architectural layers, and infrastructure work are useful when the exercise calls for them.

**You supply time remaining.** Setup does not start a timer, and the agent does not run a background countdown. A checkpoint can be as simple as: “20 minutes left; reserve 5 for the walkthrough.”

## Lightweight setup, persistent session notes

- Uses your existing agent and model; no additional AI service or account.
- Installs self-contained Markdown guidance under `.ai-interview-companion/`.
- Preserves the exercise's `AGENTS.md`; creates a small pointer only if it is missing.
- Keeps the task, settings, time updates, constraints, reversals, and deferred work in `SESSION.md`.
- Rerunning setup preserves those notes and refreshes guidance. To deliberately start over:

```bash
npx github:christianjtr/ai-interview-companion --reset-session
```

The wizard replaces session notes only after you finish the new-session questions. Cancel to keep them.

In a git checkout, the CLI adds `.ai-interview-companion/` and its generated root `AGENTS.md` pointer to `.git/info/exclude` so they do not show up in `git status`. If there is no Git repository but a `.gitignore` exists, it appends there instead. Inspect Git changes before handing in the exercise. See [setup, no-write mode, and cleanup](playbooks/DEPLOY.md).

Sessions created by versions before the rename remain in `.interview-companion/` and are not imported. Copy any notes you still need into the new session.

## Learn more

- [Approach](playbooks/APPROACH.md) — what the companion is, how the pieces fit together, and why it stays lightweight.
- [Strategy](playbooks/STRATEGY.md) — optional preparation and the reasoning behind the guidance.
- [Playbook](playbooks/engineering/PLAYBOOK.md) — exercise routes, budgeting, and engineering phases.
- [Eval](playbooks/engineering/EVAL.md) — silent self-check the agent runs on its own reply.
- [Pilot guide](playbooks/community/PILOT.md) — test whether the companion improves on a simple baseline prompt.
- [Contributing](CONTRIBUTING.md) — verify, playbook set, eval fixtures.

The goal is better decisions with less effort. There is no completed candidate study. [`pnpm run eval`](evals/README.md) with the stub only checks the runner. The [pilot](playbooks/community/PILOT.md) is a protocol, not a result.

## Development

Use Node.js 24 LTS and pnpm 12.8.1 to develop. The installed CLI runs on Node.js 20+.

```bash
pnpm install --frozen-lockfile
pnpm run verify
```

Changes go through pull requests to `main` (see [Contributing](CONTRIBUTING.md)). Do not push to `main`.

Verification typechecks, builds the ignored `dist/main.mjs`, runs tests, and checks that the delivered skill playbooks are current. Do not commit `dist/`; CI builds it into the npm package. Releases publish from GitHub Actions after the package's npm trusted publisher is configured (see [Contributing](CONTRIBUTING.md)). Optional first-response evals: `pnpm run eval` uses a stub; `pnpm run eval:live` needs a model (see [evals/README.md](evals/README.md)).

## License

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Christian José Torrealba Rondón.
