# Interview Engineering Protocol

A practical guide for solving technical exercises in a structured, repeatable, easy-to-explain way. It brings together a process and a set of focused prompts.

**What it is:** a documented set of rules that channels how you work — read in order, cited by name, never run. Technology-agnostic by design: it assumes no language, framework, or tool. **What it is not:** a program. Nothing in this directory executes, and nothing here scores AI output.

## The shape of a session

```
  EXPLORE ──▶ PLAN ──▶ IMPLEMENT ──▶ VALIDATE ──▶ REVIEW ──▶ explain it
  read-only  read-only                   │
                                         │ something broke?
                                         ▼
                                         DEBUG ──▶ escalate
                                                     │
                                                     ▼
                                                  LOOPS.md
                                                     │
                                                     ▼
                                    a documented stop is legitimate
```

Explore and plan are read-only, so a wrong direction costs a paragraph instead of an hour. The whole sequence assumes you are **building something** — see below if you are not.

Two things open only when they are needed, and both are in the protocol as rare paths: `SAFETY.md` if the repository is untrusted, `LOOPS.md` once attempts stop converging.

## Which exercise is this?

```
  what were you given?

    build a feature   ->  all eight phases, DEBUG on failure, REVIEW at the end
    fix a bug         ->  EXPLORE and VALIDATE, then the LOOPS ladder
    review code       ->  REVIEW only, read-only, SAFETY first
    design a system   ->  phases 1-4 only, scope is the work
```

Most of the sequence does not apply to the last three. Picking the wrong row is the most common way to waste a time box.

## What is in context when

```
┌───────────────────────────────────────────────────────────────────┐
│ AGENTS.md         always            rules that never expire       │
│ STRATEGY.md       once, pre-timer   judgment, not process         │
│ prompts/*.md      one per phase     the verb for the moment       │
│ PLAYBOOK.md       the phase itself  the source of truth           │
│ skills/README.md  once per project  stack detail, resolved late   │
└───────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────┐
│ SAFETY.md  /  LOOPS.md  /  DEPLOY.md   │
│ opened only when a phase says so       │
└────────────────────────────────────────┘
```

Only `AGENTS.md` and `PLAYBOOK.md` must always agree with each other. Everything else adds context without authority, and no file ever redefines a phase.

## The budget

A time-boxed exercise is a demonstration, not a task. You will not finish, so the deliverable is a working slice plus a defensible account of every decision.

```
0%        15%      25%                          70%     80%        100%
├───────────┼─────────┼─────────────────────────────┼─────────┼────────────┤
│ clarify   │ frame   │ build                       │ validate│ present    │
```

No code in the first sixth. The last column is the one people get wrong: build to the buzzer and there is nothing to show, and you cannot assess what you were never shown working. Full reasoning in [STRATEGY.md](STRATEGY.md).

## The files

| File | What it is for |
|---|---|
| [AGENTS.md](AGENTS.md) | Always loaded. Role, preflight, what is evaluated, technology, time, communication. |
| [STRATEGY.md](STRATEGY.md) | Judgment before the timer: the stance, the budget, slice selection, what to avoid. |
| [engineering/PLAYBOOK.md](engineering/PLAYBOOK.md) | **The source of truth.** Eight phases, in order. Outranks every other file. |
| [workflows/greenfield.md](workflows/greenfield.md) | New project: outcome, product shape, minimum architecture, first vertical slice. |
| [workflows/existing-codebase.md](workflows/existing-codebase.md) | Existing repository: read before changing, classify origin, find the extension point. |
| [prompts/](prompts/) | One focused action per phase: explore, plan, implement, test, debug, review. |
| [skills/README.md](skills/README.md) | Resolving stack-specific skills per project, and vetting a third-party one. |
| [engineering/SAFETY.md](engineering/SAFETY.md) | Rare path. Repository trust and the precaution matrix by type. |
| [engineering/LOOPS.md](engineering/LOOPS.md) | Rare path. The escalation ladder when attempts stop converging. |
| [DEPLOY.md](DEPLOY.md) | Rare path. Using the protocol in a repository it does not live in. |

## Before you start

1. [Choose a workflow](workflows/greenfield.md) — greenfield or existing codebase.
2. [Explore](prompts/explore.md) — read-only. Get the time budget before anything else.
3. [Plan](prompts/plan.md) — read-only. The slice that crosses the riskiest part.
4. [Implement](prompts/implement.md) — complete one vertical slice before expanding scope.
5. [Validate](prompts/test.md) — the cheapest check that could disprove it, then coverage gaps.
6. [Debug](prompts/debug.md) — only when something fails, not a phase of its own.
7. [Review](prompts/review.md), then explain it.

To use this against another repository, see [DEPLOY.md](DEPLOY.md).
