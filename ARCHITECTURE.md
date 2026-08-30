# WVS architecture

## Scope

WVS is a local-first security review prototype. It accepts either an authorised web target or a GitHub pull-request URL, coordinates the relevant checks, normalizes results, persists the review record, and presents evidence to a human reviewer.

It is not a remote code execution sandbox, a multi-tenant scanner, or an autonomous remediation system.

## Components

| Component | Responsibility |
|---|---|
| Next.js frontend | Collects target or PR input, displays progress and findings, exports evidence, and presents explicit remediation actions. |
| FastAPI application | Validates requests, owns scan and finding APIs, schedules work, and streams progress. |
| Scan orchestrator | Runs OWASP-oriented dynamic checks against an authorised target and persists normalized findings. |
| PR ingest service | Reads PR metadata, commits, changed files, workflow artifacts, and bot-comment findings through GitHub. |
| SAST command layer | Runs Gitleaks, Semgrep, `pip-audit`, and `npm audit`, then normalizes their outputs. |
| SQLite database | Stores scans, findings, PR commit context, and chat history for the local operator. |
| Optional AI adapter | Explains selected evidence or drafts remediation context when a key is configured. |
| Optional local repository adapter | Reads an explicitly configured local checkout and can prepare a prompt for a local Claude CLI process. |

## Runtime flow

```text
Browser on :4500
    |
    | HTTP and WebSocket
    v
FastAPI on :8000
    |-- SQLite review state
    |-- authorised target checks
    |-- GitHub API and workflow artifacts
    |-- local SAST command-line tools
    |-- optional AI provider
    `-- optional local repository checkout
```

### Web target scan

1. The operator submits a URL and confirms authorization.
2. The API verifies reachability and creates a scan record.
3. A background task runs the configured OWASP-oriented modules.
4. Each module emits findings through a common schema.
5. Progress is published over the scan WebSocket.
6. The frontend reads and exports the resulting evidence.

### Pull-request review

1. The operator submits a GitHub pull-request URL.
2. The API restricts parsing to the expected GitHub URL form.
3. The ingest service reads PR metadata, commits, files, and available security artifacts.
4. Findings from CI artifacts or the marked bot comment are normalized and stored.
5. The reviewer may export evidence or explicitly request a draft explanation or comment.

## Core invariants

- Activity and AI output are never treated as proof that a vulnerability is fixed.
- Every active remediation or GitHub comment starts from an explicit reviewer action.
- Provider tokens come from ignored environment files, never tracked source.
- Findings from every scanner pass through the same normalized model before comparison or export.
- Local repository access stays under the configured root and is disabled when no root is configured.
- The local API is not a public trust boundary. Production exposure requires authentication, authorization, rate limiting, and network isolation that are outside this prototype.

## Persistence

The default SQLite database is created under `backend/`. SQLAlchemy models store scans, findings, PR commit context, and chat history. The database is local runtime state and is excluded from version control.

## Failure behavior

- An unreachable target is rejected before a scan record is scheduled.
- Missing optional AI or GitHub credentials disable only the features that need them.
- Tool failures are recorded separately from normalized findings so a failed scanner cannot be mistaken for a clean result.
- WebSocket loss affects live progress only. Persisted scan state remains available through HTTP.
