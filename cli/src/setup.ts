export const ACTIVATION_PROMPT = `Read .interview-companion/AGENTS.md, .interview-companion/PLAYBOOK.md,
and .interview-companion/SESSION.md. Respect this repository's instructions.
Confirm the saved kind, codebase, time budget, and the playbook path you loaded.
Use the selected exercise route. If the task or acceptance criteria are missing, ask me.
Then suggest the smallest useful outcome, first proof, and time to reserve for handoff.
Keep this first response short. Wait for my confirmation before implementation.
Do not assume the timer started during setup; I will provide time remaining.`;

/** Bare numbers mean minutes. Accept e.g. 45m, 1.5h, or 1h 30m. */
export function parseTimebox(value: string): number | undefined {
    const input = value.trim().toLowerCase();
    const match = /^(?:(\d+(?:\.\d+)?)h\s*)?(?:(\d+)m?)?$/.exec(input);
    if (!match || (!match[1] && !match[2])) {
        return undefined;
    }
    const minutes = Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
    return Number.isSafeInteger(minutes) && minutes > 0 ? minutes : undefined;
}
