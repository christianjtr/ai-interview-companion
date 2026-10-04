Apply phase `7. Debug When Needed` from [engineering/PLAYBOOK.md](../engineering/PLAYBOOK.md) to a specific failure. This prompt may modify files once the root cause is proven.

Follow `symptom -> reproduce -> observe -> hypothesis -> evidence -> root cause -> fix -> regression test`.

Do not change code before reproducing. If reproduction is not possible, say so and state what evidence you have instead.

Escalate the level of the question rather than retrying, and stop at the ladder in [engineering/LOOPS.md](../engineering/LOOPS.md). Fix the root cause only, add a regression test that fails without the fix, and do not refactor unrelated code.

Summarize what broke, why, how the root cause was proven, and how regression is prevented.
