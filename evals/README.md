# First-response evals

Three fixtures, three delivery conditions (skill, CLI, baseline prompt), deterministic checks only. This does not measure whether a candidate would pass the interview.

```bash
pnpm run eval
```

Default: a **stub agent** with canned replies. A stub pass only proves the runner and grader wiring. It is not evidence that a real model follows the harness.

Live model:

```bash
pnpm run eval:live
# or
EVAL_AGENT="claude -p" pnpm run eval
```

CI does not run a live eval.

Checks (see `grade.ts`): git status only shows harness paths, length cap, kind and budget named, review has no code fence, missing-task asks instead of inventing a slice.
