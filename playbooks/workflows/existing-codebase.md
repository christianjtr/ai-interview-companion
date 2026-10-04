# Existing Codebase Workflow

## Rule

Do not redesign the application before understanding it. Preserve existing conventions and avoid unrelated refactoring.

The shared phases, exercise routes, safety rules, validation priorities, debugging loop, and review format live in [engineering/PLAYBOOK.md](../engineering/PLAYBOOK.md). This workflow only adds what is specific to an existing repository. Use the route for the selected kind before applying implementation steps.

## 1. Reconnaissance

Start from the requested behavior. Trace only far enough to identify its relevant entry point, data flow, conventions, and useful test command. Use the README, manifest, tests, API, or data layer when they help answer those questions; broaden inspection when evidence points beyond the immediate path.

If the task calls for a commit, check the repository's contribution guidance or recent history first and follow its convention.

## 2. Safety gate

Complete the repository safety check before installing dependencies, starting the application, or running repository-provided tests.

For an external or unknown repository: classify it `untrusted`, inspect it read-only, apply the precautions for its type, remove secrets from the environment, prepare disposable and non-privileged execution with limited network, run only the smallest required command, and record the isolation limits.

That detail is in [engineering/SAFETY.md](../engineering/SAFETY.md) — read it only when the repository is genuinely untrusted. A repository you were handed and know needs this gate, not the matrix. If it cannot be trusted or safely isolated, stop at read-only analysis and report the stop condition.

## 3. Establish the baseline

After the gate and before changing code, establish only the baseline needed for this task: install dependencies if necessary, and run the relevant application flow or focused checks. Expand to broader tests when the change or initial results warrant it.

## 4. Trace the requested behavior

Trace the requested behavior through whichever layers it uses. For a web flow, that might be:

```
UI → state/data fetching → API → business logic → persistence → response
```

For a CLI, library, or other project, follow its corresponding entry point and data flow instead. Identify the smallest appropriate extension point.

## Skills

Activate a technology skill only after identifying the stack, and resolve it per [skills/README.md](../skills/README.md). Repository conventions take priority over any skill.
