# Handoff: local validation before npm release

> Updated 2026-12-18. **Status: local testing pending; publishing is explicitly deferred.**

## Current context

- **Milestone:** Validate the `0.1.0` package and CLI locally before deciding whether to publish.
- **Task:** Repeat validation with the documented toolchain, smoke-test both CLI flows, then continue to the candidate pilot. Do not publish until the maintainer asks.
- **Repository:** Practice mode and the pre-publish audit fixes are integrated into `main`.

## Completed

- The CLI sends only the activation prompt to stdout; its exercise heading, session notice, and paste-ready reminders go to stderr.
- Repository package version is now `0.2.0`; `v0.1.0` remains the bootstrap baseline. The `v0.2.0` tag is Git-only: this step creates no GitHub Release and publishes nothing to npm. The package includes the built CLI at `dist/main.mjs`.
- README's pre-release install and clipboard commands use the GitHub package until npm publication; skill-install locations cover OpenCode, Claude Code, and Codex.
- Distribution tests pack and install the package locally, then check prompt output, stderr guidance, session handling, and that the exercise repo stays clean.
- Pre-publish audit fixes are integrated: GitHub Actions are pinned by SHA, test tooling is updated, and non-interactive CLI behavior is independent of `VITEST`.
- `--practice` creates a fresh `practice/` folder, prints a kind-specific exercise prompt, and does not read or write session notes.
- The latest `pnpm run verify` passed: 51 tests, typecheck, build, and artifact checks. It used Node 25.8.2 and pnpm 12.9.1, not the documented Node 24 and pnpm 12.8.1.
- An earlier `npm publish --dry-run` had no `bin` warning; npm emitted `EBADDEVENGINES` because it was invoked while the project declares pnpm. Recheck package contents during final release validation.

No real npm publication or candidate pilot has happened.

## Remaining work

### Local validation

1. Repeat `pnpm install --frozen-lockfile` and `pnpm run verify` with the documented Node 24 and pnpm 12.8.1 toolchain.
2. Do a manual smoke test in a disposable Git repository, using the locally built CLI or a locally packed tarball:
    - Capture stdout and stderr separately. Confirm stdout contains only the prompt and stderr contains the heading, session notice, and both reminders.
    - For `--practice`, confirm the CLI creates `practice/`, refuses to reuse an existing path, and leaves session notes untouched. Generate an exercise, then solve it in a fresh agent session.
    - Pipe stdout to the platform's clipboard utility and paste it into an agent; confirm no heading or setup notice was copied. Use a local build if you want to avoid the GitHub install during this pre-publish check.
    - Check the disposable repo for unexpected changes. Normal setup may save `.ai-interview-companion/SESSION.md` and add an ignore entry to `.git/info/exclude`; practice setup should create only its destination folder. Do not test against a repository with valuable uncommitted work.
3. Optionally run `npm pack --dry-run` to inspect the package listing directly. The earlier `npm publish --dry-run` showed 34 files before the latest asset change; automated tests also exercise a local packed install.

### Product evaluation

- Run the candidate pilot from `playbooks/community/PILOT.md` when ready. It has not been run; the protocol calls for 6–10 developers and compares the companion with a baseline. Treat results as directional, not proof of improved hiring outcomes.

### Optional polish

- Consider recording a GIF/asciinema walkthrough. This is a nice-to-have, not a blocker for local testing or release.

### Publication — deferred, not authorized for now

When the maintainer explicitly resumes release work:

1. Recheck package-name availability and npm permissions. The last recorded `npm whoami` failed with `ENEEDAUTH`; `npm view ai-interview-companion@0.1.0 version` returned `E404`. These results are historical and should be checked again.
2. After final validation and authorization, authenticate to npm and make the one-time public bootstrap publish of `0.1.0` as described in `CONTRIBUTING.md`.
3. Configure npm Trusted Publisher for GitHub Actions: owner `christianjtr`, repository `ai-interview-companion`, workflow `publish.yml`, with direct publishing allowed.
4. For the first automated release, bump to a new version. Publish a GitHub Release whose tag exactly matches `v<package.json version>`; `publish.yml` verifies the tag and publishes with provenance.

Do not publish `0.1.0`, create a release, or configure external publishing while publication remains deferred.

## Risks and limits

- The latest full verification used Node 25.8.2 and pnpm 12.9.1 rather than the documented Node 24 and pnpm 12.8.1. Repeat on the pinned versions before release; consumer support is Node 22+.
- The npm `EBADDEVENGINES` warning is non-blocking in the recorded dry run, but makes npm lifecycle output noisy.
- The CLI's clipboard behavior has automated stream-separation coverage and README commands for macOS, Windows, and Linux, but the real shell/clipboard/agent round trip remains unverified.
- The package's registry availability and npm account authorization are unknown now; the previous `E404` and `ENEEDAUTH` are not current confirmation.
- Session notes are local exercise data. Use disposable repositories and non-sensitive test tasks; do not put credentials or private interview material in them.
- The pilot protocol explicitly is not evidence of hiring outcomes.

## Validation status

| Check | Result | Notes |
|---|---|---|
| `pnpm run verify` | Passed | 51 tests; Node 25.8.2 / pnpm 12.9.1, not the documented versions. |
| `pnpm audit` | Previously passed | Last recorded run found no known vulnerabilities after updating Vitest's dependency tree; rerun before release. |
| `pnpm audit --prod` | Previously passed | Last recorded run found no known production dependency vulnerabilities; rerun before release. |
| `npm publish --dry-run` | Previously passed | No `bin` warning; emitted `EBADDEVENGINES` warnings. Package contents must be rechecked after asset changes. No publish occurred. |
| `npm pack --dry-run` | Not run | Optional; automated tests exercise a local packed install. |
| Manual CLI / clipboard / agent smoke test | Not run | Includes the new practice-folder flow; use a disposable repo and local build until a package is published. |
| `npm whoami` | Previously blocked | Last attempt returned `ENEEDAUTH`; check again only when release work resumes. |
| `npm view ai-interview-companion@0.1.0 version` | Previously blocked | Last check returned `E404`; recheck if publication is resumed. |
| Candidate pilot | Not run | Protocol is in `playbooks/community/PILOT.md`. |

## Recommended next action

Run `pnpm install --frozen-lockfile` and `pnpm run verify` under Node 24 and pnpm 12.8.1; then smoke-test normal and practice flows in a disposable repository, including the clipboard-to-agent round trip. Continue to the candidate pilot when ready. Keep publishing paused until the checks are satisfactory and the maintainer explicitly resumes release work.
