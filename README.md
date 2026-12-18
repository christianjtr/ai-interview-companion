# AI Interview Companion

> 🚧 **Status: Under evaluation**
> This tool has not yet been evaluated with candidates. Try it in a practice exercise first. In a real interview, use AI only with the interviewer's permission, and be ready to explain your own work.

Choose a realistic scope, prove the risky part early, and leave time to explain your work. Interview Companion asks for the exercise kind and time budget, then prints a prompt for the coding agent you already use.

It does not run the interview, start a timer, or make the agent follow the prompt. You lead; the agent accelerates.

![Optional practice: create a challenge and solve it in a fresh session, then choose the interview task and time, work with your coding agent, and explain the result.](assets/ai-interview-companion.jpeg)

## Quick start

You need:

- Node.js 22 or later
- Git installed
- A coding agent you already use
- Permission to use AI in the interview

Open a terminal and move to your exercise repository's root folder (the folder containing its README or project files):

```bash
cd /path/to/your/exercise
npx github:christianjtr/ai-interview-companion
```

Replace `/path/to/your/exercise` with your repository's actual folder. Try the command at least a day before the interview to confirm your setup. Until the npm package is published, the GitHub install requires an internet connection and builds the CLI on first use. After publication, use `npx ai-interview-companion`.

The CLI asks for two things:

```text
Exercise kind?    Feature / Bug / Review / Design
Time budget?      45m  (also accepts 90 or 1h 30m)
```

Choose the kind that best matches the task:

| Kind    | Starting focus                                                            |
| ------- | ------------------------------------------------------------------------- |
| Feature | Prove one small, complete behavior through the riskiest part.             |
| Bug     | Reproduce the bug before proposing a fix.                                 |
| Review  | Report findings with evidence; do not implement unless asked.             |
| Design  | Describe a concrete flow and failure case; do not implement unless asked. |

The time budget helps the agent limit the work. Setup does **not** start the interview timer; tell the agent when time is running and provide updates as time passes.

## Use the prompt

On macOS, copy only the prompt to your clipboard with:

```bash
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m | pbcopy
```

After the npm package is published, replace the GitHub package spec with `ai-interview-companion`. Use your platform's clipboard command instead of `pbcopy` on other systems.

### Windows PowerShell

```powershell
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m | Set-Clipboard
```

Or use `clip.exe`:

```powershell
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m | clip.exe
```

### Linux

Choose the command for your graphical session and installed clipboard utility:

**Wayland** (`wl-copy`, from `wl-clipboard`):

```bash
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m | wl-copy
```

**X11** (`xclip`):

```bash
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m | xclip -selection clipboard
```

Alternatively, with `xsel`:

```bash
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m | xsel --clipboard --input
```

Linux clipboard commands depend on the session and which utility is installed. After npm publication, replace the GitHub package spec in these commands with `ai-interview-companion`.

When setup finishes:

1. Copy the printed prompt into your coding agent. The CLI does not send it automatically.
2. Give the agent the actual task and acceptance criteria. The prompt tells it to ask if these are missing.
3. Review the proposed outcome, first proof, and handoff time. Confirm or correct the plan before the agent starts implementation.
4. Check the result yourself and be ready to explain it.

A useful first response for a bug exercise might look like:

```text
Bug · 45 minutes

Main risk: the failure may happen only after a retry.
First proof: reproduce it with the same request sent twice.
Handoff: reserve the last 5 minutes to explain the fix.
```

That is an example, not a prediction. The interviewer's task and requirements always come first.

## Practice before the interview

Run the CLI from the parent folder where you want the practice exercise, preferably outside your interview repository:

```bash
npx github:christianjtr/ai-interview-companion --practice --kind bug --timebox 45m
```

1. The CLI creates `practice/` in the current folder and prints its full path. Open that folder as your coding-agent workspace, then paste the prompt. The agent creates the exercise and an `EXERCISE.md` with the task and acceptance criteria. For coding exercises, it uses only the language's standard library and built-in test tools, so nothing gets installed.
2. Open a **new** agent session with `practice/` as its workspace, then run the CLI in that workspace without `--practice` and solve the exercise as you would in an interview. For example:

   ```bash
   npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m
   ```

   Use a separate session because the first one knows the answer.
3. When time is up, return to the first session and ask it to review your solution against `EXERCISE.md` and what it planted.

Practice mode creates only the destination folder; it does not read or write session notes. If `practice/` already exists, the CLI stops without changing it; run from another parent folder or move the existing folder first. The exercise is generated by your agent, so its quality depends on the agent; review it before you rely on it.

## Optional session notes

In a Git checkout, the CLI tries to save the kind and time budget in `.ai-interview-companion/SESSION.md`. It first checks that Git will ignore the file and that it is not already tracked. Rerunning setup reuses saved settings and never overwrites existing notes.

If Git cannot safely hide the file—or you are outside a Git checkout—the CLI still prints the prompt with your settings and keeps notes in the conversation instead. It does not add files to `.gitignore`, create an `AGENTS.md`, or install playbooks into your exercise.

`SESSION.md` is plain text that your agent can read. Do not keep secrets or private interview material there unless the interview rules and your agent's privacy policy allow it. Delete the file to start a fresh session; the CLI never replaces it.

For non-interactive use, pass both `--kind` and `--timebox`, for example:

```bash
npx github:christianjtr/ai-interview-companion --kind bug --timebox 45m
```

Until npm publication, these options run the GitHub package and override saved settings for that run only. After publication, use `npx ai-interview-companion --kind bug --timebox 45m`. Edit `.ai-interview-companion/SESSION.md` to change saved defaults.

## Optional full playbooks

Copy the complete [`skills/ai-interview-companion/`](skills/ai-interview-companion/) folder into your agent's skill directory; keep `SKILL.md` and its sibling `playbooks/` together:

- [OpenCode](https://opencode.ai/docs/skills/): `.opencode/skills/ai-interview-companion/`
- [Claude Code](https://code.claude.com/docs/en/skills): `.claude/skills/ai-interview-companion/`
- [Codex](https://developers.openai.com/codex/skills/): `.agents/skills/ai-interview-companion/`

Then ask the agent to load `ai-interview-companion`. The skill is optional; the CLI prompt stands on its own.

## Learn more

- [Approach](playbooks/APPROACH.md) — what the companion is for and what it does not do.
- [Strategy](playbooks/STRATEGY.md) — optional time-boxed practice guidance.
- [Engineering playbook](playbooks/engineering/PLAYBOOK.md) — the full routes for feature, bug, review, and design work.
- [Candidate pilot](playbooks/community/PILOT.md) — how to evaluate the tool against a simple prompt. This protocol has not been run.
- [Contributing](CONTRIBUTING.md) — development and release instructions.

## Development

Use Node.js 24 LTS and pnpm 12.8.1 to develop.

```bash
pnpm install --frozen-lockfile
pnpm run verify
```

Changes go through pull requests to `main`. See [Contributing](CONTRIBUTING.md).

## License

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Christian José Torrealba Rondón.
