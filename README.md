# Interview Companion

A companion for time-boxed technical exercises, especially those where the interviewer asks you to use AI in front of them. It channels how you work — read in order, cited by name, never run.

**What it is:** a documented set of rules. Technology-agnostic: it assumes no language, framework, or tool. **What it is not:** a program, a deliverable, or a score of AI output. Nothing in this directory executes. You lead; the agent accelerates. Suggestions, not enforcement.

If the work is not this repository, enable the companion first — [DEPLOY.md](DEPLOY.md).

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

Explore and plan are read-only, so a wrong direction costs a paragraph instead of an hour. The whole sequence assumes you are **building something** — see the matrix if you are not.

Two things open only when they are needed, and both are rare paths: `SAFETY.md` if the repository is untrusted, `LOOPS.md` once attempts stop converging.

## Which exercise is this?

Two axes, not one list. **Kind** chooses the phases. **Codebase** chooses how you enter.

```
  kind × codebase          greenfield                         existing

  feature                  8 phases, vertical slice           8 phases, extension point
  bug                      reproduce first (rare)             recon + failing check first
  review                   unusual                            REVIEW only, SAFETY first
  design                   phases 1–4, slice is the design    phases 1–4, do not build
```

Treat the slice as a hypothesis — the cheapest check that could disprove it. For a bug, that check is the reproduction.

Picking the wrong cell is the most common way to waste a time box. Full reasoning in [STRATEGY.md](STRATEGY.md).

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

No code in the first sixth. The last column is the one people get wrong: build to the buzzer and there is nothing to show, and you cannot assess what you were never shown working.

## The files

| File | What it is for |
|---|---|
| [AGENTS.md](AGENTS.md) | Always loaded. Role, preflight, what is evaluated, technology, time, communication. |
| [STRATEGY.md](STRATEGY.md) | Judgment before the timer: the stance, the budget, two axes, first move, what to avoid. |
| [engineering/PLAYBOOK.md](engineering/PLAYBOOK.md) | **The source of truth.** Eight phases, in order. Outranks every other file. |
| [workflows/greenfield.md](workflows/greenfield.md) | New project: outcome, product shape, minimum architecture, first vertical slice. |
| [workflows/existing-codebase.md](workflows/existing-codebase.md) | Existing repository: read before changing, classify origin, find the extension point. |
| [prompts/](prompts/) | One focused action per phase: explore, plan, implement, test, debug, review. |
| [skills/README.md](skills/README.md) | Resolving stack-specific skills per project, and vetting a third-party one. |
| [engineering/SAFETY.md](engineering/SAFETY.md) | Rare path. Repository trust and the precaution matrix by type. |
| [engineering/LOOPS.md](engineering/LOOPS.md) | Rare path. The escalation ladder when attempts stop converging. |
| [DEPLOY.md](DEPLOY.md) | Rare path. Enabling the companion in a repository it does not live in. |

## Before you start

If this directory is not the exercise, [enable the companion](DEPLOY.md) first.

Then pick the kind:

**Feature**

1. [Choose a workflow](workflows/greenfield.md) — greenfield or existing codebase.
2. [Explore](prompts/explore.md) — read-only. Get the time budget before anything else.
3. [Plan](prompts/plan.md) — read-only. The slice that crosses the riskiest part.
4. [Implement](prompts/implement.md) — complete one vertical slice before expanding scope.
5. [Validate](prompts/test.md) — the cheapest check that could disprove it, then coverage gaps.
6. [Debug](prompts/debug.md) — only when something fails, not a phase of its own.
7. [Review](prompts/review.md), then explain it.

**Bug** — [Explore](prompts/explore.md), then the failing check, then [Validate](prompts/test.md). Reproduction is the first deliverable.

**Review** — [SAFETY.md](engineering/SAFETY.md) first if the repository is untrusted, then [Review](prompts/review.md) only.

**Design** — [Explore](prompts/explore.md) and [Plan](prompts/plan.md). Phases 1–4; the slice is the design. Do not build it.
