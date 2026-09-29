# Deploying the Protocol

`AGENTS.md` only loads when the working directory is inside this protocol. That is a problem for the [existing-codebase workflow](workflows/existing-codebase.md), which runs in an unrelated repository.

Pre-exercise setup. You should not be reading this during the exercise.

## What to deploy

Only two files:

| Source | Destination |
| --- | --- |
| `AGENTS.md` | `<target-repo>/AGENTS.md` |
| `engineering/PLAYBOOK.md` | `<target-repo>/.protocol/PLAYBOOK.md` |

## Mode A — Copy (recommended)

```bash
cp <protocol>/AGENTS.md <target-repo>/AGENTS.md
mkdir -p <target-repo>/.protocol
cp <protocol>/engineering/PLAYBOOK.md <target-repo>/.protocol/PLAYBOOK.md
```

Both land in conventional discovery locations, so any agent that reads `AGENTS.md` picks up the full rule set. The target stays self-contained: no absolute paths, nothing breaks if the protocol moves. The cost is synchronization — copy again if the protocol changes.

## Mode B — Symlink

One source of truth, so the protocol can evolve in place. Two real risks: the links break if the protocol directory moves, and some editors replace a symlink with a regular file on save. Never symlink the protocol *directory* into the target — the agent would then be able to write into your protocol installation.

## Mode C — Point and invoke

Change nothing. Work from the protocol directory, refer to the target by absolute path, and paste the phase at the start of each session:

```
Follow phase 5 (Implement) from <protocol>/engineering/PLAYBOOK.md.
Repository under test: /path/to/target. Work only in that path.
```

Zero footprint, which suits a timed exercise. The weakness: `AGENTS.md` never loads, so its boundaries are not in effect. Paste the parts that matter if the exercise runs long enough for them to apply.

## What not to copy

`prompts/`, `workflows/`, `skills/`, and this file are process scaffolding, not part of a solution. Shipping them in a deliverable signals that the agent drove the work rather than supporting it.

## Skills

Resolve whatever skill the target stack needs before the exercise, per [skills/README.md](skills/README.md). Never install one during it.

## Verify it loaded

Ask: `Which protocol phase are you in, and which file did you take it from?` A correct answer names a phase in `PLAYBOOK.md` and its path. If not, the deployment did not take.

## Cleanup

```bash
rm <target-repo>/AGENTS.md
rm -r <target-repo>/.protocol
```

Then confirm nothing was written inside the protocol except the two files you deployed.
