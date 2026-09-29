# Enabling the Companion

Use this when the exercise is not this repository. Pre-timer. You should not be reading this during the exercise.

The companion is local to the exercise and is not part of the deliverable. Never overwrite the exercise `AGENTS.md` — that file may already be the company's. Never copy this repository's tree into the exercise.

## What lands in the exercise

| Source | Destination |
| --- | --- |
| `engineering/PLAYBOOK.md` | `<exercise>/.interview-companion/PLAYBOOK.md` |

That is the only companion file that must exist for the playbook to load. A later init writes session guidance next to it (`.interview-companion/SKILL.md`) — a suggestion, not a phase. [SAFETY.md](engineering/SAFETY.md) and [LOOPS.md](engineering/LOOPS.md) stay in this install; open them by path if a phase requires them.

## Enable — you can write files

```bash
mkdir -p <exercise>/.interview-companion
cp <companion>/engineering/PLAYBOOK.md <exercise>/.interview-companion/PLAYBOOK.md
```

Open the exercise as the working directory, not this install. Paste at the start of the session:

```
Read <companion>/AGENTS.md.
The playbook is .interview-companion/PLAYBOOK.md.
Work only in this repository. Do not overwrite AGENTS.md. Do not write into the companion install.
```

A one-command init (`npx github:christianjtr/interview-companion`) will produce the same directory and add session guidance. Until then, the copy and the paste are the enable path.

## Enable — you cannot write files

Change nothing in the exercise. Open it as the working directory. Paste:

```
Read <companion>/AGENTS.md. Follow the playbook at <companion>/engineering/PLAYBOOK.md.
Repository under test: /path/to/exercise. Work only in that path.
Do not overwrite AGENTS.md. Do not copy companion files into the exercise. Do not write into the companion install.
```

Zero footprint. `AGENTS.md` is read from the companion path, so its boundaries are in effect without landing files in the exercise.

## What not to copy

`AGENTS.md`, `prompts/`, `workflows/`, `skills/`, `community/`, and this file are not part of a solution. Shipping them in a deliverable signals that the agent drove the work rather than supporting it. Do not add `.cursorrules` or overwrite `CLAUDE.md`.

## Skills

Resolve whatever skill the target stack needs before the exercise, per [skills/README.md](skills/README.md). Never install one during it.

## Verify it loaded

Ask: `Which playbook phase are you in, and which file did you take it from?` A correct answer names a phase in `PLAYBOOK.md` and its path (`.interview-companion/PLAYBOOK.md` or the companion install). If not, the companion did not load.

## Cleanup

```bash
rm -r <exercise>/.interview-companion
```

Then confirm nothing was written inside the companion install, and that the exercise `AGENTS.md` is untouched.
