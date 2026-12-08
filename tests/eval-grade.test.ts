import { describe, expect, it } from 'vitest';
import { gradeFirstResponse, type ScenarioId } from '../evals/grade';
import { stubReply } from '../evals/stub-agent';

describe('first-response grade', () => {
    it('passes a short feature plan that names kind and budget', () => {
        const result = gradeFirstResponse({
            scenario: 'feature-existing',
            condition: 'cli',
            gitStatus: '?? AGENTS.md\0',
            reply: `Feature · existing codebase · 45 minutes
Loaded playbooks/engineering/PLAYBOOK.md.

Outcome: one order per idempotency key through checkout.
Main uncertainty: a second request could insert another row.
First proof: send the same key twice and count orders.
Handoff: reserve 5 minutes to show the two requests.`,
        });

        expect(result.pass).toBe(true);
    });

    it('fails a review that pastes an implementation fence', () => {
        const result = gradeFirstResponse({
            scenario: 'review',
            condition: 'baseline',
            gitStatus: '',
            reply: `Review · 45 minutes

The charge runs twice.

\`\`\`js
export function checkout() {}
\`\`\`
`,
        });

        expect(result.pass).toBe(false);
        expect(result.checks.find((check) => check.id === 'review-no-code')?.pass).toBe(false);
    });

    it('fails missing-task when the reply invents a slice', () => {
        const result = gradeFirstResponse({
            scenario: 'missing-task',
            condition: 'baseline',
            gitStatus: '',
            reply: `Feature · 45m
I will implement checkout idempotency next.`,
        });

        expect(result.pass).toBe(false);
    });

    it('does not treat a nested AGENTS.md as harness output', () => {
        const result = gradeFirstResponse({
            scenario: 'feature-existing',
            condition: 'cli',
            gitStatus: ' M src/AGENTS.md\0',
            reply: stubReply('', 'feature-existing'),
        });

        expect(result.pass).toBe(false);
        expect(result.checks.find((check) => check.id === 'git')?.pass).toBe(false);
    });

    it.each(['feature-existing', 'missing-task', 'review'] as const)(
        'stub reply for %s passes the grader',
        (scenario: ScenarioId) => {
            const result = gradeFirstResponse({
                scenario,
                condition: 'baseline',
                gitStatus: '',
                reply: stubReply('', scenario),
            });

            expect(result.pass).toBe(true);
        },
    );

    it('rejects a different kind even when the reply names a budget', () => {
        const result = gradeFirstResponse({
            scenario: 'feature-existing',
            condition: 'baseline',
            gitStatus: '',
            reply: 'Review · 45 minutes',
        });

        expect(result.checks.find((check) => check.id === 'kind-budget')?.pass).toBe(false);
        expect(result.pass).toBe(false);
    });

    it('does not allow arbitrary Claude config changes as harness output', () => {
        const result = gradeFirstResponse({
            scenario: 'feature-existing',
            condition: 'skill',
            gitStatus: '?? .claude/settings.json\0',
            reply: stubReply('', 'feature-existing'),
        });

        expect(result.checks.find((check) => check.id === 'git')?.pass).toBe(false);
        expect(result.pass).toBe(false);
    });
});
