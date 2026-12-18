# Interview Companion

> Choose a realistic scope, verify the risky part early, and leave time to explain your work.

A lightweight companion for time-boxed coding interviews where AI assistance is allowed. **Use it only where the interview permits AI.**

It asks for the exercise kind and time budget, then prints a focused prompt for the coding agent you already use. It does not run the interview, start a timer, or make the agent follow the prompt. You lead; the agent accelerates.

For the thinking behind this approach, see [Approach](playbooks/APPROACH.md).

## Start in your exercise repository

With Node.js 22+ and npm, install the published package **after its first release**:

```bash
npx ai-interview-companion
```

Until then, install directly from GitHub (requires Git):

```bash
npx github:christianjtr/ai-interview-companion
```

That source install builds the CLI and installs build dependencies during installation. The published package includes the CI-built CLI and does not build on the candidate's machine.

Choose the exercise kind and time budget:

```text
Exercise kind?    Feature / Bug / Review / Design
Time budget?      45m  (also accepts 90 or 1h 30m)
```

**Paste the prompt into your coding agent.** It includes the kind and time budget. The agent asks for the actual task and acceptance criteria if they are missing.

For non-interactive setup, pass `--kind` and `--timebox`. If your agent can load skills, you can also install [`skills/ai-interview-companion/`](skills/ai-interview-companion/SKILL.md) with its sibling `playbooks/`; it is an optional delivery format.

For a feature exercise, a useful first response might look like:

```text
Feature · 45 minutes

Outcome: one working checkout flow using the existing API.
Main uncertainty: retrying a request could create a duplicate order.
First proof: send the same request twice and confirm one order exists.
Handoff: shall we reserve 5 minutes to demonstrate and explain it?
```

That is an example, not a generated prediction. The interviewer's task and acceptance criteria take precedence.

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
- Saves kind, time budget, and optional session notes in `.ai-interview-companion/SESSION.md` when Git can keep the file out of the exercise.
- Rerunning setup reuses saved settings and never replaces existing notes. `--kind` and `--timebox` override settings for that prompt only; edit the session file to save different defaults.
- If the session cannot be safely ignored, the CLI still prints a prompt with the selected settings and asks the agent to keep notes in the conversation.
- In a Git checkout, the CLI adds `.ai-interview-companion/` to `.git/info/exclude` and verifies the session is ignored and untracked. Outside Git, it prints the prompt without creating files.

Sessions created by versions before the rename remain in `.interview-companion/` and are not imported. Copy any notes you still need into the new session.

## Learn more

- [Approach](playbooks/APPROACH.md) — what the companion is, how the pieces fit together, and why it stays lightweight.
- [Strategy](playbooks/STRATEGY.md) — optional preparation and the reasoning behind the guidance.
- [Playbook](playbooks/engineering/PLAYBOOK.md) — exercise routes, budgeting, and engineering phases.
- [Eval](playbooks/engineering/EVAL.md) — silent self-check the agent runs on its own reply.
- [Pilot guide](playbooks/community/PILOT.md) — test whether the companion improves on a simple baseline prompt.
- [Contributing](CONTRIBUTING.md) — verify and the playbook source set.

The goal is better decisions with less effort. There is no completed candidate study. The [pilot](playbooks/community/PILOT.md) is a protocol, not a result.

## Development

Use Node.js 24 LTS and pnpm 12.8.1 to develop. The installed CLI runs on Node.js 22+.

```bash
pnpm install --frozen-lockfile
pnpm run verify
```

Changes go through pull requests to `main` (see [Contributing](CONTRIBUTING.md)). Do not push to `main`.

Verification typechecks, builds the ignored `dist/main.mjs`, runs tests, and checks that the delivered skill playbooks are current. Do not commit `dist/`; CI builds it into the npm package. Releases publish from GitHub Actions after the package's npm trusted publisher is configured (see [Contributing](CONTRIBUTING.md)).

## License

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Christian José Torrealba Rondón.
