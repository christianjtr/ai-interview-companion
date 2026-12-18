# Handoff: local validation before npm release

> Updated 2026-12-18. **Status: local testing pending; publishing is explicitly deferred.**

## Current context

- **Milestone:** Validate the `0.1.0` package and CLI locally before deciding whether to publish.
- **Task:** Run local smoke tests, then continue to the candidate pilot. Do not publish until the maintainer asks.
- **Base:** PR #17 is integrated into `main` at `edd894e`.
- **Branch:** `docs/release/local-testing-handoff`.

## Completed

- The CLI sends only the activation prompt to stdout; its exercise heading, session notice, and paste-ready reminders go to stderr.
- Package version is `0.1.0`; the package includes the built CLI at `dist/main.mjs`.
- README includes the macOS `pbcopy` example and skill-install locations for OpenCode, Claude Code, and Codex.
- Distribution tests pack and install the package locally, then check prompt output, stderr guidance, session handling, and that the exercise repo stays clean.
- `pnpm run verify` passed: 45 tests, typecheck, build, and artifact checks. This run used Node 25.8.2 and pnpm 12.9.1, not the documented Node 24 and pnpm 12.8.1.
- `npm publish --dry-run` showed 34 package files and no `bin` warning. npm did emit `EBADDEVENGINES` warnings because npm was invoked while the project declares pnpm.

No real npm publication or candidate pilot has happened.

## Remaining work

### Local validation

1. Repeat `pnpm install --frozen-lockfile` and `pnpm run verify` with the documented Node 24 and pnpm 12.8.1 toolchain.
2. Do a manual smoke test in a disposable Git repository, using the locally built CLI or a locally packed tarball:
   - Capture stdout and stderr separately. Confirm stdout contains only the prompt and stderr contains the heading, session notice, and both reminders.
   - Pipe stdout to the clipboard and paste it into an agent; confirm no heading or setup notice was copied. The README's `npx ... | pbcopy` command targets macOS and the published package, so use the local build for this pre-publish check.
   - Check the disposable repo for unexpected changes. The CLI may save `.ai-interview-companion/SESSION.md` and add an ignore entry to `.git/info/exclude`; do not test against a repository with valuable uncommitted work.
3. Optionally run `npm pack --dry-run` to inspect the package listing directly. The earlier `npm publish --dry-run` already showed 34 files, and automated tests exercise a local packed install.

### Product evaluation

- Run the candidate pilot from `playbooks/community/PILOT.md` when ready. It has not been run; the protocol calls for 6–10 developers and compares the companion with a baseline. Treat results as directional, not proof of improved hiring outcomes.

### Optional polish

- Consider adding practice exercises by kind and a GIF/asciinema walkthrough. These are nice-to-haves, not blockers for local testing or release.

### Publication — deferred, not authorized for now

When the maintainer explicitly resumes release work:

1. Recheck package-name availability and npm permissions. The last recorded `npm whoami` failed with `ENEEDAUTH`; `npm view ai-interview-companion@0.1.0 version` returned `E404`. These results are historical and should be checked again.
2. After final validation and authorization, authenticate to npm and make the one-time public bootstrap publish of `0.1.0` as described in `CONTRIBUTING.md`.
3. Configure npm Trusted Publisher for GitHub Actions: owner `christianjtr`, repository `ai-interview-companion`, workflow `publish.yml`, with direct publishing allowed.
4. For the first automated release, bump to a new version. Publish a GitHub Release whose tag exactly matches `v<package.json version>`; `publish.yml` verifies the tag and publishes with provenance.

Do not publish `0.1.0`, create a release, or configure external publishing while publication remains deferred.

## Risks and limits

- The latest full verification used newer Node and pnpm versions than the documented development toolchain. Repeat on the pinned versions before release; consumer support is Node 22+.
- The npm `EBADDEVENGINES` warning is non-blocking in the recorded dry run, but makes npm lifecycle output noisy.
- The CLI's clipboard behavior has automated stream-separation coverage, but the real shell/clipboard/agent round trip remains unverified. Only macOS has a clipboard command documented in the README.
- The package's registry availability and npm account authorization are unknown now; the previous `E404` and `ENEEDAUTH` are not current confirmation.
- Session notes are local exercise data. Use disposable repositories and non-sensitive test tasks; do not put credentials or private interview material in them.
- The pilot protocol explicitly is not evidence of hiring outcomes.

## Validation status

| Check | Result | Notes |
|---|---|---|
| `pnpm run verify` | Passed | 45 tests; Node 25.8.2 / pnpm 12.9.1, not the documented versions. |
| `npm publish --dry-run` | Passed | 34 files; no `bin` warning; emitted `EBADDEVENGINES` warnings. No publish occurred. |
| `npm pack --dry-run` | Not run | Optional; the publish dry run and local packed-install test provide related coverage. |
| Manual clipboard / agent smoke test | Not run | Use a disposable repo and local build until a package is published. |
| `npm whoami` | Blocked | Last attempt returned `ENEEDAUTH`. |
| Candidate pilot | Not run | Protocol is in `playbooks/community/PILOT.md`. |

## Git status

- **Branch:** `docs/release/local-testing-handoff`, based on integrated `main` at `edd894e`.
- **At handoff creation:** `HANDOFF.md` was the only untracked task file; the working tree was otherwise clean.
- **Pre-existing user changes:** None at task start.
- **Review:** Pending when this handoff was created; use Git status for the current commit state.
- **Integration:** This handoff change is separate from `main`; the code work described above is already integrated there.

## Recommended next action

Run `pnpm install --frozen-lockfile` and `pnpm run verify` under Node 24 and pnpm 12.8.1; then do the disposable-repository clipboard smoke test. Keep publishing paused until those checks are satisfactory and the maintainer explicitly resumes release work.
