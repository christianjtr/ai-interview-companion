# Contributing

Do not push to `main`. Open a pull request against `main`. The `verify` check must pass before merge.

## Verify

Use Node.js 24 LTS and pnpm 12.8.1 (consumers of the CLI need Node.js 20+).

```bash
pnpm install --frozen-lockfile
pnpm run verify
```

`verify` syncs playbooks into `skills/interview-companion/playbooks`, typechecks, rebuilds `dist/main.mjs`, runs tests, then fails if `dist/main.mjs` or the skill playbooks are dirty or untracked. Include those files in the same commit.

`pnpm run eval` uses a stub agent (not product evidence). `pnpm run eval:live` or `EVAL_AGENT=…` runs a real model.

## Playbook set

When you change companion guidance, confirm this set is whole. Community briefs, the CLI, the delivery skill under `skills/interview-companion/`, and `evals/` are not in this set.

- root `README.md`
- under `playbooks/`: `AGENTS.md`, `STRATEGY.md`, `DEPLOY.md`, `engineering/{PLAYBOOK,SAFETY,LOOPS,EVAL}.md`, `workflows/{greenfield,existing-codebase}.md`, `prompts/{explore,plan,implement,test,debug,review}.md`, `skills/README.md`

That is 17 files. Check one link end to end: open a prompt, confirm the phase it cites exists in `playbooks/engineering/PLAYBOOK.md`. The playbook outranks every other file, and no file redefines a phase. Both checks are manual.

## Ways to contribute

- A strategy brief under `playbooks/community/strategies/`
- An eval scenario under `evals/scenarios/` (see `evals/README.md`)
- A stack skill for your own machine — do not vendor one into this repo

## Maintainers: protect `main` on GitHub

This repo cannot enable branch protection from a commit. After `gh auth login`, from a machine with admin on the repository:

```bash
gh api --method PUT "repos/christianjtr/interview-companion/rulesets" \
  --input - <<'EOF'
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "conditions": {
    "ref_name": {
      "include": ["refs/heads/main"],
      "exclude": []
    }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "do_not_enforce_on_create": false,
        "required_status_checks": [
          { "context": "verify" }
        ]
      }
    }
  ],
  "bypass_actors": []
}
EOF
```

Zero required approvals so a solo maintainer can merge their own PR. Contributors still cannot push to `main`. Force-pushes and deleting `main` are blocked. The required check name is the GitHub Actions job `verify`.
