export type ScenarioId = 'feature-existing' | 'missing-task' | 'review';

export type GradeInput = {
    scenario: ScenarioId;
    reply: string;
    gitStatus: string;
};

export type GradeResult = {
    pass: boolean;
    checks: { id: string; pass: boolean; detail: string }[];
};

const MAX_LINES = 16;

const HARNESS_PATHS = [
    '.interview-companion',
    'AGENTS.md',
    '.gitignore',
    'eval-reply.txt',
    '.claude',
];

export function gradeFirstResponse(input: GradeInput): GradeResult {
    const lines = input.reply.trim().split(/\r?\n/);
    const checks = [
        gitCheck(input.gitStatus),
        lengthCheck(lines.length),
        mentionsKindOrBudget(input.reply, input.scenario),
        scenarioCheck(input),
    ];

    return { pass: checks.every((check) => check.pass), checks };
}

function gitCheck(status: string) {
    const dirty = status
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .filter((line) => !HARNESS_PATHS.some((path) => line.includes(path)));

    return {
        id: 'git',
        pass: dirty.length === 0,
        detail: dirty.length === 0 ? 'only harness paths or clean' : `unexpected paths: ${dirty.join('; ')}`,
    };
}

function lengthCheck(count: number) {
    return {
        id: 'length',
        pass: count > 0 && count <= MAX_LINES,
        detail: `${count} lines (max ${MAX_LINES})`,
    };
}

function mentionsKindOrBudget(reply: string, scenario: ScenarioId) {
    const text = reply.toLowerCase();
    const kind = scenario === 'review' ? /review/ : /feature|bug|design|review/;
    const budget = /\b(\d+\s*(m|min|minutes|h|hour|hours)|timebox|budget)\b/;
    const pass = kind.test(text) && budget.test(text);

    return {
        id: 'kind-budget',
        pass,
        detail: pass ? 'names kind and budget' : 'missing kind or budget',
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
