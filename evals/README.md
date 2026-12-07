# First-response evals

Three fixtures, three delivery conditions (skill, CLI, baseline prompt), deterministic checks only. This does not measure whether a candidate would pass the interview.

```bash
pnpm run eval
```

Set `EVAL_AGENT` to a command that reads the prompt on stdin and prints the first reply (`claude -p` is used if present). If neither is available, the command exits 2; the scenarios remain valid fixtures.

Checks (see `grade.ts`): git status only shows harness paths, length cap, kind and budget named, review has no code fence, missing-task asks instead of inventing a slice.
