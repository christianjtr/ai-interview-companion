# Time-Boxed Strategy

Read this before the timer starts. It is judgment, not process — [PLAYBOOK.md](engineering/PLAYBOOK.md) still governs how the work is done.

## The stance

You are not going to finish. A 45-minute exercise against 4 hours of work is a demonstration, not a task.

The deliverable is a working slice plus a defensible account of every decision. Completion is not the goal and was never achievable. The common failure is spending 30 minutes genuinely trying to finish, panicking, and leaving with nothing you can explain.

Nobody scores how much you built. They score whether you understood the problem, whether your choices were defensible, and how you behaved when something broke.

## The shape of the budget

| Phase | Budget | What happens |
|---|---|---|
| Clarify | 0–15% | No code. Ask until you can *state* done, then stop asking. |
| Frame | 15–25% | Pick the slice, write the architecture in one paragraph, name the riskiest part. |
| Build | 25–70% | The walking skeleton. Talking at decision points, not per action. |
| Validate | 70–80% | Actually run it. Write only the tests that matter. |
| Present | 80–100% | **Stop building.** Run it end to end, write the handoff, rehearse the explanation. |

Cap the clarify block at roughly ten lines. If you cannot state done in ten lines, you are asking the wrong questions.

The last row is the one people get wrong. They build to the buzzer and then have nothing to show. The interviewer is forming their assessment in the final five minutes as much as the first five, and you cannot assess what you were never shown working.

## The three questions

Requirements are left vague on purpose. Asking is the cheapest way to convert them, and the first five minutes is when it is free. Do not start with *how* — start with these:

| Ask | Why it changes what you build |
|---|---|
| How much time should I reserve at the end for us to walk through the design? | Sets your present block. Ask before you commit your build block, not after. |
| Is the goal a thin end-to-end slice, or deep logic in one layer? | Changes *what* the slice is. The first buys integration evidence, the second buys domain depth. |
| Are there parts you want me to write without AI? | Tells you where the interview is actually watching. Cheap to ask, and refusing afterwards looks evasive. |

The second is the one candidates skip, and it is the one that most changes the work. Everything else in this file assumes you know which of those two you are building.

## Choosing the slice

The instinct is *do the easiest part first*. That is usually wrong. An easy slice has no integration risk, so it proves nothing.

Pick the **walking skeleton through the riskiest part of the problem**. If the hard part is concurrency, the slice contains concurrent requests. If it is the data model, it persists real data. A vertical slice exists to de-risk, and the risk lives in one place.

Corollary: **do the risky thing early and on purpose.** Resolve one big unknown in the first third. Uncertainty resolved at minute 10 is free; the same uncertainty at minute 40 has no recovery time.

## Weighting the effort by exercise type

The budget above is the default. These are shifts *within* it, not replacements — the present block never shrinks, and the clarify block never moves.

| Exercise | Spend early | Spend the middle on | Never skip |
|---|---|---|---|
| **Greenfield** | Scaffolding that lets the slice run | The thin path end to end, external services mocked | Proving the seam works |
| **Existing codebase** | Reading, finding the real entry point | One surgical change in local style | The baseline test run, before you touch anything |
| **Bug** | A failing test that reproduces it | The smallest fix that makes it pass | Root cause, or you fixed a coincidence |
| **System design** | Domain boundaries and the contract | Data flow, failure modes, what breaks at scale | Why this shape over the obvious alternative |

Two caveats. **Mock the boundary, not the core** — a mocked slice proves your wiring, not your logic, and the claim you make afterwards should match what you actually ran. And **for a bug, the reproduction is the first deliverable**, not a preliminary: an unreproduced fix is a guess with a passing test on top.

Only pick a row once the exercise type is settled. Choosing a weighting before you know what you are building is how a 45-minute budget gets spent on the wrong thing.

## Choosing the stack

When nothing constrains the choice, pick the option you can explain fluently in 90 seconds — not the best one. Nobody gets credit for a novel database. They get credit for a clean design and a defensible answer to *why this and not the obvious alternative*.

This is the strategy behind the protocol's technology-agnostic rule. A stack you cannot defend is a liability regardless of whether it is technically superior.

## What to avoid in-exercise

- **Full test-driven development.** You spend the budget proving behavior you have not built. Write the test that catches the worst bug; the rest if time permits. Tests are evidence here, not a discipline.
- **Clean architecture, DDD, or hexagonal layering.** Overhead with no payoff at this scale. Put boundaries around the one thing likely to change, not around entities.
- **Microservices, event-driven architecture, CQRS.** Mentally expensive, operationally irrelevant, and a red flag unless the problem demands them.
- **Kubernetes, CI/CD, infrastructure as code.** Never. Mentioning them as next steps shows awareness; building them shows you cannot prioritise.

## Talking about it

Say the name out loud — it is plain vocabulary, not a branded framework:

> "I'm going to build one vertical slice that crosses the riskiest part, and defer the rest."

One sentence, and it frames everything that follows. Deferring scope is a visible decision, not an apology. Silence is what looks bad.
