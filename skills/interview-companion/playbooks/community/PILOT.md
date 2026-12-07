# Candidate Pilot

## Question

Does the companion improve decisions and demonstrated outcomes enough to justify its setup and process overhead, compared with a simple prompt in the same coding agent?

This is a small usability pilot, not proof that the companion improves hiring outcomes.

## Participants and exercises

- Recruit 6–10 developers who use AI coding agents. Record experience level and familiarity with their agent and the chosen stack.
- Give each person two different but comparably difficult exercises of the same kind, with the same timebox and an explicit definition of success. Include required behavior, important edge cases, allowed AI use, and walkthrough expectations.
- Use their usual agent/model in both sessions. Keep tools and environment comparable and start with fresh agent context and repository state each time.
- Half use the companion first, half the baseline first. Also swap exercise assignments across participants so one condition does not always get the easier exercise. Avoid repeating the exact same task.
- Initially focus on one kind, such as an existing-codebase feature. Test bug, review, and design sessions separately rather than treating all results as equivalent.

## Baseline

For a 45-minute feature exercise, use this prompt with the same task context

> Help me finish this exercise in 45 minutes. Keep the scope small, verify the hardest behavior early, and reserve time for a demonstration. Follow the acceptance criteria and ask me before reducing scope. I will provide time remaining.

Adjust the stated duration and deliverable for the exercise, identically across participants. Provide the same remaining-time checkpoints in both conditions.

## Observe

Measure setup separately from timed work. Record any assistance the facilitator provides; avoid rescuing only one condition.

| Measure               | Record                                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup friction        | Minutes to a ready agent; confusing steps; facilitator interventions; whether the saved kind and budget loaded correctly.                       |
| First useful evidence | Minutes to verified behavior, a reliable reproduction, an evidenced finding, or a concrete design scenario, depending on kind.                  |
| Required outcome      | Acceptance criteria met, missed, or explicitly renegotiated; important correctness failures.                                                    |
| Explanation           | Can the candidate explain the main decision, evidence, and limitation without the agent answering for them?                                     |
| Process overhead      | Repeated instructions, irrelevant phases, unnecessary waiting, and corrections to companion guidance.                                           |
| Reuse                 | After both sessions, which setup would the candidate choose for another exercise, and why? If possible, observe that choice on a later session. |

For explanation, use the same simple rubric in both conditions: **0** cannot explain, **1** partial account with prompting, **2** clear decision, evidence, and limitation. Have a reviewer assess artifacts without condition labels when practical; live observations cannot be fully blinded.

## Session record

```text
Participant / experience:
Exercise / kind / acceptance criteria:
Condition / order / agent and model:
Setup minutes / assistance:
Time to first evidence:
Required criteria met / missed / renegotiated:
Explanation (0–2) and supporting observation:
Unnecessary process or corrections:
Candidate preference and reason:
Observed later reuse (if available):
```

Avoid collecting private employer exercises or credentials. Use sample tasks and get participants' permission before retaining recordings or transcripts.

## Decide what to change

Before running the pilot, record practical success criteria. One simple starting threshold is: at least two-thirds of participants complete setup in under two minutes without help; no more participants miss required criteria with the companion than with the baseline; and more than half prefer the companion, citing lower effort or better decisions. These are directional thresholds for this small pilot, not statistical proof.

Look at within-person differences and observations, not just averages. Treat results as directional: a small sample and imperfectly matched exercises cannot establish a general performance effect.

- Fix activation failures before interpreting outcomes as a strategy problem.
- Simplify guidance that repeatedly needs correction or delays useful work.
- Preserve guidance that produces concrete improvements over the baseline.
- If the short baseline works just as well with less friction, reduce the companion to the parts that add observable value.

Record results and the next hypothesis separately from this protocol. Do not present the pilot plan as completed validation.
