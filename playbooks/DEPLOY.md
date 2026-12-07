# Enabling the Companion

Set up in the exercise directory before the interview timer starts. Use an interview format that permits AI assistance.

## Install and activate

After the first npm release, with Node.js 20+ and npm:

```bash
npx interview-companion
```

Until then, install directly from GitHub (requires Git):

```bash
npx github:christianjtr/interview-companion
```

The GitHub source install builds the CLI and installs build dependencies during installation. The published npm package contains the CI-built CLI and avoids that build step.

The wizard suggests the project type from the directory; you confirm it, choose the exercise kind, and enter a time budget. Non-interactive: `--kind` `--codebase` `--timebox`. Optional context lets you leave notes for the agent; it is not a substitute for the interviewer’s task or acceptance criteria. You can give the actual task to your agent after setup.

The CLI prints an activation prompt and tries to copy it. **Paste it into your coding agent even if files were successfully installed.** An existing root `AGENTS.md` is preserved, and agents differ in how they discover instructions.

The prompt asks the agent to read:

```text
.interview-companion/AGENTS.md
.interview-companion/PLAYBOOK.md
.interview-companion/EVAL.md
.interview-companion/SESSION.md
```

Check the reply: it should name the saved kind, codebase, budget, and playbook path. If the actual task is known, it should propose a useful outcome, first proof, and handoff window for that exercise. If task details are missing, it should ask only what it needs before proposing a slice. Confirm or adjust that proposal before implementation.

An acknowledgment confirms the agent read the guidance; continue checking its actual behavior. A review or design session should not start generating implementation code unless requested.

## What lands in the exercise

```text
.interview-companion/
  AGENTS.md          pairing and session rules
  PLAYBOOK.md        exercise routes, budget guidance, and phases
  EVAL.md            silent self-check before sending a reply
  SAFETY.md          repository safety reference, opened when needed
  LOOPS.md           debugging and backoff reference
  workflows/         existing vs greenfield extras
  prompts/           optional phase prompts, opened on demand
  skills/README.md   optional stack-guidance rules (not the delivery skill)
  SESSION.md         task, settings, clock updates, and notes
```

The installer rewrites relative links to work inside this directory. Runtime guidance needs no original install path or network access. No stack skill is bundled or required. The optional delivery skill under `skills/interview-companion/` is a second way to load the same playbooks; it is not a stack skill.

If the exercise has no root `AGENTS.md`, setup creates a short pointer. If one exists, it remains untouched. The explicit activation prompt works in either case and asks the agent to respect the repository's own instructions.

If the exercise is a git repository, the CLI appends `.interview-companion/` to `.git/info/exclude` (local, not committed). If there is no `.git` but a `.gitignore` exists, it appends there. It does not create a `.gitignore`. The companion is preparation material rather than the exercise deliverable: review Git changes before submission, including any generated root pointer.

## Resume or start over

Run the same command again to refresh guidance and preserve the entire existing `SESSION.md`, including older-format sessions. No wizard is needed on resume.

To deliberately replace the session:

```bash
npx github:christianjtr/interview-companion --reset-session
```

This starts a new wizard. Completing it replaces the task, settings, and notes; cancelling leaves the old session intact. A reset still preserves the exercise's root `AGENTS.md`.

During work, the agent updates the relevant session section when the task, settings, constraint, decision reversal, deferred work, or reported time remaining changes. It does not keep a transcript or start an automatic clock. Give a time update when it matters, such as “15 minutes remain; let's prepare the demo in 10.”

## When you cannot write setup files

Use a local checkout of the companion and open the exercise as your agent's working directory. Paste this, replacing the placeholders:

```text
Read <companion>/playbooks/AGENTS.md,
<companion>/playbooks/engineering/PLAYBOOK.md, and
<companion>/playbooks/engineering/EVAL.md.
Exercise repository: <exercise>.
Kind: <feature, bug, review, or design>. Codebase: <existing or greenfield>.
Time budget: <duration>. Task and acceptance criteria: <brief>.
Respect the exercise's instructions and work only there.
Do not copy or change companion files or overwrite AGENTS.md.
Confirm the loaded path and settings, then propose the smallest useful outcome,
first proof, and handoff window. Wait for confirmation before implementation.
Setup has not started the timer; I will provide time remaining.
```

This mode creates no setup files and has no session scratch. State separately if the exercise itself must also remain read-only. The referenced local companion checkout must remain available to the agent.

## Cleanup

From the exercise directory, once you no longer need the session notes:

```bash
rm -r .interview-companion
```

Remove the root `AGENTS.md` only if setup created it and it still contains just the generated pointer. Remove a `.gitignore` entry only if setup added one. Local exclude entries live in `.git/info/exclude`. Preserve company instructions and any later user changes.
