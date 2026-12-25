<p align="center">
  <img src="Brand/icon-app.svg" width="112" alt="Caisson">
</p>

<h1 align="center">Caisson</h1>

<p align="center">
  <b>Agents deploy. You approve with one touch.</b><br>
  Caisson puts your app on your own server. An agent does the work, you approve it on your device,<br>
  and the server checks that approval itself before it changes anything.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-in%20design-F59E0B" alt="In design">
  <img src="https://img.shields.io/badge/boxes-Linux%20%2B%20Docker-444" alt="Linux and Docker">
  <img src="https://img.shields.io/badge/written%20in-Rust-B7410E?logo=rust&logoColor=white" alt="Rust">
  <img src="https://img.shields.io/badge/license-MIT-22C55E" alt="MIT">
</p>

<p align="center">
  <a href="https://danieltamas.github.io/caisson">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/media/map-dark.jpg">
      <img src="docs/media/map-light.jpg" alt="The Caisson map: a harbour drawn in ink lines, with the people, the agent, the repo, the CLI and the builder on the shore, and the relay, the box and the audit log across the water" width="880">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://danieltamas.github.io/caisson"><b>Explore the map</b></a> &nbsp;|&nbsp;
  <a href="#one-deploy-start-to-finish">How it works</a> &nbsp;|&nbsp;
  <a href="#what-an-agent-can-and-cannot-do">Agents</a> &nbsp;|&nbsp;
  <a href="#security">Security</a> &nbsp;|&nbsp;
  <a href="#why-the-name">The name</a> &nbsp;|&nbsp;
  <a href="docs/PLAN.md">Build plan</a>
</p>

