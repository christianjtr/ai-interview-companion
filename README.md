# Interview Companion

> You lead. The agent accelerates. Suggestions, not a gate.

A companion for time-boxed interviews with AI in the room.
Kind × timebox → session guidance. You keep the last word.

## Why

In a time-boxed, monitored interview, raw AI speed is a trap. Without process discipline, AI agents default to over-engineering, generating complete solutions that break silently or consume your entire timebox. 

```
  scenario (the interview)       without                     with

  timed exercise (e.g., 45m),    build to the buzzer         one thin, proven slice
  AI on, watched.                nothing to demonstrate      + clear trade-offs to present
```

You will not finish. This is not the deliverable. If this directory is not the exercise, [enable the companion](playbooks/DEPLOY.md) first.

## What it is

```
  is                            is not

  16 markdown files             a program / a score
  technology-agnostic           a stack, a harness, the PR
  companion in the exercise     the company's AGENTS.md
```

> [!IMPORTANT]
> **Human Authority Principle**
> 
> Nothing in this repository executes automatically. `You` and `your agent` maintain final authority and the last word.


## Which exercise is this?

Not all technical interviews follow the same execution path. This matrix maps the problem along two primary axes:

* **Kind** (What is the objective?): Determines which phase sequence to execute.
* **Codebase** (Where are you building?): Determines your initial entry point and safety strategy.

```
  kind × codebase          greenfield                         existing

  feature                  8 phases, vertical slice           8 phases, extension point
  bug                      reproduce first (rare)             recon + failing check first
  review                   unusual                            REVIEW only, SAFETY first
  design                   phases 1–4, slice is the design    phases 1–4, do not build
```

Treat the slice as a hypothesis — the cheapest check that could disprove it. For a bug, that check is the reproduction. Full reasoning in [STRATEGY.md](playbooks/STRATEGY.md).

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

> [!TIP]
> **Key Session Rules**
> * **Read-only phases**: `EXPLORE` and `PLAN` must remain read-only. Do not write or generate implementation code until you enter `IMPLEMENT`.
> * **Escalation path**: When stuck in a bug or failing test, transition to `DEBUG`. If unresolved within 2 attempts, consult [LOOPS.md](playbooks/engineering/LOOPS.md) to document trade-offs. Stopping with documented reasoning is a valid Senior deliverable.

## Start

Select your entry point based on the target repository and the exercise type:

```
  not this repo? ──▶ DEPLOY.md

  kind?

    feature ──▶ workflow ──▶ explore → plan → implement → validate → review
    bug     ──▶ explore ──▶ failing check ──▶ validate
    review  ──▶ SAFETY? ──▶ review only
    design  ──▶ explore → plan     (don't build)
```

> [!NOTE]
> **Workflow Quick Reference**
> 
> * `Deployment`: [DEPLOY.md](playbooks/DEPLOY.md)
> * `Workflows`: [greenfield](playbooks/workflows/greenfield.md) · [existing codebase](playbooks/workflows/existing-codebase.md)
> * `Phases`: [explore](playbooks/prompts/explore.md) · [plan](playbooks/prompts/plan.md) · [implement](playbooks/prompts/implement.md) · [validate](playbooks/prompts/test.md) · [debug](playbooks/prompts/debug.md) · [review](playbooks/prompts/review.md)
> * `Guardrails`: [SAFETY](playbooks/engineering/SAFETY.md)

## The budget

```
0%        15%      25%                          70%     80%        100%
├───────────┼─────────┼─────────────────────────────┼─────────┼────────────┤
│ clarify   │ frame   │ build                       │ validate│ present    │
```

> [!TIP]
> **Timebox Allocation Strategy**
> 
> * **No code in the first sixth (0%–25%)**: Spend the initial phase clarifying constraints and framing the architecture before generating any code.
> * **Protect the presentation window (80%–100%)**: The final 20% reserved for demonstrating working software and discussing trade-offs must remain non-negotiable, regardless of code completion status.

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

Only `AGENTS.md` and `PLAYBOOK.md` must always agree with each other. No file redefines a phase.
