# WVS release provenance

## Purpose

This repository is an authorised standalone portfolio release of the WVS project originally held
under `omariomari2/WVS-1.01`. Fredrick Agyare has documented permission to publish and maintain this
release. Permission evidence remains private because it is not application source.

The release does not claim sole authorship. Git history remains the source of truth for individual
contributions.

## Preserved history

Before release preparation, the authorised mirror contained:

- 67 reachable commits
- Three branches: `main`, `sentinel`, and `v1`
- 18 pull-request refs
- Six contributor identities

The sanitized release preserves all 67 commits, all three original branch names, all pull-request
tips, commit timestamps, commit messages, parent relationships, and all six contributor identities.
Release-hardening commits are added under the maintainer's own identity.

## GitHub ref mapping

GitHub owns `refs/pull/*` and does not accept pushes into that namespace. The local release mirror
retains those original refs and publishes equivalent archive branches:

```text
refs/pull/<number>/head  -> refs/heads/archive/pull-<number>-head
refs/pull/<number>/merge -> refs/heads/archive/pull-<number>-merge
```

This mapping makes every sanitized pull-request commit reachable after an ordinary all-branches
push without pretending the archive branches are active development branches.

## Sanitization boundary

Six fixture or intentionally insecure training paths contained secret-shaped values and were
removed from every release ref. The original authorised mirror was not rewritten and remains
private. The release rewrite retained commits even when removal made a commit empty, then removed
rewrite backup refs and pruned unreachable unsafe objects.

The normalizer test was restored after the rewrite with a harmless sentinel value. Intentionally
insecure training files were not restored to the public release.

## Verification

- Git object integrity passed after rewriting and pruning.
- Commit and contributor comparisons passed before unsafe backup objects were removed.
- Redacted Gitleaks scans passed for the current tree and all reachable release refs.
- The backend test suite, backend correctness lint, frontend lint, production build, and dependency
  audit passed before publication preparation.

Passing these checks establishes release integrity. It does not prove any public claim about an
individual's contribution beyond what the preserved history and separately reviewed evidence show.
