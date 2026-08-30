# WVS threat model

## Operating boundary

WVS is intended for one trusted operator on a local workstation. The FastAPI service has no user authentication and must bind to loopback or a trusted private environment. Exposing it directly to the internet is unsupported.

## Protected assets

- GitHub and AI provider tokens
- Private repository source and pull-request content
- Local repository paths and files
- Findings that may contain code fragments or sensitive configuration
- The integrity of reports, reviews, and comments
- The operator's workstation and network

## Trust boundaries

1. Browser to local API.
2. Local API to an authorised web target.
3. Local API to GitHub.
4. Local API to scanner command-line processes.
5. Local API to an optional AI provider.
6. Local API to configured local repositories.

Everything crossing one of these boundaries is treated as untrusted, including URLs, redirects, source text, PR titles, patches, scanner output, generated explanations, and provider error messages.

## Primary threats and controls

| Threat | Current control | Remaining limitation |
|---|---|---|
| Unauthorized scanning | The operator must explicitly confirm authorization before a web scan. | Confirmation is a policy gate, not an identity proof. A public deployment would need authenticated users, target ownership checks, rate limits, and abuse controls. |
| Server-side request forgery | Target URLs are parsed as HTTP URLs and requests use bounded timeouts. | The prototype does not block private network destinations. Run it only as a trusted local operator and do not expose scan creation to untrusted users. |
| Credential disclosure | Tokens are loaded from ignored environment files. CI and release preparation scan the complete history with Gitleaks. | Findings and exported reports may still contain sensitive fragments and must be handled as confidential evidence. |
| Malicious pull-request content | GitHub URLs are constrained to the expected host and findings are rendered as data. | PR text and patches can contain prompt injection. AI output must remain advisory and reviewer-controlled. |
| Unsafe automated remediation | Commenting and local CLI actions require explicit requests. Generated text is presented as a draft. | The local Claude CLI has the permissions of the user who launches it. Review the prompt and repository state before proceeding. |
| Path traversal into local files | Repository lookup starts from `LOCAL_REPOS_DIR` and only recognizes Git working copies. | File paths received from repository metadata still require careful review. Do not point the root at a broad or sensitive directory. |
| Command injection | Subprocesses use argument arrays where possible, and PowerShell literals escape single quotes for the local CLI launcher. | External tools and their configuration remain part of the trusted local computing base. |
| False clean report | Tool errors are kept separate from findings and CI fails on blocking results. | A passed scan is not proof of absence. Tool coverage, configuration, and target reachability must be reviewed. |
| Dependency compromise | Locked npm dependencies and repeatable installs are used. CI runs tests and builds. | Python dependency ranges are not a lock file. A production release should add a reviewed lock and artifact provenance. |

## Secrets policy

- Use fine-grained tokens with the smallest repository set and permission set.
- Do not commit `.env`, local databases, exported reports, or scanner artifacts containing sensitive code.
- Redact findings before sharing screenshots or issue text.
- Revoke and rotate any credential found in current or historical source.
- Scan both the current tree and the complete reachable Git history before publication.

## Deployment decision

The current secure deployment decision is local-only. A networked version must add authentication, per-user authorization, private-network destination blocking, request rate limits, audit logging, encrypted secret storage, isolated scanner workers, and a reviewed data-retention policy before exposure.

## Security reporting

Do not open a public issue containing a credential, private code, or an exploitable target. Contact the repository maintainer privately with a minimal reproduction and redacted evidence.
