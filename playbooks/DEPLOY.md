# Enabling the Companion

Set up in the exercise directory before the interview timer starts. Use an interview format that permits AI assistance.

## Install and activate

After the first npm release, with Node.js 22+ and npm:

```bash
npx ai-interview-companion
```

Until then, install directly from GitHub (requires Git):

```bash
npx github:christianjtr/ai-interview-companion
```

The GitHub source install builds the CLI and installs build dependencies during installation. The published npm package contains the CI-built CLI and avoids that build step.

The wizard suggests the project type from the directory; you confirm it, choose the exercise kind, and enter a time budget. Non-interactive: `--kind` `--codebase` `--timebox`. Optional context is saved as plain text and read by your agent; do not include secrets or private interview material unless you are allowed to share it. It is not a substitute for the interviewer’s task or acceptance criteria. You can give the actual task to your agent after setup.

The CLI prints an activation prompt and tries to copy it. **Paste it into your coding agent even if files were successfully installed.** An existing root `AGENTS.md` is preserved, and agents differ in how they discover instructions.

The prompt asks the agent to read:

```text
.ai-interview-companion/AGENTS.md
.ai-interview-companion/PLAYBOOK.md
.ai-interview-companion/EVAL.md
.ai-interview-companion/SESSION.md
```

Check the reply: it should name the saved kind, codebase, budget, and playbook path. If the actual task is known, it should propose a useful outcome, first proof, and handoff window for that exercise. If task details are missing, it should ask only what it needs before proposing a slice. Confirm or adjust that proposal before implementation.

An acknowledgment confirms the agent read the guidance; continue checking its actual behavior. A review or design session should not start generating implementation code unless requested.

## What lands in the exercise

```text
.ai-interview-companion/
  AGENTS.md          pairing and session rules
  PLAYBOOK.md        exercise routes, budget guidance, and phases
  EVAL.md            silent self-check before sending a reply
  SAFETY.md          repository safety reference, opened when needed
  LOOPS.md           debugging and backoff reference
  skills/README.md   optional stack-guidance rules (not the delivery skill)
  SESSION.md         task, settings, clock updates, and notes
```

The CLI installs six guidance files plus `SESSION.md`. It rewrites relative links to work inside this directory. Runtime guidance needs no original install path or network access. Optional prompts and workflows remain in the source repo and delivery skill. No stack skill is bundled or required. The optional delivery skill under `skills/ai-interview-companion/` is a second way to load the playbooks; it is not a stack skill.

If the exercise has no root `AGENTS.md`, setup creates a short pointer. If one exists, it remains untouched. The explicit activation prompt works in either case and asks the agent to respect the repository's own instructions.

If the exercise is in a Git repository, the CLI appends `.ai-interview-companion/` to `.git/info/exclude` and, only when it creates the root pointer, excludes that pointer too. These entries are local, not committed. Without a Git repository, an existing `.gitignore` gets the entries; the CLI does not create one. The companion is preparation material rather than the exercise deliverable.

## Resume or start over

Run the same command again to refresh guidance and preserve the entire existing `SESSION.md`, including older-format sessions. No wizard is needed on resume.

To deliberately replace the session:

```bash
npx github:christianjtr/ai-interview-companion --reset-session
```

This starts a new wizard. Completing it replaces the task, settings, and notes; cancelling leaves the old session intact. A reset still preserves the exercise's root `AGENTS.md`.

After upgrading from an older version, `.interview-companion/SESSION.md` remains untouched and is not imported. Copy any notes you still need into `.ai-interview-companion/SESSION.md`.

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
rm -r .ai-interview-companion
```

Remove the root `AGENTS.md` only if setup created it and it still contains just the generated pointer. Remove `.ai-interview-companion/` and `/AGENTS.md` ignore entries only if setup added them. Local exclude entries live in `.git/info/exclude`. Preserve company instructions and any later user changes.
