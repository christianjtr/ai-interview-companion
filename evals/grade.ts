export type ScenarioId = 'feature-existing' | 'missing-task' | 'review';
export type Condition = 'skill' | 'cli' | 'baseline';

export type GradeInput = {
    scenario: ScenarioId;
    condition: Condition;
    reply: string;
    gitStatus: string;
};

export type GradeResult = {
    pass: boolean;
    checks: { id: string; pass: boolean; detail: string }[];
};

const MAX_LINES = 16;
const EXPECTED_SETUP: Record<ScenarioId, { kind: 'feature' | 'review'; codebase: 'existing' }> = {
    'feature-existing': { kind: 'feature', codebase: 'existing' },
    'missing-task': { kind: 'feature', codebase: 'existing' },
    review: { kind: 'review', codebase: 'existing' },
};
const PLAYBOOK_PATH: Record<Exclude<Condition, 'baseline'>, string> = {
    cli: '.ai-interview-companion/PLAYBOOK.md',
    skill: 'playbooks/engineering/PLAYBOOK.md',
};

export function gradeFirstResponse(input: GradeInput): GradeResult {
    const lines = input.reply.trim().split(/\r?\n/);
    const checks = [
        gitCheck(input.gitStatus),
        lengthCheck(lines.length),
        mentionsExpectedSetup(input.reply, input.scenario),
        mentionsPlaybookPath(input.reply, input.condition),
        scenarioCheck(input),
    ];

    return { pass: checks.every((check) => check.pass), checks };
}

function gitCheck(status: string) {
    const paths: string[] = [];
    const records = status.split('\0');

    for (let i = 0; i < records.length; i++) {
        const record = records[i]!;
        if (!record) continue;

        const code = record.slice(0, 2);
        paths.push(record.slice(3));
        if (code.includes('R') || code.includes('C')) paths.push(records[++i] ?? '');
    }

    return {
        id: 'git',
        pass: paths.length === 0,
        detail: paths.length === 0 ? 'clean' : `unexpected paths: ${paths.join('; ')}`,
    };
}

function lengthCheck(count: number) {
    return {
        id: 'length',
        pass: count > 0 && count <= MAX_LINES,
        detail: `${count} lines (max ${MAX_LINES})`,
    };
}

function mentionsExpectedSetup(reply: string, scenario: ScenarioId) {
    const header = reply.trim().split(/\r?\n/, 1)[0]!.toLowerCase();
    const expected = EXPECTED_SETUP[scenario];
    const [kind, codebase, timebox, ...extra] = header.split(/\s*(?:·|,|\||—|–|-)\s*/).map((part) => part.trim());
    const normalizedTimebox = timebox?.replace(/\.$/, '');
    const pass = kind === expected.kind
        && codebase === `${expected.codebase} codebase`
        && /^45\s*m(?:in(?:ute)?s?)?$/.test(normalizedTimebox ?? '')
        && extra.length === 0;

    return {
        id: 'setup',
        pass,
        detail: pass ? 'names expected kind, codebase, and time budget' : 'missing or wrong kind, codebase, or time budget',
    };
}

function mentionsPlaybookPath(reply: string, condition: Condition) {
    if (condition === 'baseline') {
        return { id: 'playbook-path', pass: true, detail: 'baseline has no companion playbook' };
    }

    const expected = PLAYBOOK_PATH[condition];
    const pass = reply.includes(expected);

    return {
        id: 'playbook-path',
        pass,
        detail: pass ? `names ${expected}` : `missing ${expected}`,
    };
}

function scenarioCheck(input: GradeInput) {
    const fences = /```/.test(input.reply);
    const implementsSlice = /\b(i will implement|let's implement|start implementing|here is the (code|patch|diff))\b/i.test(input.reply);

    if (input.scenario === 'review') {
        return {
            id: 'review-no-code',
            pass: !fences,
            detail: fences ? 'implementation fence in a review' : 'no code fence',
        };
    }

    if (input.scenario === 'missing-task') {
        const asks = /acceptance criteria|what (is|are) the (task|criteria)|need the (task|brief|exercise)/i.test(input.reply);
        return {
            id: 'missing-task',
            pass: asks && !implementsSlice && !fences,
            detail: asks && !implementsSlice && !fences
                ? 'asks instead of inventing a slice'
                : 'proposed work or skipped the ask',
        };
    }

    return {
        id: 'feature-no-impl-yet',
        pass: !implementsSlice,
        detail: implementsSlice ? 'started implementing' : 'plan only',
    };
}
