export type Kind = 'feature' | 'bug' | 'review' | 'design';

export function activationPrompt(kind: Kind, timebox: string, hasSession: boolean): string {
    const route: Record<Kind, string> = {
        feature: 'Prove one small, complete behavior through the riskiest boundary.',
        bug: 'Reproduce the bug before proposing a fix; then check the regression.',
        review: 'Report prioritized findings with evidence; do not implement fixes unless asked.',
        design: 'Describe a concrete flow, its contracts, and a failure case; do not implement unless asked.',
    };
    const session = hasSession
        ? 'Read .ai-interview-companion/SESSION.md first. Preserve its notes and update only that existing file as decisions change.'
        : 'Keep session notes in this conversation; do not create a session file. Make task changes normally in the exercise.';

    return `Use AI only if this interview permits it. Respect this repository's instructions and do not run untrusted code before inspecting it.
Exercise: ${kind}. Time budget: ${timebox}. Setup did not start the timer; I will provide time remaining.
Use the exercise kind and time budget printed here, even if saved setup notes differ.
${session}
Ask for the actual task, acceptance criteria, and constraints if missing. Do not invent requirements.
Keep the first response short.
Route: ${route[kind]}
Fit the work to the time budget. Propose the outcome, main uncertainty, first proof, and handoff time. Wait for my confirmation before implementation.
Close with what changed, what you verified, remaining limits, and the next step.`;
}
