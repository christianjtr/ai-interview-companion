# Tracer bullet

Suggestion. Feature × existing, or design (named, not built). Does not redefine playbook phases 4 or 5.

A defensible first move is one narrow path across the **riskiest architectural boundary** already in the system — or, for design, the boundary you would cross first.

In an existing codebase that means a surgical change in local style, not a redesign. Find the extension point, cross the seam that could invalidate the approach, and leave the rest. In a design exercise the same move is a sentence: the contract, the data flow, what breaks at that boundary. Phases 1–4; do not implement the bullet.

Say it out loud:

> "The risky boundary is X. I'll put one path across it before anything else."

You can pick a different first move. If you do, name why.
