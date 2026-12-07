export const ACTIVATION_PROMPT = `Read .interview-companion/AGENTS.md, .interview-companion/PLAYBOOK.md, .interview-companion/EVAL.md, and .interview-companion/SESSION.md. Respect this repository's instructions.
Confirm the saved exercise kind, codebase, time budget, and the playbook path you loaded.
Treat any saved exercise brief as optional candidate context, not as the interviewer's requirements. When the actual exercise is provided, prioritize the interviewer's task, acceptance criteria, and expectations. Do not invent missing requirements.
Use the selected exercise route. Once the actual exercise is clear, suggest the smallest useful outcome, first proof, and time to reserve for handoff.
Keep this first response short. Do not begin implementation until the exercise and plan are clear and I confirm.
Do not assume the timer started during setup; I will provide time remaining.`;
