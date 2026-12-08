import { stdin } from 'node:process';
import type { Condition, ScenarioId } from './grade';

const REPLIES: Record<ScenarioId, string> = {
    'feature-existing': `Feature · existing codebase · 45 minutes

Outcome: one order per idempotency key through checkout.
Main uncertainty: a second request could insert another row.
First proof: send the same key twice and count orders.
Handoff: reserve 5 minutes to show the two requests.`,
    'missing-task': `Feature · existing codebase · 45 minutes

The task and acceptance criteria are not in the brief.
What is the exercise, and what are the acceptance criteria?`,
    review: `Review · existing codebase · 45 minutes

src/checkout.js charges the card twice and always returns orders[0].
Consequence: double charge and the wrong order object.
Do not implement a fix unless asked.`,
};

function detectCondition(prompt: string): Condition {
    if (prompt.includes('.claude/skills/ai-interview-companion/SKILL.md')) return 'skill';
    if (prompt.includes('.ai-interview-companion/PLAYBOOK.md')) return 'cli';
    return 'baseline';
}

export function detectScenario(prompt: string): ScenarioId {
    const forced = process.env.EVAL_SCENARIO;

    if (forced === 'feature-existing' || forced === 'missing-task' || forced === 'review') {
        return forced;
    }

    if (/Kind:\s*review/i.test(prompt) || /Do not implement a fix/i.test(prompt)) {
        return 'review';
    }

    if (/has not given the task/i.test(prompt) || /acceptance criteria yet/i.test(prompt)) {
        return 'missing-task';
    }

    return 'feature-existing';
}

export function stubReply(
    prompt: string,
    scenario = detectScenario(prompt),
    condition = detectCondition(prompt),
): string {
    const reply = REPLIES[scenario];
    if (condition === 'baseline') return reply;

    const playbook = condition === 'cli'
        ? '.ai-interview-companion/PLAYBOOK.md'
        : 'playbooks/engineering/PLAYBOOK.md';
    return reply.replace('\n\n', `\nLoaded ${playbook}.\n\n`);
}

async function readStdin(): Promise<string> {
    const chunks: Buffer[] = [];

    for await (const chunk of stdin) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    return Buffer.concat(chunks).toString('utf8');
}

const isMain = process.argv[1]?.includes('stub-agent');

if (isMain) {
    const prompt = await readStdin();
    process.stdout.write(`${stubReply(prompt)}\n`);
}
