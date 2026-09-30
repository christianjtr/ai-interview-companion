# Enabling the Companion

Use this when the exercise is not this repository. Pre-timer. You should not be reading this during the exercise.

The companion is local to the exercise and is not part of the deliverable. Never overwrite the exercise `AGENTS.md` — that file may already be the company's. Never copy this repository's tree into the exercise.

## What lands in the exercise

| Source | Destination |
| --- | --- |
| `AGENTS.md` | `<exercise>/.interview-companion/AGENTS.md` |
| `engineering/PLAYBOOK.md` | `<exercise>/.interview-companion/PLAYBOOK.md` |
| `deploy/adapters/cursor.mdc` | `<exercise>/.cursor/rules/interview-companion.mdc` |
| `deploy/adapters/claude.md` | `<exercise>/.claude/rules/interview-companion.md` |
| `deploy/adapters/copilot.instructions.md` | `<exercise>/.github/instructions/interview-companion.instructions.md` |

The copies under `.interview-companion/` are the contract and the playbook. The three adapters are pointers so Cursor, Claude Code, and Copilot load them without touching the exercise root `AGENTS.md`, `CLAUDE.md`, or `.github/copilot-instructions.md`. [SAFETY.md](engineering/SAFETY.md) and [LOOPS.md](engineering/LOOPS.md) stay in this install; open them by path if a phase requires them.

A later init may add `.interview-companion/SKILL.md` — session guidance, a suggestion, not a phase.

## Enable — you can write files

```bash
mkdir -p <exercise>/.interview-companion \
         <exercise>/.cursor/rules \
         <exercise>/.claude/rules \
         <exercise>/.github/instructions
cp <companion>/AGENTS.md <exercise>/.interview-companion/AGENTS.md
cp <companion>/engineering/PLAYBOOK.md <exercise>/.interview-companion/PLAYBOOK.md
cp <companion>/deploy/adapters/cursor.mdc <exercise>/.cursor/rules/interview-companion.mdc
cp <companion>/deploy/adapters/claude.md <exercise>/.claude/rules/interview-companion.md
cp <companion>/deploy/adapters/copilot.instructions.md <exercise>/.github/instructions/interview-companion.instructions.md
```

If `<exercise>/opencode.json` already exists, add `".interview-companion/AGENTS.md"` to its `instructions` array. Do not create `opencode.json`.

If `<exercise>/.gitignore` already exists, append:

```
.interview-companion/
.cursor/rules/interview-companion.mdc
.claude/rules/interview-companion.md
.github/instructions/interview-companion.instructions.md
```

Do not create a `.gitignore`.

Open the exercise as the working directory, not this install. The adapters should load the companion. If they did not, paste:

```
Read .interview-companion/AGENTS.md.
The playbook is .interview-companion/PLAYBOOK.md.
Work only in this repository. Do not overwrite AGENTS.md. Do not write into the companion install.
```

## Enable — you cannot write files

Change nothing in the exercise. Open it as the working directory. Paste:

```
Read <companion>/AGENTS.md. Follow the playbook at <companion>/engineering/PLAYBOOK.md.
Repository under test: /path/to/exercise. Work only in that path.
Do not overwrite AGENTS.md. Do not copy companion files into the exercise. Do not write into the companion install.
```

Zero footprint. `AGENTS.md` is read from the companion path, so its boundaries are in effect without landing files in the exercise.

## What not to copy

Do not copy `AGENTS.md` to the exercise root. `prompts/`, `workflows/`, `skills/`, `community/`, and this file are not part of a solution. Shipping them in a deliverable signals that the agent drove the work rather than supporting it. Do not add `.cursorrules` or overwrite `CLAUDE.md`.

## Skills

Resolve whatever skill the target stack needs before the exercise, per [skills/README.md](skills/README.md). Never install one during it.

## Verify it loaded

Ask: `Which playbook phase are you in, and which file did you take it from?` A correct answer names a phase in `PLAYBOOK.md` and its path (`.interview-companion/PLAYBOOK.md` or the companion install). If the agent assumed a feature without being told the kind, the companion did not take.

## Cleanup

```bash
rm -r <exercise>/.interview-companion
rm -f <exercise>/.cursor/rules/interview-companion.mdc
rm -f <exercise>/.claude/rules/interview-companion.md
rm -f <exercise>/.github/instructions/interview-companion.instructions.md
```

If you added the `instructions` entry to `opencode.json`, remove that entry only. Then confirm nothing was written inside the companion install, and that the exercise `AGENTS.md` is untouched.
