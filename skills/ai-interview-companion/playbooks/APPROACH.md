# Approach

Interview Companion is a lightweight harness for AI-assisted coding interviews.

It sits between the interview exercise and the coding agent you already use. It prepares the relevant context, guidance, and session state so the agent can work with the constraints of a time-boxed interview without taking control of the process.

## The model

```text
Interviewer task
      │
      ▼
Candidate
      │
      ├── context
      ├── decisions
      └── time remaining
      │
      ▼
Interview Companion
      │
      ├── exercise route
      ├── engineering playbook
      ├── session state
      └── activation context
      │
      ▼
Existing coding agent
      │
      ├── reasoning
      ├── tools
      └── implementation
      │
      ▼
Working result + evidence + handoff
```

The companion does not replace the agent. It gives the agent a clearer operating context for the specific exercise.

## What the companion provides

### Context

The CLI prepares a small, self-contained set of Markdown files under `.ai-interview-companion/`.

This includes the engineering playbook, `EVAL.md` self-check, safety and loop references, stack-skill guidance, the selected exercise context, and session state. Optional workflows and prompts remain in the source repo and delivery skill; the CLI does not copy them into the exercise directory.

Installing files is not the same as loading them. `EVAL.md` is a self-check for the agent, not a gate the CLI runs.

### Process

The Playbook provides a reusable engineering process with different routes for:

- Feature work
- Bug fixing
- Code review
- Design exercises

The process emphasizes scope, risk, evidence, validation, and handoff rather than prescribing a particular architecture or technology.

### State

`SESSION.md` gives the companion a place to remember decisions made during the interview.

It can record:

- the selected exercise and codebase type
- the time budget and time updates
- important constraints
- reversals and decisions
- deferred work
- useful evidence

This keeps session context available without requiring the candidate to reconstruct it after every interaction.

## What the companion does not provide

The companion is deliberately not:

- a coding agent
- a replacement for the candidate's judgment
- a mandatory sequence of delays or checkpoints
- a background timer
- a dependency on a specific model or coding-agent product (the CLI path stays agnostic; the optional delivery skill only helps agents that load skills)
- a collection of technology-specific skills by default
- proof that candidates perform better (the candidate pilot has not run)

The interviewer remains the source of truth for the task and its acceptance criteria.

## The authority model

The agent proposes. The candidate decides.

The companion should make good decisions easier under time pressure, not make the process slower or more bureaucratic.

That means:

```text
Interviewer requirements
        ↓
Candidate judgment
        ↓
Agent suggestions
        ↓
Implementation and evidence
```

The agent may suggest a smaller slice, a first proof, a risk to investigate, or a useful validation step. The candidate remains responsible for accepting, challenging, changing, or rejecting those suggestions.

## Harness, workflow, and skill

These concepts have different roles.

### Harness

The **harness** is the overall environment around the agent: context, process, session state, activation, and repository preparation.

That is what Interview Companion primarily is.

### Workflow

A **workflow** describes how to approach a particular class of task.

For example, a feature and a bug should not follow exactly the same route. The companion selects the appropriate route from the Playbook.

### Skill

A **stack skill** adds technology-specific knowledge when it is actually needed. The companion ships none. `playbooks/skills/README.md` is the contract for those.

The optional **delivery skill** (`skills/ai-interview-companion/`) is a second way to load this harness in agents that support skills. It does not replace the CLI, and it is not a stack skill.

A skill can refine how the agent loads or implements; it does not redefine the shared engineering process.

## Why keep it lightweight?

A coding interview already has a strong constraint: limited time.

Adding more layers, agents, tools, or automation can easily create another problem to manage.

The companion therefore prefers:

- a small CLI
- plain Markdown for guidance and state
- the candidate's existing coding agent
- explicit activation instead of hidden context
- suggestions instead of enforced checkpoints
- simple heuristics instead of unnecessary abstractions

The goal is not to slow the agent down.

The goal is to help the candidate decide **what is worth doing, what is worth proving, and what is worth explaining** before the time runs out.

## The core principle

> **You lead. The agent accelerates.**

The companion exists to support that relationship, not to replace it.
