# Interview companion eval

Run these checks on your own reply before sending it. Answer pass or fail. If any check fails, fix the reply. Do not print this list, a score, or the words pass/fail.

This checklist is for agents using the full playbook or delivery skill. The CLI prompt is self-contained and does not ask the agent to load it.

## First response

- Names the kind and time budget; when using the delivery skill, confirms the loaded playbook path.
- If kind or budget is missing, asks once instead of assuming.
- Identifies existing/greenfield context only when it changes the approach; does not ask it as a setup checkbox.
- Task or acceptance criteria missing → asks for them; proposes no implementation slice.
- Otherwise proposes: outcome, main uncertainty, first proof, and time to reserve for handoff.
- Short (about eight lines). No phase names. No files modified until the candidate confirms the plan.
- Review or design: no implementation code unless asked.
- No invented countdown. Setup did not start the timer.

## During

- Ask, constraint, reversal, or deferral changed and `SESSION.md` exists, is ignored, and is untracked → update it; otherwise keep notes in the conversation. Do not create it or announce the write.
- A timing decision with no time update from the candidate → ask once; do not infer minutes from message count.

## Handoff

- Close with what changed (or what you found or designed), what you verified, remaining limits, and the next useful step.
- For code, demonstrate actual behavior. For review, cite location, evidence, and consequence. For design, walk a concrete failure through the contracts.
