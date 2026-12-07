# Contributing

## Verify

Use Node.js 24 LTS and pnpm 12.8.1 (consumers of the CLI need Node.js 20+).

```bash
pnpm install --frozen-lockfile
pnpm run verify
```

`verify` typechecks, rebuilds `dist/main.mjs`, and runs tests against source and the shipped bundle. Commit an up-to-date `dist/main.mjs`; CI fails if it is dirty.

`pnpm run eval` runs first-response fixtures against `EVAL_AGENT` (or `claude -p`). Without an agent it exits 2; adding a scenario under `evals/scenarios/` does not require a live agent.

## Playbook set

When you change companion guidance, confirm this set is whole. Community briefs, the CLI, the delivery skill under `skills/interview-companion/`, and `evals/` are not in this set.

- root `README.md`
- under `playbooks/`: `AGENTS.md`, `STRATEGY.md`, `DEPLOY.md`, `engineering/{PLAYBOOK,SAFETY,LOOPS,EVAL}.md`, `workflows/{greenfield,existing-codebase}.md`, `prompts/{explore,plan,implement,test,debug,review}.md`, `skills/README.md`

That is 17 files. Check one link end to end: open a prompt, confirm the phase it cites exists in `playbooks/engineering/PLAYBOOK.md`. The playbook outranks every other file, and no file redefines a phase. Both checks are manual.

## Ways to contribute

- A strategy brief under `playbooks/community/strategies/`
- An eval scenario under `evals/scenarios/` (see `evals/README.md`)
- A stack skill for your own machine — do not vendor one into this repo