> **Status:** in design. There is nothing to install yet. This page describes what Caisson will do, and
> [docs/PLAN.md](docs/PLAN.md) lists what must be true before each part counts as done. If you see a hole in the
> design, [open an issue](https://github.com/danieltamas/caisson/issues): now is the cheapest moment to fix it.

## The problem

A new project needs a server, a database, a domain and secrets. Today that often means a deploy script copied from the
last project, an environment file on a laptop and a token that opens too much. Now a coding agent runs that script, with
the same access as you.

Caisson replaces those pieces with one command and one rule: **an agent can prepare a deploy, and only a person can
approve it.** The rule is enforced by the server, not by a prompt.

## One deploy, start to finish

```text
$ caisson deploy
Ready     commit 9e06f23 is pushed, my-server is online, 2 of 2 secrets are set
Built     sha256:7c1e...b04d, test start passed

shop  ->  my-server
database   1 new column
access     no change
replaces   version 41de75b

Touch to approve >
```

| Who | What happens |
|---|---|
| **The agent** | Checks that everything is ready, builds the image in a place without production secrets and shows a summary |
| **You** | Read the summary and touch once. That signs one order: this image, this server, once, for the next 10 minutes |
| **The server** | Checks the order at five doors: the signature, the person, the target, whether it is fresh, and whether anything changed since you looked |
| **The server** | Backs up the database, migrates, starts the new version beside the old one and moves the visitors |
| **The server** | Opens the real address like a visitor would. If that fails, the visitors go back to the old version |
| **The log** | Keeps your signed approval next to the server's signed result |

<p align="center">
  <img src="docs/media/map-gate.jpg" alt="The gate in the map: a signed order in front of the fourth door, with the lines of the order that this door checks in blue" width="880">
</p>

## What you will get

- **One command.** The first `caisson deploy` asks for the server, the domain and the missing secrets. The next one asks
  nothing.
- **No environment file.** The repo says what the app needs. Caisson keeps where it runs, and the secrets, outside the
  repo.
- **Secrets you can set but never read.** Your device encrypts a secret for one server. No command shows it again. The
  app still reads normal environment variables.
- **Databases that are there.** Ask for Postgres in one line. The server creates the database, the login and a private
  network, and the password never leaves it.
- **A service in a closed room.** No root user, read-only files, limits for memory and CPU, and no connection to an
  address that you did not approve. A repo cannot switch this off.
- **No open port for deploys.** The server calls out. Nobody can call in.
- **A team without shared passwords.** `caisson invite` lets a teammate deploy. `caisson remove` ends it, and says so only
  after every server has confirmed.
- **History that cannot be edited quietly.** Anyone can check the log offline. One changed line shows.

## What an agent can and cannot do

| | Agent | You |
|---|---|---|
| Build, test and prepare a release | Yes | Yes |
| Deploy a preview with test data | Yes | Yes |
| Ask for a missing secret, by name | Yes | Yes |
| Approve a production deploy | **No** | One touch |
| Read a secret | **No** | **No** |
| Change its own limits, the server or the members | **No** | The owner |

An agent that is tricked by a hostile instruction still has no key that the server accepts.

## What the repo holds

One small file. It has names and needs, never a secret and never a server.

```toml
name    = "shop"
port    = 3000
health  = "/robots.txt"
needs   = ["postgres"]
secrets = ["STRIPE_KEY", "NUXT_AUTH_SECRET"]
allow   = ["api.stripe.com"]
```

If the file asks for more than you approved before, the next summary shows it and an owner must agree.

## What Caisson will not do

It does not check that your code is good: a person can approve a bad release. It cannot protect a secret from someone
who has root on the server. It does not help while agents still have general SSH or Docker access to production, so remove
that first. It sends no telemetry.

## Security

The design assumes that the agent, the repo, the build, the network and the relay are hostile. The part of Caisson that
has root opens no network port, runs no script from a repo and knows only a short, fixed list of operations.

[docs/THREAT-MODEL.md](docs/THREAT-MODEL.md) lists each attacker, where each rule is enforced and the open points. The
hardest one is there too: how a person can trust the summary on a computer that an agent also uses. Report a
vulnerability as described in [SECURITY.md](SECURITY.md).

## Free, and paid later

Everything that makes a deploy safe is open source and stays free, for any number of people and servers. Later there will
be paid features for larger organisations, such as company login, organisation-wide rules and reports for auditors. A
server never checks a licence, and an expired licence never stops a deploy. The border and the promises are in
[docs/OPEN-CORE.md](docs/OPEN-CORE.md).

## Why the name

A **caisson** (say *KAY-son*) is a large sealed chamber that lets people work on the bed of a river. It has no floor. It
is lowered to the riverbed, and compressed air keeps the water out. The crew goes in through an airlock, digs down to firm
ground and builds the foundation of a bridge in the dry. Then the chamber is filled with concrete and becomes part of the
bridge. The Eads Bridge in St. Louis and the Brooklyn Bridge stand on caissons.

The word is French for a large box, and goes back to the Latin *capsa*, a box or a case.

It fits this tool because the job is the same: do careful work in a place that is dangerous by nature.

| On the river | In Caisson |
|---|---|
| The riverbed | Production |
| The sealed chamber | The container that your service runs in |
| The airlock | The gate: nothing goes in unchecked |
| The air pressure that holds the water back | Limits that are always on |
| The crew | The agent, which works inside and never lets the river in |

There is also a warning in the name. The crews of the first bridge caissons fell ill, and some died, because they came
back up too fast. It is still called caisson disease. The airlock was slow for a reason, and so is the one touch.

The project started as a sketch called *tesaract*, but close names were taken: a text recognition engine and a
transparency log. The map is a harbour because of the name that won.

## For agents

Read [AGENTS.md](AGENTS.md), then [docs/PLAN.md](docs/PLAN.md). Take the first unit whose dependencies are done. Nothing is
built yet, so that is U0, the review of the threat model.

<!-- registry:apps:begin (generated by registry/scripts/render-readme.py, do not edit) -->
## More apps

Also by the same maker, all MIT, all free:

<table>
<tr>
<td align="center" width="33%"><a href="https://github.com/danieltamas/macmax"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/macmax.png" width="64" alt="MacMax"></a><br><b><a href="https://github.com/danieltamas/macmax">MacMax</a></b><br><sub>Why is my Mac slow? One answer, from the menu bar.</sub></td>
<td align="center" width="33%"><a href="https://github.com/danieltamas/bton"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/bton.png" width="64" alt="Bton"></a><br><b><a href="https://github.com/danieltamas/bton">Bton</a></b><br><sub>Pull requests that move themselves.</sub></td>
<td align="center" width="33%"><a href="https://github.com/danieltamas/runmyjob"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/rmj.png" width="64" alt="RMJ"></a><br><b><a href="https://github.com/danieltamas/runmyjob">RMJ</a></b><br><sub>Run My Job: your builds and tests, on your boxes.</sub></td>
</tr>
<tr>
<td align="center" width="33%"><a href="https://github.com/danieltamas/agencil"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/agencil.png" width="64" alt="Agencil"></a><br><b><a href="https://github.com/danieltamas/agencil">Agencil</a></b><br><sub>A council of coding agents, on your own subscriptions.</sub></td>
<td align="center" width="33%"><a href="https://github.com/danieltamas/axon"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/axon.png" width="64" alt="Axon"></a><br><b><a href="https://github.com/danieltamas/axon">Axon</a></b><br><sub>Your coding agents, on one bus.</sub></td>
<td align="center" width="33%"><a href="https://github.com/danieltamas/run.dev"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/rundev.png" width="64" alt="Run.dev"></a><br><b><a href="https://github.com/danieltamas/run.dev">Run.dev</a></b><br><sub>Every local service, one dashboard.</sub></td>
</tr>
<tr>
<td align="center" width="33%"><a href="https://github.com/danieltamas/cloak"><img src="https://raw.githubusercontent.com/danieltamas/registry/main/thumbs/cloak.png" width="64" alt="Cloak"></a><br><b><a href="https://github.com/danieltamas/cloak">Cloak</a></b><br><sub>Keep .env secrets away from AI agents.</sub></td>
<td width="33%"></td>
<td width="33%"></td>
</tr>
</table>

Kept in sync with the [registry](https://github.com/danieltamas/registry); the menu bar apps list the same apps under Settings, More apps.
<!-- registry:apps:end -->

## License

MIT, see [LICENSE](LICENSE). The licence covers the code, not the name or the logo.
