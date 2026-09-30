# Greenfield Workflow

## Goal

Build the smallest production-quality vertical slice that fits the stated time budget.

The shared process, validation priorities, debugging loop, and review format live in [engineering/PLAYBOOK.md](../engineering/PLAYBOOK.md). This workflow is the codebase axis (greenfield); the kind of exercise chooses which phases apply — see the matrix in [README.md](../README.md). This file only adds new-project decisions.

Resolve a technology skill per [skills/README.md](../skills/README.md), only after the stack is chosen. Proceeding without one is acceptable.

Nothing constrains the commit convention, so choose one you can name on request. Conventional Commits is a defensible default, and stating which convention you follow is part of the answer.

## 1. Define the outcome

Identify the users, the primary user journey, functional requirements, important constraints, assumptions, and acceptance criteria. The time budget is an input you must be given — do not assume it. Do not code yet.

## 2. Choose the smallest product shape

Define the MVP, what is explicitly out of scope, and the critical edge cases. Prefer a complete small feature over a large incomplete system.

## 3. Choose the minimum architecture

Define frontend structure, API boundaries, business logic, persistence, validation, error handling, and the testing strategy. Choose the simplest architecture that satisfies the requirements.

## 4. Build the first vertical slice

Implement one complete user flow:

```
input → core logic → persistence → output
```

In a web exercise, input and output usually resolve to UI and API. In a CLI, batch job, or library, they are arguments, files, or a return value. The shape is yours to choose; the requirement decides it.

Get this working before expanding scope. Then complete validation, error handling, tests, accessibility, responsive behavior, and review using the shared playbook and the focused prompts.
