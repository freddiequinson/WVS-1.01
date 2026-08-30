# WVS

WVS is a local-first security review prototype for web targets and GitHub pull requests. It combines OWASP-focused dynamic checks, Semgrep, Gitleaks, dependency audits, normalized findings, report exports, and review workflows in one interface.

This repository is a portfolio release, not a hosted security service. Run it only on systems you own or have explicit permission to test. The API has no multi-user authentication boundary and must not be exposed to an untrusted network.

## What it demonstrates

- A FastAPI backend that coordinates scans and persists normalized findings.
- A Next.js interface for targets, pull requests, findings, exports, and bounded remediation actions.
- A common finding model across dynamic checks, Semgrep, Gitleaks, `pip-audit`, and `npm audit`.
- Pull request ingestion through the GitHub API and optional CI artifact import.
- Streaming scan progress over WebSockets.
- JSON, CSV, Markdown, and PDF evidence exports.
- Optional AI explanation and remediation assistance. Core scanning and reporting still work without an AI key.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the component and data-flow model,
[THREAT_MODEL.md](THREAT_MODEL.md) for the operating boundary and known limitations, and
[PROVENANCE.md](PROVENANCE.md) for the release-history preservation record.

## Requirements

- Python 3.12 or newer
- Node.js 20.9 or newer
- Git
- Optional for repository SAST: Semgrep, Gitleaks 8.24.2, `pip-audit`, and npm
- Optional for private pull requests or GitHub comments: a least-privilege GitHub token
- Optional for AI-assisted explanations: an Anthropic API key

## Local setup

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
Copy-Item ..\.env.example .env
uvicorn app.main:app --reload --port 8000
```

The default database is `backend/venomai.db`. The file is ignored by Git and is created automatically on startup.

### Frontend

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:4500`. The frontend expects the local API at `http://localhost:8000/api`.

## Configuration

Copy `.env.example` to `backend/.env` and fill only the values you need. Never commit the resulting file.

| Variable | Purpose | Required |
|---|---|---|
| `DATABASE_URL` | SQLAlchemy database connection | No |
| `CORS_ORIGINS` | Allowed local frontend origins | No |
| `GITHUB_TOKEN` | Private PR reads and comment actions | Only for those actions |
| `LOCAL_REPOS_DIR` | Root containing local Git working copies | No |
| `ANTHROPIC_API_KEY` | Optional AI explanations and draft remediation | No |
| `SCANNER_TIMEOUT` | Per-request dynamic scanner timeout | No |
| `SCANNER_USER_AGENT` | User agent sent by dynamic checks | No |

Use a fine-grained GitHub token with repository access limited to the repositories being reviewed. Add pull-request write permission only when you intentionally enable comment actions.

## Verification

```powershell
python -m pip install -e ".\backend[dev]"
python -m pytest -q backend\tests
python -m ruff check --select F,E9 backend\app backend\tests
npm --prefix frontend ci
npm --prefix frontend run build
```

CI runs the same backend and frontend gates and scans the complete Git history for secrets.

## Safe-use rules

- Scan only a target for which you have explicit authorization.
- Keep the backend on loopback or behind an authentication and authorization layer you control.
- Treat imported source, pull-request text, findings, and AI output as untrusted data.
- Review every suggested fix and every proposed GitHub comment before executing it.
- Do not put tokens, scanner output containing secrets, or private source into issues or screenshots.
- Rotate a credential immediately if a scan finds that it was committed.

## Provenance

This standalone portfolio release is maintained by Fredrick Agyare with documented permission to publish the project. The sanitized mirror preserves all 67 original commits, all six contributor identities, the three original branches, and the original pull-request refs. GitHub reserves its pull-ref namespace, so those refs are also exposed as `archive/pull-*` branches for a complete standalone transfer. Secret-bearing training paths were removed from the release history; the authorised archival mirror remains private.

The preserved Git history is the source of truth for individual contributions. This README does not present the project as sole-authored work.

## Licence

The release is available under the [MIT License](LICENSE). Third-party dependencies retain their own licences.
