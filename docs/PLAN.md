# Shiplocked plan

## What it is

Shiplocked is a CLI, a small program on each server and a relay between them. An agent prepares a release. A
person approves it with one touch. The server checks that approval and does the work itself.

One command, `shiplocked deploy`, replaces the copied deploy script, the environment file on the laptop and
the shared deploy token.

The [map](https://danieltamas.github.io/shiplocked) shows every part. The rules for safety are in
[THREAT-MODEL.md](THREAT-MODEL.md). The border between free and paid is in [OPEN-CORE.md](OPEN-CORE.md).

## Complete when

Shiplocked 0.1.0 is published on GitHub, and one real service of the owner runs on it. Then:

- `shiplocked deploy` releases that service with one touch and no environment file.
- An agent runs the same command, stops at the approval and cannot pass it.
- A search of the box, the laptop and the logs finds no readable production secret.
- A restart of the box brings the service back without a person.
- A release that fails its live check goes back to the old version by itself.
- `shiplocked verify` proves the history offline, and finds one changed byte.

## Measured by

`scripts/acceptance.sh` exits 0. It uses a new Linux virtual machine as the box. In order it runs:

1. `scripts/check.sh`: format, lint, tests, the 500-line limit, the plain ASCII check.
2. **The happy path:** a new box, a new Nuxt service with Postgres, a deploy, a second deploy.
3. **The attack list:** every row of "Where each rule is enforced" in THREAT-MODEL.md. Each attack must
   be refused and must leave a receipt.
4. **The secret search:** a known test secret must not be in the disk image, `docker inspect`, the process
   arguments, the logs or the relay.
5. **The failure list:** power loss at each step of a deploy, a full disk, a lost connection, a failed
   migration, a failed live check.
6. **The budgets** below.

| Budget (target, not yet measured) | Limit |
|---|---|
| Failed visitor requests during a swap, at 50 requests a second | 0 |
| Time for the five gate checks | 50 ms |
| Memory of the box program at rest | 30 MB |
| Size of the launcher | 2 MB |
| Work for a person on a normal deploy | 1 touch |

## Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | Rust, one workspace | Strict types for hostile input, control over secrets in memory, one small static launcher |
| D2 | Docker first, with strict defaults | It is on the servers already. gVisor is an option for a risky service |
| D3 | 0.1 delivers the order over SSH | The order is signed, so the transport does not matter for safety. The relay is not needed to prove the idea |
| D4 | 0.1 sends the image over the same connection | No image store to set up. The box checks the digest |
| D5 | 0.1 supports Nuxt and Node, Postgres and nginx | "Any app" is where a simple tool stops being simple |
| D6 | Own keystore, import from other tools | The box must start without a login that can expire |
| D7 | Tree format of RFC 6962 for the log | It is proven in web certificates. Do not invent one |
| D8 | The box program and the network program are separate | The part with root never reads the internet |
| D9 | Free and paid code are in separate repositories | See OPEN-CORE.md |
| D10 | Apache-2.0 for this repository | It adds a patent grant, which companies often ask for |

The owner accepted these four rules on 2026-12-25:

| # | Rule | Built in |
|---|---|---|
| A1 | The box marks an order as used before it starts. A crash halfway needs a new approval | U4 |
| A2 | Migrations use their own database login | U6 |
| A3 | After a restart, services start without the relay. New orders wait for the newest member list | U9 |
| A4 | A failed deploy moves visitors back and leaves the database migrated. Only a person restores a backup | U7 |

## Layout

Each unit is one branch and one pull request. A unit starts when the units it depends on are merged.

| Unit | Depends on | Touches | Version |
|---|---|---|---|
| U0 Threat model review | none | `docs/THREAT-MODEL.md` | 0.1 |
| U1 Four spikes | U0 | `spikes/`, removed after the answers are written | 0.1 |
| U2 Skeleton | U0 | Workspace, `scripts/`, CI, `AGENTS.md` | 0.1 |
| U3 Protocol | U1, U2 | `crates/proto`, `docs/PROTOCOL.md` | 0.1 |
| U4 Gate | U3 | `crates/shiplockd`: checks, order ledger, receipts | 0.1 |
| U5 Vault and launcher | U3 | `crates/vault`, `crates/launch`, `shiplocked secret` | 0.1 |
| U6 Service and data | U4, U5 | `shiplockd`: container, network, Postgres, outgoing filter | 0.1 |
| U7 Deploy operations | U6 | `shiplockd`: image, backup, migrate, swap, live check, rollback | 0.1 |
| U8 CLI and approver | U3 | `crates/cli`: setup, deploy, summary, touch, watch | 0.1 |
| U14 Log and proofs, local | U4 | `crates/log`, `shiplocked verify` | 0.1 |
| U15 Release 0.1.0 | U4 to U8, U14 | Installer, Homebrew tap, README, attack list, first real service | 0.1 |
| U9 Relay | U15 | `crates/relay`, `crates/connector` | 0.2 |
| U10 Teams | U9 | Invite, matching words, roles, remove, second approver | 0.2 |
| U11 GitHub | U10 | Prepare from an action, suspend on lost access | 0.2 |
| U12 Agents and preview | U15 | Agent keys, preview copies, a local MCP server | 0.2 |
| U13 Import and Redis | U15 | Import from environment files, Infisical and Cloak, Redis, more frameworks | 0.2 |
| U16 Published root | U14, U9 | A regular copy of the signed root outside | 0.2 |
| U17 Outside review | all above | Security review by a third party, then 1.0 | 1.0 |
| U18 Paid control server | U17 and the gate in OPEN-CORE.md | A separate private repository | after 1.0 |

The shortest path to a working demo is U0, U1, U2, U3, U4, U5, U6, U7, U8.
U5, U8 and U14 can run beside U4 and U6, because they touch other crates.

## Parts from Cloak

[Cloak](https://github.com/danieltamas/cloak) keeps `.env` secrets away from agents on a laptop. It is by the
same author and also in Rust. Copy these parts and their tests, then change them as the table says.

| Part of Cloak | Use in Shiplocked | Change | Unit |
|---|---|---|---|
| `envparser.rs` | Read `.env.example` and old environment files | None expected | U8, U13 |
| `detector.rs` | Sort names into secrets and normal settings | A name that it does not know counts as a secret | U8, U13 |
| `sandbox.rs` | Safe test values for the test start and for previews | Databases point to the preview copy | U7, U12 |
| `recovery.rs` | The recovery key that a person can type | 128 bits or more, and a check digit for typing errors | U5 |
| Known test values for each format | The same bytes in every implementation | None | U3 |
| The vault of a project | `shiplocked secret import --from cloak` | Only a person can run it. The values go to the box encrypted | U13 |

Do not copy these parts:

- **A touch that answers yes or no.** The touch must unlock the signing key itself. A yes or no can be faked by
  another program of the same user.
- **An open door when a file is missing.** A missing key, list or setting is a refusal.
- **A helper that is compiled on the laptop.** The approver is a signed program.
- **A write without a flush to disk.** The order ledger must survive a power cut (S4).

A key that the Mac protects with a touch can need a paid Apple Developer ID. S1 must find out.

## Units

### U0 Threat model review

Do: give THREAT-MODEL.md to a reviewer from a different vendor. Answer each finding in the document.

Accept:
- Each open point has an answer, or names the spike that answers it.
- No open finding has the level P0 or P1.

### U1 Four spikes

Each spike is a small program that answers one question. The answer goes into THREAT-MODEL.md. **If S1 has
no good answer, stop. The promise of the product depends on it.**

| Spike | Question | Passes when |
|---|---|---|
| S1 Trusted approval | Can a person see the true order when an agent uses the same account? | A replaced CLI or helper cannot get a signature for an order that the person did not see |
| S2 Launcher | Can the app get its secrets without a trace? | The test secret is not in `docker inspect`, the image, the arguments or a file on disk |
| S3 Outgoing filter | Can the box allow a name and block the rest? | `api.stripe.com` works, a second name on the same address fails, a raw address fails |
| S4 Power loss | Does the order ledger survive a crash? | 1000 random stops lead to 0 orders that run twice |

### U2 Skeleton

Accept:
- `scripts/check.sh` runs format, lint, tests, the 500-line limit and the ASCII check.
- CI runs the same script and nothing else.
- Every dependency is pinned. `cargo deny` blocks an unknown licence and a known flaw.
- `crates/proto` and `crates/shiplockd` forbid `unsafe`.

### U3 Protocol

The order, the member list, the encrypted secret and the receipt. Pure code: no network, no files.

Accept:
- The same order always gives the same bytes. Test data is in the repository for other implementations.
- A changed byte, an unknown field, a double field or a field that is too long is a refusal.
- P-256 and Ed25519 signatures work. An unknown key type is a refusal.
- A fuzzer runs for 1 hour on each parser without a crash.

### U4 Gate

Accept:
- The five checks run in a fixed order: signature, member, target, once and in time, replaced version.
- Each failed check gives a refusal with its reason and a signed receipt.
- The order number is on disk before the first operation starts.
- A clock that is not synchronised is a refusal.
- `shiplockd` listens on one local socket. A scan of the box finds no new open port.

### U5 Vault and launcher

Accept:
- `shiplocked secret set` shows nothing, writes no history and sends only encrypted bytes.
- No command prints a value. A test reads the command list and proves it.
- Every secret is also encrypted for the recovery key. A new box opens the copy with that key.
- A missing secret stops the start and gives its name.
- The app reads normal environment variables without a code change.

### U6 Service and data

Accept:
- The container has no root user, no extra powers, read-only files, and limits for memory, CPU and processes.
- A file in the repository cannot change these settings.
- Service A cannot reach service B, its database or its files.
- The password of the database is created on the box and never leaves it.
- An address outside the approved list fails, and the attempt is recorded.

### U7 Deploy operations

Accept:
- The box calculates the digest itself. A difference deletes the download and stops.
- A migration never runs without a backup that was read back.
- Visitors move only after the new version answers its health page.
- The live check opens the public address. A failure moves visitors back without a person.
- A migration that deletes or renames needs a separate approval.
- Power loss at any step leaves one working version.

### U8 CLI and approver

Accept:
- `shiplocked setup` on a new Mac and a new box needs no manual file edit.
- The first `shiplocked deploy` asks for the box, the domain and the missing secrets. The second asks nothing.
- The summary shows the commit, the box, the image, the database changes and the new rights.
- Without a person, the command prints what is missing and exits with its own code. It never waits forever.
- Every command has `--json` with a stable format, for agents.

### U9 Relay

Accept:
- A box behind a firewall with no open port receives an order.
- A relay that changes, repeats or invents a message causes a refusal on the box.
- The relay stores no readable secret, order content is visible only as far as PROTOCOL.md says.
- With the relay off, services run, and SSH delivery works.

### U10 Teams

Accept:
- An invite code works once and for 24 hours.
- A relay that swaps the key of the new person causes different words on the two screens.
- `shiplocked remove` succeeds only when every box has signed for the new list.
- A project can require a second person. One person with two keys does not count as two.

### U11 GitHub

Accept:
- The action prepares a release. It holds no secret that can deploy.
- Lost access to the repository suspends a member. It never suspends an owner.
- Nothing on GitHub can add a member.

### U12 Agents and preview

Accept:
- An agent key cannot sign a production order, set a secret value or change a limit.
- A preview has its own network, database and test secrets, and cannot reach production.
- The MCP server offers prepare, status, preview and secret request. It has no approve tool.

### U13 Import and Redis

Accept:
- The import shows names, never values, and lists the names that exist on one side only.
- Only a person can run the import.
- A Redis login reaches only the keys of its own service.

### U14 Log and proofs, local

Accept:
- `shiplocked verify` works without a network and without trust in the box that wrote the log.
- It finds a changed, a removed and a reordered receipt.
- It proves that a new log extends an old one.
- The log holds no secret value and no personal data.

### U15 Release 0.1.0

Accept:
- `scripts/acceptance.sh` exits 0 on a new virtual machine.
- One real service of the owner, with low risk, runs for 14 days with 5 or more deploys.
- The archive has checksums, and a second build gives the same bytes.
- The README describes only what exists.

### U16 Published root

Accept: a changed copy of the log does not match the root that was stored outside.

### U17 Outside review

Accept: a third party reviews the protocol, `shiplockd`, the vault and the approver. No serious finding is
open. The report is public.

### U18 Paid control server

Accept: the promises in OPEN-CORE.md have a test. The most important one: a stolen control server cannot
deploy.

## Quality

- **Code:** files have 500 lines at most. Names, comments and logs are in English. The code matches the file around it.
- **Security:** each unit names the row of THREAT-MODEL.md that it touches. A review by a different vendor
  is required for U3 to U10. An open P0 or P1 blocks the merge.
- **Tests:** someone other than the author of the code writes the acceptance tests, from the "Accept" lines.
- **Speed:** the budgets above are measured in `scripts/acceptance.sh`, not estimated.
- **Documents:** a change of behaviour updates the README, the map and this plan in the same pull request.

## Run a unit

```
/goal <unit> is done: every "Accept" line has a passing test, scripts/check.sh exits 0, and the pull request
is open with the review result; or stop after 40 turns; or stop when every remaining step needs the owner
(sign-in, secret, decision): end with GOAL BLOCKED: <what>
```

## Open decisions for the owner

1. The first real service for U15.
2. A trademark search for the name Shiplocked, before you buy a domain.
3. An Apple Developer ID, if S1 shows that the approver needs one.
