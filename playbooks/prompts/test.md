Apply phase `6. Validate` from [engineering/PLAYBOOK.md](../engineering/PLAYBOOK.md) from a testing perspective. This prompt may modify files to add the highest-value missing tests. Use the stack's testing skill when one exists, per [skills/README.md](../skills/README.md).

Identify: missing critical tests, failure paths, edge cases, integration boundaries, and potential flaky tests.

Then implement only the highest-value missing tests, starting with the cheapest focused check and preserving existing test conventions.

If the suite has more failures than before your change, revert immediately and then diagnose, per [engineering/LOOPS.md](../engineering/LOOPS.md).
