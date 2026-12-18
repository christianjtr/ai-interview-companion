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

export function practicePrompt(kind: Kind, timebox: string, practiceDirectory: string): string {
    const exercise: Record<Kind, string> = {
        feature: 'Create a small working codebase with passing tests, and a feature request that crosses one real boundary such as validation, persistence, or concurrency.',
        bug: 'Create a small working codebase with passing tests and one realistic planted bug the tests miss. In EXERCISE.md, describe only the user-visible symptom.',
        review: 'Create a small codebase and a proposed change in CHANGE.diff with several issues of different severity, including at least one correctness bug. Ask for a prioritized review.',
        design: 'Write a design problem with users, scale, and constraints.',
    };
    const preparation = kind === 'design'
        ? 'Do not create code or tests. Use a concrete scenario walkthrough and failure case to validate the design.'
        : "Use only the language's standard library and built-in test tools, so the exercise runs offline without installs.";
    const exerciseFile = kind === 'design'
        ? 'Write EXERCISE.md with the task, users, scale, constraints, acceptance criteria, and a scenario walkthrough with a failure case.'
        : 'Write EXERCISE.md with the task, acceptance criteria, constraints, and the command that runs the checks.';

    return `Practice mode: act as the interviewer and create a practice exercise. I will solve it in a separate agent session.
Exercise: ${kind}. Time budget: ${timebox}.
Ask once for my preferred language and experience level if I have not said them.
Work only in the new practice folder at ${JSON.stringify(practiceDirectory)}. Do not modify anything outside it. If you cannot access this exact folder, stop and ask.
${preparation}
${exercise[kind]}
Size the required part so a candidate using an AI agent can finish it in about two-thirds of the time budget.
${exerciseFile} Include no hints and no solution.
Do not reveal the solution or what you planted until I come back for feedback.
Reply only with the files you created.`;
}
