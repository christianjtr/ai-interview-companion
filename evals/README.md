# First-response evals

Three fixtures, three delivery conditions (skill, CLI, baseline prompt), deterministic checks only. This does not measure whether a candidate would pass the interview.

```bash
pnpm run eval
```

Default: a **stub agent** with canned replies. A stub pass only proves the runner and grader wiring. It is not evidence that a real model follows the harness. The skill condition copies `skills/ai-interview-companion/` (including `playbooks/`) into `.claude/skills/` of the fixture. Baseline failures do not fail the process; skill or CLI failures do. An agent that does not start is an error, not a failed grade.

Live model:

```bash
pnpm run eval:live
# or
EVAL_AGENT="claude -p" pnpm run eval
```

CI does not run a live eval.

Checks (see `grade.ts`): clean Git status, reply length, expected kind/codebase/timebox, delivery-specific playbook path (none for baseline), review has no code fence, and missing-task asks instead of inventing a slice. The CLI gets setup values from `SESSION.md`; skill and baseline receive the same values in their prompts.
