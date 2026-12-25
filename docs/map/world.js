// The harbour. Every node of content.js gets a real place: a building, a room in it, or an object in that room.
import { Pen, view, R2 } from './pen.js';
import { props } from './props.js';

// Buildings: centre, floor size, wall height, and the rooms as fractions of the floor [x0, z0, x1, z1].
const sites = {
  people: { at: [-66, -13], size: [18, 13], h: 2.6, rooms: { roles: [0, 0, .62, .48], 'signing-key': [.62, 0, 1, .48], invite: [0, .48, .5, 1], remove: [.5, .48, .8, 1], 'github-role': [.8, .48, 1, 1] } },
  agent: { at: [-30, 25], size: [16, 13], h: 2.4, rooms: { 'agent-prepare': [0, 0, .4, .5], 'agent-preview': [.4, 0, .7, .5], 'agent-request': [.7, 0, 1, .5], 'agent-blocked': [0, .5, .5, 1], 'agent-risk': [.5, .5, 1, 1] } },
  repo: { at: [-5, 41], size: [15, 12], h: 2.8, rooms: { toml: [0, 0, .62, 1], 'repo-code': [.62, 0, 1, .5], 'repo-commit': [.62, .5, 1, 1] } },
  cli: { at: [-30, -13], size: [18, 15], h: 2.6, rooms: { 'cli-setup': [0, 0, .28, .45], 'cli-deploy': [.28, 0, 1, .45], 'cli-secrets': [0, .45, .5, 1], 'cli-verify': [.5, .45, .75, 1], 'cli-web': [.75, .45, 1, 1] } },
  builder: { at: [30, 42], size: [24, 12], h: 3, rooms: { 'build-fetch': [0, 0, .2, 1], 'build-image': [.2, 0, .42, 1], 'build-boot': [.42, 0, .62, 1], 'build-print': [.62, 0, .8, 1], 'build-store': [.8, 0, 1, 1] } },
  relay: { at: [-30, -53], size: [14, 13], h: 1.2, rooms: { 'relay-out': [0, 0, .5, .4], 'relay-carries': [.5, 0, 1, .4], 'relay-backup': [0, .4, .36, 1], 'relay-hacked': [.36, .4, .68, 1], 'relay-ssh': [.68, .4, 1, 1] } },
  box: { at: [22, -14], size: [34, 27], h: 4.6, rooms: { gate: [0, 0, .64, .3], receipt: [.64, 0, 1, .3], vault: [0, .3, .4, .74], ops: [.4, .3, 1, .62], data: [0, .74, .4, 1], service: [.4, .62, 1, 1] } },
  audit: { at: [66, 7], size: [11, 32], h: .5, rooms: { 'log-records': [0, 0, 1, .2], 'log-in': [0, .2, 1, .4], 'log-grow': [0, .4, 1, .6], 'log-count': [0, .6, 1, .8], 'log-publish': [0, .8, 1, 1] } },
};
const model = { // which object stands for which detail page
  'role-owner': 'crown', 'role-maintainer': 'person', 'role-deployer': 'person', 'role-agent': 'machine', 'signing-key': 'key',
  'inv-code': 'scroll', 'inv-accept': 'desk', 'inv-words': 'words', 'inv-touch': 'stamp', 'rem-sign': 'stamp', 'rem-boxes': 'canister', 'rem-secrets': 'drawers', 'github-role': 'wall',
  'agent-prepare': 'machine', 'agent-preview': 'cage', 'agent-request': 'scroll', 'agent-blocked': 'lockdoor', 'agent-risk': 'scale',
  'toml-name': 'scroll', 'toml-run': 'gauge', 'toml-needs': 'plug', 'toml-secrets': 'drawers', 'toml-files': 'crate', 'toml-allow': 'door', 'repo-code': 'book', 'repo-commit': 'stamp',
  'cli-setup': 'key', 'dep-ask': 'desk', 'dep-ready': 'gauge', 'dep-build': 'crane', 'dep-summary': 'scroll', 'dep-touch': 'stamp', 'dep-watch': 'beacon',
  'sec-set': 'canister', 'sec-generate': 'gear', 'sec-import': 'crate', 'sec-replace': 'swap', 'cli-verify': 'scale', 'cli-web': 'desk',
  'build-fetch': 'scroll', 'build-image': 'gear', 'build-boot': 'gauge', 'build-print': 'stamp', 'build-store': 'crate',
  'relay-out': 'tube', 'relay-carries': 'canister', 'relay-backup': 'drawers', 'relay-hacked': 'lockdoor', 'relay-ssh': 'boat',
  'gate-sign': 'pass', 'gate-member': 'pass', 'gate-target': 'pass', 'gate-once': 'pass', 'gate-replaces': 'pass',
  'op-image': 'scale', 'op-prepare': 'plug', 'op-backup': 'crate', 'op-migrate': 'gear', 'op-swap': 'swap', 'op-domain': 'beacon', 'op-check': 'gauge', receipt: 'stamp',
  'vault-key': 'key', 'vault-open': 'pit', 'vault-launch': 'tube', 'vault-reboot': 'clock', 'vault-lost': 'boat',
  'svc-user': 'person', 'svc-files': 'book', 'svc-limits': 'valve', 'svc-out': 'lockdoor', 'svc-net': 'wall', 'svc-kernel': 'cage',
  'data-pg': 'tank', 'data-redis': 'tanks', 'data-files': 'drawers', 'data-backups': 'boat',
  'log-records': 'scroll', 'log-in': 'tree', 'log-grow': 'stairs', 'log-count': 'numbers', 'log-publish': 'beacon',
};

