# Interview Companion

> Choose a realistic scope, verify the risky part early, and leave time to explain your work.

A lightweight companion for time-boxed coding interviews where AI assistance is allowed. **Use it only where the interview permits AI.** A small CLI (and an optional agent skill) gives your existing coding agent practical, exercise-specific guidance. **It is a lightweight harness around the agent you already use.** You lead; the agent accelerates.

For the thinking behind this approach, see [Approach](playbooks/APPROACH.md).

## Start in your exercise repository

With Node.js 20+ and npm installed, run this **before the timer starts**:

```bash
npx github:christianjtr/interview-companion
```

Answer three questions, then optionally add context:

```text
Repository?       Existing codebase / Greenfield
Exercise?         Feature / Bug / Review / Design
Time budget?      45m  (also accepts 90 or 1h 30m)
Exercise context? Optional — notes to the agent; give it the actual task here or later
```

These are independent choices: **repository** describes what you are starting from; **exercise** describes what you are asked to do. Any combination is possible.

**Paste the activation prompt printed by the CLI into your coding agent** (the CLI also tries to copy it). Check that its reply names your exercise kind, saved budget, and `.interview-companion/PLAYBOOK.md`. Files being installed does not mean the agent has loaded them.

If your coding agent supports skills, you can load the same playbooks without the CLI:

```text
Install the interview-companion skill from this repository (skills/interview-companion).
```

That skill is a delivery adapter. It does not replace the CLI, and it is not a stack-specific skill. Non-interactive setup: `--kind` `--codebase` `--timebox` `--yes`.

For a feature exercise, a useful first response might look like:

```text
Feature · existing codebase · 45 minutes
Loaded .interview-companion/PLAYBOOK.md.

Outcome: one working checkout flow using the existing API.
Main uncertainty: retrying a request could create a duplicate order.
First proof: send the same request twice and confirm one order exists.
Handoff: shall we reserve 5 minutes to demonstrate and explain it?
```

That is an example, not a generated prediction. Saved context is only a hint; the interviewer's actual task and acceptance criteria take precedence. Your agent adapts the proposal to them and asks only about details that matter. You can provide the task after setup.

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
- Installs self-contained Markdown guidance under `.interview-companion/`.
- Preserves the exercise's `AGENTS.md`; creates a small pointer only if it is missing.
- Keeps the task, settings, time updates, constraints, reversals, and deferred work in `SESSION.md`.
- Rerunning setup preserves those notes and refreshes guidance. To deliberately start over:

```bash
npx github:christianjtr/interview-companion --reset-session
```

The wizard replaces session notes only after you finish the new-session questions. Cancel to keep them.

The CLI adds `.interview-companion/` to an existing `.gitignore`. It does not create one; inspect your Git changes before handing in the exercise. See [setup, no-write mode, and cleanup](playbooks/DEPLOY.md).

## Learn more

- [Approach](playbooks/APPROACH.md) — what the companion is, how the pieces fit together, and why it stays lightweight.
- [Strategy](playbooks/STRATEGY.md) — optional preparation and the reasoning behind the guidance.
- [Playbook](playbooks/engineering/PLAYBOOK.md) — exercise routes, budgeting, and engineering phases.
- [Eval](playbooks/engineering/EVAL.md) — silent self-check the agent runs on its own reply.
- [Pilot guide](playbooks/community/PILOT.md) — test whether the companion improves on a simple baseline prompt.
- [Contributing](CONTRIBUTING.md) — verify, playbook set, eval fixtures.

The goal is better decisions with less effort. Real-world benefit still needs testing with candidates; the pilot is designed to find out where this helps and where it adds friction.

## Development

Use Node.js 24 LTS and pnpm 12.8.1 to develop. The installed CLI runs on Node.js 20+.

```bash
pnpm install --frozen-lockfile
pnpm run verify
```

Verification typechecks, rebuilds `dist/main.mjs`, runs tests, and fails if `dist/main.mjs` does not match the build. Keep that file in the same commit as CLI changes. Optional first-response evals: `pnpm run eval` uses a stub; `pnpm run eval:live` needs a model (see [evals/README.md](evals/README.md)).

## License

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Christian José Torrealba Rondón.
