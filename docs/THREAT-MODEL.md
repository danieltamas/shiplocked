# Threat model

Status: draft 1, written before any code. Unit U0 in [PLAN.md](PLAN.md) closes it: a reviewer from a
different vendor attacks this document, and every open point below gets an answer.

Every claim here is a design target. A claim becomes a fact when the test beside it passes.

## The promise

**Agents do the work. They cannot approve a production deploy, read a secret, change their own limits or
reach another service.**

Shiplocked does not promise that the approved code is good. A person can approve a harmful release.

## Words

| Word | Meaning |
|---|---|
| Box | A Linux server that runs services. |
| Box program | The Shiplocked program on the box. Its root part is `shiplockd`. |
| Order | A signed text that allows one action, once, on one box. |
| Signing key | A key of one person. It cannot be copied out of the device. |
| Agent key | A key of an agent. It can prepare a release and cannot approve one. |
| Relay | A server that carries orders and results. It has no key that a box accepts. |
| Member list | The signed list of people, agents and their roles for one project. |
| Receipt | The signed record that a box writes after each order. |

## What we protect

1. Production secrets.
2. The decision of what runs in production.
3. The data of each service.
4. The history of who approved what.

## Who calls what

| Caller | Reaches | Treated as |
|---|---|---|
| A person at the CLI | The approver, the relay, the box | Trusted only after a touch |
| An agent at the CLI | Prepare, preview, request a secret by name | Hostile |
| Code in the repo | The builder | Hostile |
| The builder | One commit, one package token for one step | Hostile |
| The relay | Order bytes, encrypted bytes | Hostile |
| The network part of the box program | Order bytes from the internet | Hostile |
| A service container | Its own data, its own secrets, the approved addresses | Hostile |
| The project owner on GitHub | Suggestions only | A claim, not authority |

A name, a path or an identity that a caller sends is a claim. The box looks it up in its own records.

## Where each rule is enforced

| Rule | Enforced at | Test that proves it |
|---|---|---|
| Only a person approves production | `shiplockd`, from the role beside the key | An order with an agent key is refused |
| An order works once | `shiplockd` writes the order number before it acts | The same order sent twice runs once |
| An order works on one box | `shiplockd`, from its own name | An order for box A is refused on box B |
| An order expires | `shiplockd`, from its own clock | An order past its end time is refused |
| Nobody overwrites a newer deploy | `shiplockd`, from the running version | An order that names an old version is refused |
| A removed person cannot act | `shiplockd`, from the newest member list | An old member list does not replace a newer one |
| Only the approved image runs | `shiplockd` calculates the digest itself | One changed byte stops the deploy |
| The repo cannot widen its rights | `shiplockd` compares the needs with the approved needs | A new address without approval stops the deploy |
| The repo cannot reach the host | `shiplockd` has no operation for it | Privileged mode, a Docker socket and a host path are all refused |
| A secret is never stored open | The vault | A search of the disk, `docker inspect` and the logs finds no test secret |
| A service cannot send data anywhere | The outgoing filter | A request to an address outside the list fails and is recorded |

The CLI also checks these rules, to give an early answer. A check in the CLI never counts as enforcement.

## Attackers

### 1. An agent that follows a hostile instruction

It has the same user account as the person on the same computer. It can run any command, edit files and
start the CLI. It has no signing key and no shell on the box.

- It can prepare a harmful release. The person sees the summary before the touch.
- It can replace the `shiplocked` program in the home folder. **This is open point 1.**

### 2. A hostile package in the build

It runs in the builder. It finds no production secret there. It can change the image before the digest is
calculated, so the approved image can be harmful. The service limits then hold the damage to one service.

### 3. A hacked relay

It can delay, drop and count messages. It cannot create an order, change one or read a secret. The CLI
shows an order as delivered only when the box signs for it.

### 4. A hacked service

It has its own secrets while it runs. It can misuse an approved address. It cannot reach another service,
the vault or Docker.

### 5. A stolen laptop

The signing key needs the finger of the owner. The owner removes the device with the second key.

### 6. A former teammate

Their key is not in the newest member list. A box that was offline gets the newest list before it accepts
an order.

### 7. Someone who edits the history

They change or remove a receipt. The consistency proof against the published root fails.

## What Shiplocked does not stop

- A person who approves a harmful release.
- Root on the box. It can read the secrets of every service there.
- A flaw in the kernel of the box, when the service uses the standard container runtime.
- Data that leaves through an approved address.
- General SSH or Docker access that a team leaves open for agents. **Remove that access first.**

## Open points

U0 and the spikes in the plan must answer each one.

1. **The display that you trust.** The touch proves that a person was there. It does not prove what the
   person saw. An agent with the same user account can replace the CLI and show a false summary.
   Candidates: a separate signed approver app, installed by an administrator; a second device, such as a
   phone; a hardware security key together with a summary that the box creates.
   The touch must unlock the signing key. A helper that only answers yes or no is not enough.
2. **The key type.** The security chip of a Mac signs with P-256 only. The order format must accept P-256
   from day one, and Ed25519 for boxes.
3. **A box without a security chip.** The box key is then a file that only root can read. The setup must
   say so.
4. **Outgoing filter by name.** A firewall sees addresses, not names. Candidates: a proxy that reads the
   name of the TLS connection, or a DNS server that fills the firewall list.
5. **The clock of the box.** A wrong clock breaks the expiry check. The box must refuse orders when its
   clock is not synchronised.
6. **The first contact.** The person must confirm the key of a new box over a channel that the relay does
   not control.
7. **Generated secrets.** A secret that is created on the box must reach the recovery copy without a
   readable step.
8. **The update of the box program.** An update has root. It must need the same signed order as a deploy.

## Rules for the code

- Fail closed. An error, a timeout, an old value or an unknown value is a refusal.
- `shiplockd` opens no network port and does not talk to the internet. A separate program without root
  carries the bytes and hands them over through a local socket.
- `shiplockd` never runs a shell, a script or a compose file from outside.
- Every input has a maximum size and a strict format. An unknown field is a refusal.
- No secret in an argument, a log, an error message or a file.
- Use established cryptography libraries. Do not write a new primitive or a new tree format.
