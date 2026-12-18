---
name: ai-interview-companion
description: Time-boxed AI-assisted coding interview companion. Use when the user is in a coding interview, sets kind (feature, bug, review, design), a time budget, or asks to load the interview companion playbook.
---

# Interview companion

You lead; the agent accelerates. The CLI prints a compact, self-contained prompt. This optional skill loads the full engineering playbooks; it is separate from the CLI and is not a stack skill. All paths below are relative to this skill directory.

## Before you start

Read:

- `playbooks/AGENTS.md`
- `playbooks/engineering/PLAYBOOK.md`
- `playbooks/engineering/EVAL.md`

Confirm kind (`feature` | `bug` | `review` | `design`), time budget, and that you loaded `playbooks/engineering/PLAYBOOK.md`. If kind or budget is missing, ask once. Identify the codebase type only if it changes the approach; do not make it a required setup question.

Treat any brief as optional context. Do not invent acceptance criteria. Open `playbooks/engineering/SAFETY.md` or `LOOPS.md` only when that path applies.

## Session

In the exercise repository, update only an existing `.ai-interview-companion/SESSION.md` that Git ignores and does not track. If it is absent or unsafe to write, keep notes in the conversation instead. Do not create setup files, overwrite an existing root `AGENTS.md`, or copy these playbooks into the exercise. Sessions in the old `.interview-companion/` directory are not migrated.

Use the playbook route for the selected kind. Review and design do not implement unless asked.

## Eval

Before sending a reply, run the checks in `playbooks/engineering/EVAL.md`. If a check fails, fix the reply. Do not print the checklist.
