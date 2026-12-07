# Loops and Backoff

Rare path. Read this when something is failing and attempts are not converging.

The rule behind all three ladders: **failure does not produce the next hypothesis. It produces a wider question.**

A documented stop is a legitimate outcome and a strong one. "I ruled out A, B and C, here is the single next thing I would try" is better evidence than a late, unexplained success.

## Debugging

The loop: `symptom -> reproduce -> observe -> hypothesis -> evidence -> root cause -> fix -> regression test`

| Attempt | Do this |
| --- | --- |
| 1 | Act on the current hypothesis. |
| 2 | Re-observe with new evidence. Never re-run the same thing. |
| 3 | Change the level: component → caller → shared dependency → an assumption you have not questioned. |
| 4 | Re-read the requirement. Is the report true? Is the test asserting the right behavior? Is your reproduction reproducing anything? |
| 5+ | **Stop.** |

When the ladder fails, a failed hypothesis means the hypothesis was wrong, not that the fix needs another try.

## Validation

| Symptom | Do this |
| --- | --- |
| A check fails | Read the actual error before editing anything. |
| The same check fails twice for the same reason | The test or the fix is wrong. Retrying is not debugging. |
| The suite has more failures than before your change | **Revert immediately**, then diagnose. |
| Still failing after the ladder | Stop. Report what passes, what fails, and what you know. |

## Polish

If it works and the checks pass, it is done. `Could improve` items are not part of the exercise. Continue polishing only when time remains after the slice is verified and explained.

## Time pressure

The time budget is an explicit input, not an assumption. If a single failure has consumed about a quarter of the remaining budget, stop and record state. Budget the whole slice, not one fix.

If the budget changes mid-exercise, re-scope before continuing. Say what you are dropping, and cut from the bottom of the priority list in phase `6. Validate` — never from correctness.
