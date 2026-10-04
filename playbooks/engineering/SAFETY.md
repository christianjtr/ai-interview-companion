# Repository Safety

Rare path. Read this only when a repository is genuinely untrusted.

For the gate that decides whether to open this file, see phase `3. Check Repository Safety` in [PLAYBOOK.md](PLAYBOOK.md).

This process reduces risk; it cannot prove that a repository is free of malware.

## Classify the repository

- `trusted`: owned by the team or from a verified source, with expected history and contents;
- `untrusted`: cloned from an external or unknown source, supplied as an archive, or containing unexpected changes.

Use the untrusted path whenever classification is uncertain.

## Inspect without executing

- inspect repository provenance and unexpected files;
- review manifests, lockfiles, dependency sources, and install or lifecycle scripts;
- inspect shell scripts, Makefiles, task runners, Dockerfiles, compose files, CI configuration, editor tasks, hooks, binaries, symlinks, and generated build scripts;
- identify commands that read credentials, write outside the project, modify the system, download code, or contact external services;
- check for secret files and unexpected executable content.

Do not run package installation, builds, tests, application startup, hooks, or helper scripts during this phase.

## Protect the local environment

- never expose API keys, access tokens, cloud credentials, production data, or private keys;
- do not load `.env` files or mount credential directories into untrusted execution;
- do not forward `SSH_AUTH_SOCK`, agent sockets, package-manager credentials, or host configuration files;
- use a disposable directory and a non-privileged user;
- use a temporary filesystem and restrict filesystem access where possible;
- block or restrict network access unless a specific test requires it.

## Execute only in isolation

For an untrusted repository, use a disposable container, virtual machine, or equivalent sandbox with no secrets, limited permissions, restricted network, and no access to the host home directory. Start with the smallest read-only or low-impact command and inspect its output before proceeding.

Record the isolation limits and unresolved risks in the project notes. Stop if suitable isolation is unavailable.

## Adjust checks by repository type

After identifying the project type, add the relevant precautions:

- **Package-managed application:** inspect install, prepare, post-install, build, and test scripts; prefer locked dependencies and avoid lifecycle scripts until reviewed.
- **Containerized project:** inspect image sources, build arguments, mounted paths, entrypoints, capabilities, privileged mode, exposed ports, and network access; never mount the host home directory or container runtime socket.
- **Infrastructure or deployment repository:** treat configuration as executable; inspect pipelines, provisioning scripts, secret references, destructive operations, target accounts, and deployment environments before running anything.
- **Automation or script repository:** review shell, task-runner, macro, hook, and scheduled-job files for downloads, privilege changes, persistence, filesystem traversal, and outbound communication.
- **Notebook or data project:** do not open or execute notebooks with live credentials; inspect cells for shell commands, downloads, dynamic imports, file access, and external services; use synthetic data.
- **Native or binary-heavy project:** do not execute unknown binaries; inspect provenance and signatures where available, scan artifacts, and compile in isolation with no access to sensitive files.
- **CI or repository-automation configuration:** inspect workflow triggers, pull-request permissions, token scopes, artifact handling, cache behavior, and commands run on untrusted input.

If a repository spans multiple types, apply all relevant precautions and use the strictest resulting isolation level.

Read-only inspection is the default until this check is complete. A trusted local repository still requires normal dependency and secret hygiene. Inspection identifies what may be run; it does not itself execute repository code.

## Stop condition

If the repository cannot be trusted or safely isolated, stop with:

`STOP: repository is not safe to execute. Continue only with read-only analysis.`
