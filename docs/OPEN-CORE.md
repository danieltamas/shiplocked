# What is free and what will be paid

Caisson is open source. Paid features for larger organisations come later, and none exists today. This
page sets the border before the first line of code, so nobody has to guess it.

## The rule

**Everything that makes a deploy safe is free. Paid features help an organisation manage many people and
many boxes, and prove it to others.**

A safety feature never moves from free to paid.

## The border

| Area | Free and open source | Paid, later |
|---|---|---|
| Deploy | The whole flow: check, build, approve, back up, migrate, swap, roll back | - |
| Boxes and projects | No limit | One view over many boxes and teams |
| People | Member list, four roles, invite, remove | Company login (SSO) and automatic joiners and leavers (SCIM) |
| Approval | One touch, and a required second person | Rules for a whole organisation: groups, time windows, exceptions with an end date |
| Secrets | Keystore, recovery key, import | Connection to a company vault or a hardware security module |
| Agents | Agent keys, limits, the local MCP server | Rules for agents across an organisation |
| Audit | Signed receipts, the log, proofs, `caisson verify` | Reports for auditors, long retention, a live feed to a security system |
| Relay | The full relay, to run yourself | A relay that we run, with an uptime promise |
| Help | GitHub issues | Support contract, long-term versions, help with setup |

Two borders need a reason:

- **A second approver is free.** It is a safety feature. The paid part is to manage that rule for hundreds
  of projects.
- **The proof is free.** Anyone can check a log offline with the open source CLI. The paid part is the
  report around it.

## Promises

1. **A box never checks a licence.** Only the paid control server does.
2. **An expired licence never stops a deploy, a rollback or a restart.** The paid views become read-only.
3. **The paid control server cannot deploy.** It has no signing key, and the boxes do not trust it. If
   someone hacks it, they still cannot change production.
4. **You can leave.** Without the paid part, the boxes, the secrets and the history work as before.
5. **Paid code is in a separate repository.** It uses the same public protocol as everybody else. This
   repository contains no locked features.
6. **No telemetry** in the open source programs.

## Licence and name

- This repository is under the [MIT licence](../LICENSE), like the other tools by the same maker.
- Before the first outside contribution, the owner decides between MIT and Apache-2.0. Apache-2.0 adds a
  patent grant, which companies often ask for. The change is easy now and hard later.
- Contributors keep their copyright and sign off each commit (DCO). There is no contributor agreement that
  would allow a change to a closed licence.
- The licence covers the code, not the name or the logo.

## When paid work starts

Not before all of these are true:

1. The free version runs real production services.
2. An outside security review is done, and its serious findings are fixed.
3. Real organisations asked for a feature from the paid column and agreed to a paid pilot.
