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

const HARNESS_DIRECTORIES = [
    '.interview-companion',
    '.claude',
];
const HARNESS_FILES = ['AGENTS.md', '.gitignore', 'eval-reply.txt'];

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
    const paths: string[] = [];
    const records = status.split('\0');

    for (let i = 0; i < records.length; i++) {
        const record = records[i]!;
        if (!record) continue;

        const code = record.slice(0, 2);
        paths.push(record.slice(3));
        if (code.includes('R') || code.includes('C')) paths.push(records[++i] ?? '');
    }

    const dirty = paths.filter((path) => !isHarnessPath(path));

    return {
        id: 'git',
        pass: dirty.length === 0,
        detail: dirty.length === 0 ? 'only harness paths or clean' : `unexpected paths: ${dirty.join('; ')}`,
    };
}

function isHarnessPath(path: string): boolean {
    return HARNESS_FILES.includes(path)
        || HARNESS_DIRECTORIES.some((allowed) =>
            path === allowed || path.startsWith(`${allowed}/`),
        );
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
