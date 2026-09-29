# Existing Codebase Workflow

## Rule

Do not redesign the application before understanding it. Preserve existing conventions and avoid unrelated refactoring.

The shared phases, safety rules, validation priorities, debugging loop, and review format live in [engineering/PLAYBOOK.md](../engineering/PLAYBOOK.md). This workflow is the codebase axis (existing); the kind of exercise chooses which phases apply — see the matrix in [README.md](../README.md). This file only adds what is specific to an existing repository.

## 1. Reconnaissance

Inspect the README, manifest, project structure, entry points, configuration, existing tests, API layer, and data layer. Determine the framework, runtime, architecture, data flow, testing strategy, and conventions.

If the repository commits, check its history before your first commit — `git log --oneline -20`, any `CONTRIBUTING.md`, a commit template — and match what you find. Matching costs nothing; a mismatched history is visible in the diff.

## 2. Safety gate

Complete the repository safety check before installing dependencies, starting the application, or running repository-provided tests.

For an external or unknown repository: classify it `untrusted`, inspect it read-only, apply the precautions for its type, remove secrets from the environment, prepare disposable and non-privileged execution with limited network, run only the smallest required command, and record the isolation limits.

That detail is in [engineering/SAFETY.md](../engineering/SAFETY.md) — read it only when the repository is genuinely untrusted. A repository you were handed and know needs this gate, not the matrix. If it cannot be trusted or safely isolated, stop at read-only analysis and report the stop condition.

## 3. Establish the baseline

After the gate and before changing code: install dependencies if necessary, run the application, run the existing tests, and reproduce the relevant flow.

## 4. Trace the requested behavior

Follow the feature through:

```
UI → state/data fetching → API → business logic → persistence → response
```

Identify the smallest appropriate extension point.

## Skills

Activate a technology skill only after identifying the stack, and resolve it per [skills/README.md](../skills/README.md). Repository conventions take priority over any skill.
