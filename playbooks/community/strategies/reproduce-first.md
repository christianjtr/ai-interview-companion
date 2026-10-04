# Reproduce first

Suggestion. Bug. Does not redefine playbook phase 7.

A defensible first move is a failing check that isolates the bug — before anyone suggests a fix. That check is the first deliverable, not a preliminary. An unreproduced fix is a guess with a passing test on top.

The check is the cheapest one that fails: a unit test if that is what isolates it, an existing assertion, a request, a log line. It does not have to be a new unit test.

Say it out loud:

> "I want a failing check that reproduces this before we touch the code."

You can pick a different first move. If you do, name why.