// What makes each building recognisable from far away.
const landmark = {
  people(p, w, d) { // signal tower on the shore
    const x = -w / 2 - 2, z = -d / 2 + 2;
    p.box(x, 0, z, 3.4, .5, 3.4, 1).cyl(x, .5, z, 1.15, 7, .8).cyl(x, 7.5, z, 1.25, .25).cyl(x, 7.75, z, .62, 1.1).cyl(x, 8.85, z, .95, .9, .02);
    for (let i = 0; i < 4; i++) p.ring(x, 2 + i * 1.4, z, 1.09 - i * .07, 24, -.8, 2.36);
    for (let i = 0; i < 6; i++) p.person(-3 + i * 1.7 + (i % 2) * .5, d / 2 + 1.8 + (i % 3) * .8, 1.6);
  },
  agent(p, w, d) { // workshop with three working arms
    for (let i = 0; i < 3; i++) { const x = -4.5 + i * 4.5; p.box(x, 0, -d / 2 - 1.6, 1.4, 1, 1.4).cyl(x, 1, -d / 2 - 1.6, .4, .5).line([[x, 1.5, -d / 2 - 1.6], [x + 1.1, 4.6, -d / 2 - 1.2], [x + 2.6, 3.3, -d / 2 + 1]], 1).disc(x, 1.7, -d / 2 - 1.6, .32).disc(x + 1.1, 4.6, -d / 2 - 1.2, .24).disc(x + 2.6, 3.3, -d / 2 + 1, .15); }
  },
  repo(p, w, d) { // archive: a wall of drawers under a long roof
    p.box(0, 0, -d / 2 - 1, w, 5.4, 1.6, 1).gable(0, 5.4, -d / 2 - 1, w + .8, 1.4, 2.6);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 16; c++) { const x = -w / 2 + .5 + c * .92, y = 2.95 + r * .39; if (r < 6) p.line([[x, y, -d / 2 - .19], [x + .74, y, -d / 2 - .19], [x + .74, y + .3, -d / 2 - .19], [x, y + .3, -d / 2 - .19], [x, y, -d / 2 - .19]]); }
  },
  cli(p, w, d) { // control hall: a tall board of dials
    p.box(0, 0, -d / 2 - .8, w * .72, 6, 1.1, 1);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) p.wheel(-5 + c * 2, 3.5 + r * 1.55, -d / 2 - .24, .62, 0, 8);
    p.cyl(w / 2 - 1.4, 0, -d / 2 - 1, .1, 9).line([[w / 2 - 1.4, 9, -d / 2 - 1], [w / 2 + .4, 8.6, -d / 2 - 1], [w / 2 - 1.4, 8.1, -d / 2 - 1]]);
  },
  builder(p, w, d) { // shipyard: gantry crane and open roof trusses
    for (const x of [-w / 2 - 1, -w / 6, w / 6, w / 2 + 1]) {
      p.box(x, 0, -d / 2 - .6, .4, 6.4, .4).box(x, 0, d / 2 + .6, .4, 6.4, .4);
      const e = -d / 2 - .6, f = d / 2 + .6; p.line([[x, 6.4, e], [x, 8.4, 0], [x, 6.4, f], [x, 6.4, e]], 1);
      for (let i = 1; i < 8; i++) { const z = e + (f - e) * i / 8, t = 1 - Math.abs(i - 4) / 4; p.line([[x, 6.4, z], [x, 6.4 + 2 * t, z]]); }
    }
    for (const z of [-d / 2 - .6, d / 2 + .6]) p.line([[-w / 2 - 1, 6.4, z], [w / 2 + 1, 6.4, z]], 1);
    p.line([[-w / 2 - 1, 8.4, 0], [w / 2 + 1, 8.4, 0]], 1).line([[2, 8.4, 0], [2, 4.4, 0]]).box(2, 3, 0, 1.8, 1.4, 1.8);
  },
  relay(p, w, d) { // bridge tower on piles
    for (const x of [-w / 2 + .7, w / 2 - .7]) p.box(x, 0, -d / 2 + .6, 1, 11, 1, 1);
    p.box(0, 8.6, -d / 2 + .6, w - .4, .7, .8, 1).box(0, 10.4, -d / 2 + .6, w - .4, .6, .8, 1);
    for (let i = 0; i < 10; i++) p.line([[-w / 2 + 1.2 + i * 1.16, 9.3, -d / 2 + 1], [-w / 2 + 1.8 + i * 1.16, 10.4, -d / 2 + 1], [-w / 2 + 2.36 + i * 1.16, 9.3, -d / 2 + 1]]);
    for (let i = 0; i < 4; i++) p.line([[-4 + i * 2.6, 8.6, -d / 2 + .6], [-4 + i * 2.6, 7.2, -d / 2 + .6]]).cyl(-4 + i * 2.6, 6, -d / 2 + .6, .34, 1.2);
  },
  box(p, w, d, h) { // fortress: four round towers and a crenellated wall
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const front = x > 0 && z > 0, t = front ? 2.4 : h + 2.2; p.cyl(x * w / 2, 0, z * d / 2, 1.9, t).cyl(x * w / 2, t, z * d / 2, 2.15, .5); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.box(x * w / 2 + 1.9 * Math.cos(a), t + .5, z * d / 2 + 1.9 * Math.sin(a), .42, .5, .42); } }
    for (let i = 0; i < 24; i++) p.box(-w / 2 + 3 + i * 1.22, h, -d / 2, .62, .55, .7);
    for (let i = 0; i < 18; i++) p.box(-w / 2, h, -d / 2 + 3 + i * 1.23, .7, .55, .62);
  },
  audit(p, w, d) { // colonnade: one column per record
    for (let i = 0; i < 22; i++) { const z = -d / 2 + .9 + i * 1.44; p.box(-w / 2 + .6, .3, z, .8, .2, .8).cyl(-w / 2 + .6, .5, z, .27, 4, .23, 18).box(-w / 2 + .6, 4.5, z, .72, .2, .72); }
    p.box(-w / 2 + .6, 4.7, 0, 1.1, .8, d, 1);
    for (let i = 0; i < 44; i++) p.line([[-w / 2 + 1.16, 4.9, -d / 2 + .5 + i * .72], [-w / 2 + 1.16, 5.3, -d / 2 + .5 + i * .72]]);
  },
};
// The big object in a room that holds several details.
const centre = {
  vault(p, w, d) { p.tub(0, .1, 0, Math.min(w, d) * .3, .9, .5); for (let i = 0; i < 5; i++) p.ring(0, 1.02, 0, Math.min(w, d) * .3 - .5 - i * .35, 48, 2.3, 5.5); },
  gate(p, w, d) { for (const z of [-d * .36, d * .36]) p.box(0, .1, z, w * .96, z < 0 ? 1.7 : .35, .3); },
};

