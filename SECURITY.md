# Security

## Reporting

Report a vulnerability privately through GitHub: Security > Report a vulnerability on
github.com/danieltamas/shiplocked. Do not open a public issue for it. Expect an answer within a week.

A hole in the design is not a secret while nothing is released. Open a normal issue for it.

## State today

Nothing is released. The repository holds the design, the plan and the page at danieltamas.github.io/shiplocked. **Do
not trust Shiplocked with a production server yet.**

## Threat model

[docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) lists what Shiplocked protects, each attacker, where each rule is
enforced and the open points. Every claim in it is a design target until the test beside it passes.

## The page

The page is static. It loads no file from another server, sets no cookie and has no analytics. It includes
three.js (MIT) and the Hanken Grotesk font (OFL), with their licences in `docs/vendor/`.
