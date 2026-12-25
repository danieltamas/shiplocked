# Contributing to Shiplocked

Thanks for looking. Shiplocked is in design, so the most useful contribution today is a hole in the
[threat model](docs/THREAT-MODEL.md) or in the [plan](docs/PLAN.md). Open an issue for it.

## Rules a change must follow

- **Fail closed.** An error, a timeout or an unknown value is a refusal.
- **The box enforces.** A check in the CLI is an early answer, never the protection.
- **No secret** in an argument, a log, an error, a test or a screenshot.
- **Nothing locked.** This repository contains no paid feature and no licence check. See
  [docs/OPEN-CORE.md](docs/OPEN-CORE.md).
- **Files stay under 500 lines.** English names and comments. Comments say why.
- **Plain ASCII punctuation** in every text: `-`, `"`, `'`, `...`.
- **No real data** in examples: no names, hosts or addresses. Use `my-server`, `shop.example` and the
  documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).

## Pull requests

Use Conventional Commits, one concern per pull request. Say what you ran and what you could not run. Sign off
each commit (`git commit -s`): it states that you may contribute the code under the licence of this repository.

Security problems: see [SECURITY.md](SECURITY.md), not a public issue.