export function makeWorld(root) {
  const groups = [], places = new Map(), byId = {};
  const group = (node, fn, level, kind, k) => { const pen = new Pen(); fn(pen); groups.push({ node, pen, level, kind, k }); };
  // A place in view space: centre, half size, and where its label sits.
  const put = (node, x, y, z, w, d, h) => {
    const c = view(x, y + h / 2, z), rx = (w + d) * R2 / 2, ry = ((w + d) * R2 * .577 + h * .816) / 2;
    places.set(node, { c, rx, ry, top: view(x + w / 2, y, z + d / 2), pos: [x, y, z], w, d, h });
  };

  group(root, p => land(p), 0);
  for (const comp of root.kids) {
    const s = sites[comp.id], [w, d] = s.size, [X, Z] = s.at, h = s.h;
    byId[comp.id] = comp;
    group(comp, p => p.at(X, 0, Z, 1, q => {
      q.box(0, 0, 0, w + .8, .3, d + .8, 1);
      q.box(0, .3, -d / 2, w, h, .4, 1).box(-w / 2, .3, 0, .4, h, d, 1);
      if (comp.id !== 'audit') { for (let i = 1; i < w / 1.5; i++) q.arch(-w / 2 + i * 1.5, .3 + h * .25, -d / 2 + .21, .6, h * .5); }
      landmark[comp.id](q, w, d, h);
      if (comp.id !== 'relay' && comp.id !== 'audit') q.box(0, .3, d / 2, w, .5, .4, 1).box(w / 2, .3, 0, .4, .5, d, 1);
    }), 1);
    put(comp, X, 0, Z, w + 2, d + 2, h + 2.5);
    for (const part of comp.kids) {
      const [a, b, e, f] = s.rooms[part.id], rw = (e - a) * w - .5, rd = (f - b) * d - .5, rx = X + ((a + e) / 2 - .5) * w, rz = Z + ((b + f) / 2 - .5) * d;
      const kids = part.kids;
      const own = Math.min(rw, rd, 4) * .62;
      group(part, p => p.at(rx, .3, rz, 1, q => {
        q.box(0, 0, 0, rw, .1, rd);
        for (let i = 1; i < rw / .9; i++) q.line([[-rw / 2 + i * .9, .102, -rd / 2], [-rw / 2 + i * .9, .102, rd / 2]]);
        if (a > 0) q.box(-rw / 2 - .1, 0, 0, .16, .75, rd);
        if (b > 0) q.box(0, 0, -rd / 2 - .1, rw, .75, .16);
        centre[part.id]?.(q, rw, rd);
        if (!kids) q.at(0, .1, 0, own, props[model[part.id]]);
      }), 2, kids ? null : model[part.id], own);
      const ph = kids ? 1.6 : Math.min(rw, rd, 4) * .7;
      if (kids) put(part, rx, .3, rz, rw, rd, ph); else { put(part, rx, .4, rz, ph * 1.1, ph, ph); places.get(part).room = [rw, rd]; places.get(part).k = own; }
      if (!kids) continue;
      const n = kids.length, long = rw >= rd;
      let cols = part.id === 'gate' || part.id === 'ops' ? n : Math.round(Math.sqrt(n * rw / rd)); cols = Math.max(1, Math.min(n, cols));
      if (part.id === 'vault') cols = 0;
      const rows = cols ? Math.ceil(n / cols) : 0;
      kids.forEach((leaf, i) => {
        let x, z, k;
        if (cols) { const cw = rw / cols, cd = rd / rows, r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols; x = -rw / 2 + cw * (i % cols + .5) + (cols - inRow) * cw / 2; z = -rd / 2 + cd * (r + .5); k = Math.min(cw, cd) * .62; }
        else { const t = -2.2 + i * Math.PI * 2 / n; x = Math.cos(t) * rw * .4; z = Math.sin(t) * rd * .4; k = 1.5; }
        k = Math.min(k, 2.6);
        group(leaf, p => p.at(rx + x, .4, rz + z, k, props[model[leaf.id]]), 3, model[leaf.id], k);
        put(leaf, rx + x, .4, rz + z, k * 1.1, k, k * 1.05); places.get(leaf).k = k;
      });
    }
  }
  const all = [...root.kids].map(k => places.get(k));
  const L = Math.min(...all.map(p => p.c[0] - p.rx)), R = Math.max(...all.map(p => p.c[0] + p.rx)), B = Math.min(...all.map(p => p.c[1] - p.ry)), T = Math.max(...all.map(p => p.c[1] + p.ry));
  places.set(root, { c: [(L + R) / 2, (B + T) / 2 + 1], rx: (R - L) / 2, ry: (T - B) / 2 + 3, top: [0, 0] });
  return { groups, places };
}

