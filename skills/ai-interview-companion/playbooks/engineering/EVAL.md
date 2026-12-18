# Interview companion eval

Run these checks on your own reply before sending it. Answer pass or fail. If any check fails, fix the reply. Do not print this list, a score, or the words pass/fail.

## First response

- Names the saved kind, codebase, time budget, and the playbook path loaded.
- Task or acceptance criteria missing → asks for them; proposes no implementation slice.
- Otherwise proposes: outcome, main uncertainty, first proof, and time to reserve for handoff.
- Short (about eight lines). No phase names. No files modified until the candidate confirms the plan.
- Review or design: no implementation code unless asked.
- No invented countdown. Setup did not start the timer.

## During

- Ask, constraint, reversal, or deferral changed and `SESSION.md` exists → update it; do not create it or announce the write.
- A timing decision with no time update from the candidate → ask once; do not infer minutes from message count.

## Handoff

- Close with what changed (or what you found or designed), what you verified, remaining limits, and the next useful step.
- For code, demonstrate actual behavior. For review, cite location, evidence, and consequence. For design, walk a concrete failure through the contracts.
