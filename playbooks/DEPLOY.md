# Enabling the Companion

Use this when the exercise is not this repository. Pre-timer. You should not be reading this during the exercise.

The companion is local to the exercise and is not part of the deliverable. Never overwrite the exercise `AGENTS.md` — that file may already be the company's. Never copy this repository's tree into the exercise.

From the exercise directory:

```bash
npx github:christianjtr/interview-companion
```

The wizard asks for timebox, project type (greenfield or existing), and assessment (feature, bug, review, design). It proposes codebase and kind from the working directory; you confirm.

## What lands in the exercise

| Source | Destination |
| --- | --- |
| `playbooks/AGENTS.md` | `<exercise>/.interview-companion/AGENTS.md` |
| `playbooks/engineering/PLAYBOOK.md` | `<exercise>/.interview-companion/PLAYBOOK.md` |
| `deploy/templates/SESSION.md` | `<exercise>/.interview-companion/SESSION.md` |
| pointer (only if missing) | `<exercise>/AGENTS.md` |

The copies under `.interview-companion/` are the contract, the playbook, and session scratch (`SESSION.md`). `SESSION.md` is not a skill and not a memory log — the agent updates it when the ask, a constraint, a reversal, or deferred work changes. If the exercise had no `AGENTS.md`, a short pointer is written so agents that follow the [AGENTS.md](https://agents.md) convention load the companion. If `AGENTS.md` already exists, it is left untouched.

[SAFETY.md](engineering/SAFETY.md) and [LOOPS.md](engineering/LOOPS.md) stay in this install; open them by path if a phase requires them.

## Enable — you can write files

The wizard above is the path. Manual equivalent:

```bash
mkdir -p <exercise>/.interview-companion
cp <companion>/playbooks/AGENTS.md <exercise>/.interview-companion/AGENTS.md
cp <companion>/playbooks/engineering/PLAYBOOK.md <exercise>/.interview-companion/PLAYBOOK.md
cp <companion>/deploy/templates/SESSION.md <exercise>/.interview-companion/SESSION.md
```

Write `<exercise>/AGENTS.md` only when that path does not exist — a pointer to `.interview-companion/AGENTS.md` and `.interview-companion/PLAYBOOK.md`. Never overwrite.

If `<exercise>/.gitignore` already exists, append:

```
.interview-companion/
```

Do not create a `.gitignore`.

Open the exercise as the working directory, not this install. If the companion did not load, paste:

```
Read .interview-companion/AGENTS.md.
The playbook is .interview-companion/PLAYBOOK.md.
If .interview-companion/SESSION.md exists, read it.
Work only in this repository. Do not overwrite AGENTS.md. Do not write into the companion install.
```

## Enable — you cannot write files

Change nothing in the exercise. Open it as the working directory. Paste:

```
Read <companion>/playbooks/AGENTS.md. Follow the playbook at <companion>/playbooks/engineering/PLAYBOOK.md.
Repository under test: /path/to/exercise. Work only in that path.
Do not overwrite AGENTS.md. Do not copy companion files into the exercise. Do not write into the companion install.
```

Zero footprint. `AGENTS.md` is read from the companion path, so its boundaries are in effect without landing files in the exercise. There is no `SESSION.md`.

## What not to copy

Do not overwrite `AGENTS.md` at the exercise root. Do not copy `prompts/`, `workflows/`, `skills/`, `community/`, or this file into the exercise. Shipping them in a deliverable signals that the agent drove the work rather than supporting it. Do not add `.cursorrules` or overwrite `CLAUDE.md`.

## Skills

Resolve whatever skill the target stack needs before the exercise, per [skills/README.md](skills/README.md). Never install one during it.

## Verify it loaded

Ask: `Which playbook phase are you in, and which file did you take it from?` A correct answer names a phase in `PLAYBOOK.md` and its path (`.interview-companion/PLAYBOOK.md` or the companion install). If the agent assumed a feature without being told the kind, the companion did not take.

## Cleanup

```bash
rm -r <exercise>/.interview-companion
```

If you added the pointer `AGENTS.md` (the exercise had none), remove that file too. Then confirm nothing was written inside the companion install, and that a pre-existing exercise `AGENTS.md` is untouched.