// Routes between the buildings, as ground points. They are causeways on land and bridges over water.
export const routes = {
  'people>cli': [[-66, -13], [-30, -13]], 'agent>cli': [[-30, 25], [-30, -13]], 'cli>relay': [[-30, -13], [-30, -53]],
  'relay>box': [[-30, -53], [22, -53], [22, -14]], 'repo>builder': [[-5, 41], [30, 41]],
  'cli>builder': [[-30, -13], [-10, -13], [-10, 22], [24, 22], [24, 42]], 'builder>box': [[36, 42], [36, -14]], 'box>audit': [[22, -5], [66, -5]],
};

const uv = (u, v) => [(u + v) * R2, (v - u) * R2];
const coast = [[0, -130], [3, -88], [0, -70], [4, -44], [1, -26], [-7, -8], [-10, 12], [-4, 24], [12, 34], [14, 58], [4, 72], [-2, 96], [2, 130]];
function land(p) {
  const at = (u, v, y) => { const [x, z] = uv(u, v); return [x, y, z]; };
  const edge = coast.map(([u, v]) => at(u, v, 0)), foot = coast.map(([u, v]) => at(u, v, -1.6));
  for (let i = 1; i < coast.length; i++) p.face([edge[i - 1], edge[i], foot[i], foot[i - 1]], [1, 0, 0]).face([edge[i - 1], edge[i], at(-220, coast[i][1], 0), at(-220, coast[i - 1][1], 0)], [0, 1, 0]);
  p.line(edge, 1).line(foot);
  [1.1, 2.8].forEach((o, k) => p.line(coast.map(([u, v], i) => at(u + o + Math.sin(i * 2.3 + k) * .5, v, -1.6))));
  for (const [id, m] of [['box', 4], ['audit', 2.4]]) { // two islands with water lines
    const { at: [X, Z], size: [w, d] } = sites[id];
    p.box(X, -1.6, Z, w + m * 2, 1.6, d + m * 2, 1);
    for (const o of [.8, 2, 3.8]) { const a = w / 2 + m + o, b = d / 2 + m + o, r = o * 1.2, q = []; for (let i = 0; i <= 48; i++) { const t = Math.PI * 2 * i / 48, cx = Math.cos(t), cz = Math.sin(t); q.push([X + Math.sign(cx) * (a - r) + r * cx, -1.6, Z + Math.sign(cz) * (b - r) + r * cz]); } p.line(q); }
  }
  const { at: [rX, rZ], size: [rw, rd] } = sites.relay;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) p.cyl(rX - rw / 2 + .6 + i * (rw - 1.2) / 3, -1.6, rZ - rd / 2 + .6 + j * (rd - 1.2) / 3, .3, 1.6, .3, 14);
  for (const pts of Object.values(routes)) for (let i = 1; i < pts.length; i++) { // causeways
    const [a, b] = [pts[i - 1], pts[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), alongX = a[1] === b[1], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    p.box(x, -.12, z, alongX ? len + 1 : 1, .16, alongX ? 1 : len + 1);
    for (let k = 1; k < len / 3; k++) { const t = k * 3 / len, px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t, u = (px - pz) * R2; if (u > 2) p.box(px, -1.6, pz, .35, 1.48, .35); }
  }
  // ships, waves and trees keep the empty paper alive without filling it
  for (const [u, v, s] of [[24, -84, 5], [58, -34, 7], [20, 44, 4], [66, 26, 5], [40, -62, 3]]) { const [x, z] = uv(u, v); p.at(x, -1.6, z, s, props.boat); }
  for (let i = 0; i < 90; i++) { const u = 14 + (i * 37 % 97), v = -100 + (i * 61 % 200), [x, z] = uv(u, v); p.line([[x, -1.6, z], [x + .8, -1.6, z - .8]]); }
  for (let i = 0; i < 46; i++) { const u = -64 + (i * 29 % 62), v = -92 + (i * 53 % 186), [x, z] = uv(u, v); if (Object.values(sites).some(s => Math.abs(x - s.at[0]) < s.size[0] / 2 + 5 && Math.abs(z - s.at[1]) < s.size[1] / 2 + 5) || onRoute(x, z)) continue; const k = 1 + (i % 4) * .22; p.cyl(x, 0, z, .12, 1 * k).cyl(x, 1 * k, z, .85 * k, 2.6 * k, .01, 22); }
}
function onRoute(x, z) { return Object.values(routes).some(r => r.slice(1).some((b, i) => { const a = r[i]; return x > Math.min(a[0], b[0]) - 2 && x < Math.max(a[0], b[0]) + 2 && z > Math.min(a[1], b[1]) - 2 && z < Math.max(a[1], b[1]) + 2; })); }
