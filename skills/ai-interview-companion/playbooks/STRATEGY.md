# Time-Boxed Strategy

Optional preparation before the interview. The installed [PLAYBOOK.md](engineering/PLAYBOOK.md) contains the exercise routes, adaptable budget, and first-response guidance needed during the session. This document explains the judgment behind them.

## Agree on success

Some exercises expect a complete solution; others deliberately exceed the available time. Establish which you are facing. If the scope exceeds the budget, agree on a demonstrable slice rather than silently attempting everything or assuming completion does not matter.

Useful questions, when the brief does not already answer them:

| Ask | Why it matters |
| --- | --- |
| Is the goal full completion, a thin end-to-end slice, or deep logic in one area? | Determines what success looks like. |
| How much time should we reserve to walk through the result? | Sets a realistic handoff window. |
| Are there parts you want me to do without AI? | Clarifies how to work together during the assessment. |

Stop clarifying when you can state the required outcome and important constraints. For an obvious bug, this may take a minute. An ambiguous design may deserve much more.

## Choose the first proof

Prefer the smallest useful outcome that crosses the main uncertainty. If concurrency is the risk, exercise concurrent requests. If persistence is the risk, store and retrieve real data. An easy slice that avoids the hard part can produce activity without evidence.

| Exercise | Useful first move |
| --- | --- |
| Feature, greenfield | A [walking skeleton](community/strategies/walking-skeleton.md) through the uncertain boundary. |
| Feature, existing | A [tracer bullet](community/strategies/tracer-bullet.md) through the smallest suitable extension point. |
| Bug | [Reproduce first](community/strategies/reproduce-first.md), using the cheapest reliable failing check. |
| Review | Trace one important behavior and produce an evidenced finding; do not start fixing. |
| Design | Walk a concrete scenario through proposed contracts and challenge a failure case; do not start building. |

If an unknown could invalidate the approach, use a short spike with a stop condition. Mock a boundary when useful, but distinguish evidence about wiring from evidence about the core logic.

## Fit the work to the time

Use the playbook's budget as a starting proposal, then adapt to the task and interviewer. There is no mandatory period without code. Protect an agreed handoff window, but do not insist on a fixed percentage when the interview has a different structure.

Setup is not the start of the interview. Tell the agent when work starts and give it remaining-time updates at useful checkpoints, for example: “20 minutes left; reserve 5 for the walkthrough.” The agent records the update in session scratch. It does not run a background timer.

When sizing the slice, account for your own review, verification, and explanation time—not just generation speed. AI-only, human-in-the-loop, and solo effort can be qualitative comparisons, but they are not measured predictions. If you cannot explain the generated solution, simplify it or investigate it before adding more.

Prioritize acceptance criteria first, then high-impact checks that reduce uncertainty. Defer low-impact, high-effort work explicitly. Quick wins help when they strengthen required behavior, evidence, or the demonstration.

## Keep the approach proportionate

- Choose a familiar stack when the exercise leaves that choice open. Follow an existing repository's conventions.
- Use test-first development when a failing check clarifies the task, especially for bugs. Scale the testing effort to the behavior and evaluation criteria.
- Introduce architectural layers when they solve a concrete problem, not to demonstrate vocabulary.
- Build infrastructure, deployment, or distributed components when they are part of the assessment; otherwise defer unrelated setup.
- Validate throughout the work. A final check is a backstop, not the first time you run the solution.

## Explain the decisions that matter

The agent proposes; you decide. State assumptions, challenge a wrong suggestion, and explain a significant change of direction. Speak at decision points rather than narrating every edit.

A useful sentence when agreeing on reduced scope:

> “I propose proving this flow through the riskiest boundary first, then expanding if time allows.”

Finish with four things: what changed (or what you found/designed), what you verified, remaining limitations, and the next useful step. For code, demonstrate the actual behavior. For review or design, show evidence or walk a concrete scenario.
