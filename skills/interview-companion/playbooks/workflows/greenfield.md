# Greenfield Workflow

## Goal

Build the smallest complete vertical slice that fits the stated time budget.

The shared phases, exercise routes, validation priorities, debugging loop, and review format live in [engineering/PLAYBOOK.md](../engineering/PLAYBOOK.md). This workflow only adds new-project decisions. Use the route for the selected kind before applying implementation steps.

Resolve a technology skill per [skills/README.md](../skills/README.md), only after the stack is chosen. Proceeding without one is acceptable.

## 1. Define the outcome

Use the brief to identify the outcome and acceptance criteria. Ask only about unknowns that could change the first useful slice or how to verify it; do not turn setup into broad requirements discovery. The time budget is an input you must be given — do not assume it.

## 2. Choose the smallest product shape

Choose the smallest complete slice that fits the task and time budget, including only the edge cases needed to make it useful and verifiable. Prefer a complete small feature over a large incomplete system.

## 3. Choose the minimum architecture

Decide only the structure and boundaries needed for that slice. Let the requirement determine whether it needs a UI, API, persistence, or other layers; choose the simplest architecture that satisfies it.

## 4. Build the first vertical slice

Implement one complete user flow:

```
input → core logic → persistence → output
```

In a web exercise, input and output usually resolve to UI and API. In a CLI, batch job, or library, they are arguments, files, or a return value. The shape is yours to choose; the requirement decides it.

Get this working before expanding scope. Then validate and review it using the shared playbook and focused prompts. Add relevant error handling, tests, accessibility, or responsive behavior as the task and product require.
