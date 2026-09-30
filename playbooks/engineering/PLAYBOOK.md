# Engineering Playbook

The source of truth for the shared process. Other companion files add context or invoke a phase; they never redefine it.

Eight phases, in order. Rare paths — [SAFETY.md](SAFETY.md), [LOOPS.md](LOOPS.md) — are opened only when a phase says so.

## 1. Understand

State the requested outcome, the users and primary flow, the constraints and assumptions, the acceptance criteria, and what is explicitly out of scope. The time budget is an input the user must state; do not assume it. For an existing codebase, also identify the stack, runtime, entry points, data flow, conventions, and test command before changing code.

## 2. Scope

Choose the smallest complete slice that fits the remaining time budget and crosses the riskiest part of the problem. A small slice that routes around the hard part proves nothing. Identify critical edge cases; defer everything the acceptance criteria do not require. Prefer one working vertical flow over several incomplete layers.

If one unknown could invalidate the approach, resolve it with a timeboxed spike before building. Uncertainty found early is free; the same uncertainty late leaves no room to react.

## 3. Check Repository Safety

Treat a repository as `untrusted` unless its origin and expected contents are known. Complete this before installing dependencies or executing repository code.

Classify it, inspect it read-only, then either isolate it or stop with the stop condition in [SAFETY.md](SAFETY.md). Open that file only when the repository is genuinely untrusted. A repository you were handed and know needs this gate, not the matrix.

## 4. Design

Choose the simplest structure that satisfies the flow. Decide where validation, business rules, persistence, and error handling live, and define the data flow and each boundary's owner. A technology-specific skill covers only implementation details that depend on the stack; resolve one per [skills/README.md](../skills/README.md), and note that a skill never redefines this playbook.

## 5. Implement

Make the smallest coherent change, preserve local conventions, and complete one vertical slice before expanding scope. Handle expected errors and important edge cases where they occur.

## 6. Validate

Start with the cheapest check that could disprove the implementation, then the narrowest relevant tests, then regression coverage. Prioritize: critical business behavior, failure paths and validation, important edge cases, integration boundaries, the primary user journey.

Use the existing framework and commands. Assert behavior, not implementation details. If checks keep failing, escalate per [LOOPS.md](LOOPS.md) rather than retrying.

## 7. Debug When Needed

Follow `symptom -> reproduce -> observe -> hypothesis -> evidence -> root cause -> fix -> regression test`.

Do not change code before reproducing. A failed hypothesis means the hypothesis was wrong, not that the fix needs another try; escalate the level of the question instead, and stop after the ladder in [LOOPS.md](LOOPS.md). Explain what broke, why, how the root cause was proven, and how regression is prevented.

## 8. Review

Review in impact order: correctness, business logic, edge cases, error handling, data consistency, security, performance, maintainability, accessibility where relevant, missing tests.

### Must fix

Issues that make the implementation incorrect or unreliable.

### Should fix

Important improvements if time permits.

### Could improve

Non-critical. Should not distract from completing the exercise.

Finish with what changed, what was verified, what remains risky, and the next improvement.
