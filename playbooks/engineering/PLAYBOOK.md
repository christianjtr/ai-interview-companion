# Engineering Playbook

The source of truth for the shared process. Other companion files add context or invoke a phase; they never redefine it.

Eight reusable phases. Use the route below for the selected exercise, rather than running every phase for every task. Rare paths — [SAFETY.md](SAFETY.md), [LOOPS.md](LOOPS.md) — are opened only when needed. Before sending a reply, check [EVAL.md](EVAL.md); do not print the checklist.

## Choose the exercise route

The candidate's task, acceptance criteria, allowed AI usage, and interviewer expectations determine the outcome. These routes are defaults; adapt them when the exercise calls for something different.

| Kind | Route | First useful evidence |
| --- | --- | --- |
| Feature | Understand → Scope → Safety → Design → Implement → Validate → Review; Debug when needed | A small complete behavior crossing the riskiest boundary. |
| Bug | Understand → Scope → Safety → reproduce using Debug → Implement the fix → Validate → Review | The cheapest reliable reproduction; a test, request, command, or observed behavior. |
| Review | Understand the requested review scope → Safety before execution → Review | A prioritized finding with a location, evidence, and consequence. Do not implement fixes unless asked. |
| Design | Understand → Scope → Safety if inspecting a repository → Design → explain and challenge the design | A concrete flow, contracts, and a failure scenario. Do not implement unless asked. |

For an **existing codebase**, trace the relevant flow, identify conventions and test commands, and establish the baseline before changing behavior. Extend the smallest suitable boundary. If a change calls for a commit, follow the repository's documented convention or recent history.

For **greenfield**, choose a familiar stack only if none is prescribed and prove one real flow — input → core logic → persistence → output, as applicable — before adding layers. Skip repository work when a design exercise has no repository.

## Start with a short, task-specific plan

Read the session's kind and budget only when its file is ignored and untracked. If either is missing, ask once. Ask for the task and acceptance criteria if missing. Identify existing/greenfield context from the repository only when it changes the approach. Confirm whether success means full completion, a thin end-to-end slice, or depth in one area; do not assume incomplete work is acceptable.

Suggest the smallest useful outcome, the main uncertainty, the first check that could disprove the approach, and time to reserve for handoff. Name one important deferral or alternative only if relevant. Confirm the plan with the candidate before implementation. Keep the first response short; the candidate does not need to learn the phase names.

## In the room

Defaults; the interviewer and acceptance criteria win.

The agent proposes; the candidate decides. Challenge a wrong suggestion out loud. Speak at decisions — slice, reversal, deferral — not at every edit. Do not pick the easy path if it avoids the main uncertainty. If the requested scope exceeds the timebox, agree on a demonstrable slice; do not assume that leaving work unfinished is the grade.

Close with what changed (or what you found or designed), what you verified, what remains limited, and the next useful step. For code, demonstrate the actual behavior.

## Adapt the budget

For an ambiguous feature, a starting allocation is 15% clarify, 10% frame, 45% build, 10% final validation, and 20% handoff. This is a proposal, not a waiting period: move on as soon as the goal and approach are clear, and validate throughout implementation.

- **Bug:** reproduce early; spend most of the working time diagnosing, fixing, and checking regression rather than framing architecture.
- **Review:** spend working time gathering evidence and prioritizing findings; handoff explains the most consequential ones.
- **Design:** spend working time exploring constraints, contracts, and trade-offs; handoff walks a concrete scenario through the design.
- Agree on the handoff window with the interviewer. Resize it for short exercises or an already-scheduled walkthrough. Re-scope explicitly when time changes.
- Setup does not start a clock. Use the candidate's reported time remaining, recorded in `SESSION.md` when present. Do not infer elapsed time from message counts, tool calls, or installation time. If no update is available when a timing decision matters, ask briefly; do not report an invented countdown.

Prioritize required behavior and the riskiest uncertainty. If the full task fits, complete it. If it does not, agree on a reduced scope. Favor high-impact, low-effort checks; optional polish comes after the required behavior is proven. A working result plus a clear account of limitations is preferable to several unfinished layers.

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
