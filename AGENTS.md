# Shiplocked: instructions for agents

Shiplocked is an open source (Apache-2.0) deploy tool: a CLI, a small program on each server and a relay. An agent
prepares a release, a person approves it with one touch, and the server checks the approval and does the
work. Owner: Daniel Tamas. Repo: github.com/danieltamas/shiplocked.

## Start here

1. Read `docs/PLAN.md`: complete-when, measured-by, the decisions, the units and their "Accept" lines.
2. Read `docs/THREAT-MODEL.md` before any code. Name the row that your change touches.
3. Read `docs/OPEN-CORE.md` before you add a feature that an organisation would pay for.
4. Take the first unit whose dependencies are done. Nothing is built yet: start at U0.
5. If spike S1 (trusted approval) has no good answer, stop and tell the owner.

## Rules

- Everything here is High-risk work: it runs as root and holds secrets. A different vendor reviews U3 to U10.
- Someone other than the author of the code writes the acceptance tests. Fix a red test in the code.
- Never connect to a real server from a test. The acceptance run creates its own virtual machine.
- Never create, read or print a real secret. The owner enters them.
- The owner decided the four rules A1 to A4 in the plan on 2026-12-25. Do not change one without the owner.
- Files have 500 lines at most. Plain ASCII punctuation. English only.
- Commit and push only when the owner asks. No co-author lines and no tool attribution.

## The page

`docs/` is the web root of danieltamas.github.io/shiplocked (GitHub Pages, branch `main`, folder `/docs`). No build step.

| File | Holds |
|---|---|
| `docs/index.html` | Layout, styles, the text column |
| `docs/map/content.js` | The tree of places and the six stories |
| `docs/map/plain.js` | The explanation, the steps and the caption of each place |
| `docs/map/beats.js` | The exact actions and data inside each story step |
| `docs/map/pen.js`, `props.js`, `world.js` | The drawing kit, the moving objects, the harbour |
| `docs/map/app.js` | Camera, labels, story player |
| `docs/vendor/` | three.js 0.182 and the font, copied without changes |

- The harbour drawing in ink lines is the fixed visual direction. Do not go back to cards and arrows.
- Blue is for the signed order and for the thing that you look at now.
- The page loads nothing from another server. Keep it that way.
- Preview: `python3 -m http.server 4794 --bind 127.0.0.1 --directory docs`.
- When the design changes, change the map, the README and the plan together.
