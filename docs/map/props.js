// Small working objects, each about one unit wide. props draws them; act moves their parts for p from 0 to 1.
const TAU = Math.PI * 2;
const spin = (p, name, x, y, z, r, ...rest) => p.move(name, x, y, z, q => q.wheel(0, 0, 0, r, ...rest));
const plinth = p => p.cyl(0, 0, 0, .42, .1);

export const props = {
  person: p => plinth(p).move('man', 0, .1, 0, q => q.person(0, 0, 1.5)),
  crown: p => { p.cyl(0, 0, 0, .46, .1).cyl(0, .1, 0, .36, .12).person(0, 0, 1.5, .22); p.move('crown', 0, 1.14, 0, q => q.line([[-.12, 0, 0], [-.14, .14, 0], [-.05, .06, 0], [0, .16, 0], [.05, .06, 0], [.14, .14, 0], [.12, 0, 0], [-.12, 0, 0]], 1)); },
  machine: p => { plinth(p).box(0, .1, 0, .3, .1, .3).cyl(0, .2, 0, .06, .3); p.move('arm', 0, .5, 0, q => q.box(0, 0, 0, .16, .14, .16).line([[0, .1, 0], [.3, .46, 0], [.5, .1, 0]], 1).box(.3, .42, 0, .09, .09, .09).line([[.43, -.02, 0], [.5, .1, 0], [.57, -.02, 0]], 1)); },
  key: p => { p.box(0, 0, 0, .9, .16, .6).box(0, .16, 0, .7, .06, .42); p.move('key', 0, .62, 0, q => q.wheel(-.24, 0, 0, .2, 0, 0).box(.16, -.05, 0, .56, .1, .06).box(.3, -.2, 0, .07, .16, .06).box(.41, -.16, 0, .07, .12, .06)); },
  desk: p => { p.box(0, .38, 0, .95, .07, .6); for (const x of [-.4, .4]) p.box(x, 0, .22, .07, .38, .07).box(x, 0, -.22, .07, .38, .07); p.box(.28, .45, -.08, .2, .24, .12); p.move('sheet', -.22, .455, 0, q => q.box(0, 0, 0, .3, .015, .34).line([[-.08, .02, -.08], [.08, .02, -.08]]).line([[-.08, .02, 0], [.08, .02, 0]])); p.person(0, -.5, 1.2); },
  scroll: p => { p.box(0, 0, 0, .8, .3, .55).box(0, .3, 0, .66, .02, .42); for (let i = 0; i < 5; i++) p.move('line', -.24, .33, -.13 + i * .065, q => q.line([[0, 0, 0], [i === 4 ? .24 : .48, 0, 0]], 1)); p.cyl(-.33, .3, 0, .045, .06).cyl(.33, .3, 0, .045, .06); },
  stamp: p => { p.box(0, 0, 0, .8, .18, .6).box(0, .18, 0, .46, .04, .34).box(-.3, .18, 0, .1, .75, .14).box(0, .83, 0, .7, .1, .14); p.move('mark', .05, .225, 0, q => { const c = []; for (let i = 0; i <= 24; i++) c.push(...(i ? [...q.p([.1 * Math.cos(TAU * (i - 1) / 24), 0, .1 * Math.sin(TAU * (i - 1) / 24)]), ...q.p([.1 * Math.cos(TAU * i / 24), 0, .1 * Math.sin(TAU * i / 24)])] : [])); q.hot.push(...c, ...q.p([-.05, 0, 0]), ...q.p([-.01, 0, .04]), ...q.p([-.01, 0, .04]), ...q.p([.06, 0, -.05])); }); p.move('ram', .05, .46, 0, q => q.cyl(0, .09, 0, .05, .28).cyl(0, 0, 0, .15, .1)); },
  door: p => { for (const x of [-.4, .4]) p.box(x, 0, 0, .16, 1, .2); p.box(0, 1, 0, .96, .16, .2); for (const s of [-1, 1]) p.move(s < 0 ? 'left' : 'right', s * .32, 0, 0, q => q.box(-s * .16, 0, 0, .3, .98, .05).box(-s * .27, .46, .04, .04, .04, .04)); },
  pass: p => { p.box(0, 0, -.42, .22, 1.05, .16).box(0, 1.05, 0, .22, .16, 1); for (const s of [-1, 1]) p.move(s < 0 ? 'near' : 'far', 0, 0, s * .34, q => q.box(0, 0, -s * .165, .05, 1.02, .32)); p.box(0, 0, .42, .22, 1.05, .16); p.move('lamp', .12, 1.1, 0, q => { for (const z of [-.06, 0, .06]) q.hot.push(...q.p([0, -.02, z]), ...q.p([0, .08, z])); }); },
  lockdoor: p => { p.box(0, 0, 0, .95, 1.15, .2).arch(0, 0, .102, .56, .92).line([[0, 0, .102], [0, .92, .102]]); for (const y of [.25, .5, .72]) p.move('bar', 0, y, .14, q => q.box(0, 0, 0, .74, .07, .05)); },
  clock: p => { p.box(0, 0, 0, .6, .12, .4).box(0, .12, 0, .44, .3, .28).wheel(0, .72, .1, .34, 0, 12); p.move('minute', 0, .72, .11, q => q.line([[0, 0, 0], [0, .25, 0]], 1)).move('hour', 0, .72, .11, q => q.line([[0, 0, 0], [.13, .07, 0]], 1)); },
  words: p => { p.box(0, 0, 0, 1.05, .08, .4); for (let i = 0; i < 3; i++) p.move('word', -.32 + i * .32, .08, 0, q => { const h = .46 + i * .14; q.box(0, 0, 0, .24, h, .24); for (let j = 1; j < 4; j++) q.line([[-.07, .12 * j, .122], [.07, .12 * j, .122]]); }); },
  crate: p => { p.box(-.15, 0, 0, .55, .5, .55).line([[-.42, 0, .277], [.12, .5, .277]]).line([[-.42, .5, .277], [.12, 0, .277]]).box(.33, 0, .1, .34, .32, .34); p.move('top', -.15, .5, 0, q => q.box(0, 0, 0, .36, .3, .36).line([[-.18, .15, .182], [.18, .15, .182]])); },
  drawers: p => { p.box(0, 0, 0, .9, 1.1, .45); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const x = -.3 + c * .3, y = .05 + r * .205; p.line([[x - .13, y, .227], [x + .13, y, .227], [x + .13, y + .18, .227], [x - .13, y + .18, .227], [x - .13, y, .227]]).line([[x - .04, y + .1, .227], [x + .04, y + .1, .227]]); } p.move('drawer', 0, .465, .1, q => q.box(0, 0, 0, .26, .17, .26).box(0, .06, .14, .08, .03, .03)); },
  plug: p => { p.box(0, 0, 0, .9, .14, .7); for (const x of [-.24, .2]) { p.tub(x, .14, 0, .19, .3, .04); for (let i = 1; i < 3; i++) p.ring(x, .14 + i * .1, 0, .19, 20, -.8, 2.4); } p.move('cable', -.02, .5, 0, q => q.line([[-.22, 0, 0], [-.22, .3, 0], [.22, .3, 0], [.22, 0, 0]], 1).box(-.22, -.05, 0, .09, .1, .09).box(.22, -.05, 0, .09, .1, .09)); },
  tank: p => { p.cyl(0, 0, 0, .46, .1).cyl(0, .1, 0, .36, .8).cyl(0, .9, 0, .24, .08).box(.3, .1, .3, .08, .5, .08); p.move('level', 0, .1, 0, q => { for (const y of [0, .03, .06]) { const a = []; for (let i = 0; i <= 20; i++) a.push([.364 * Math.cos(-.78 + i * .157), y, .364 * Math.sin(-.78 + i * .157)]); q.line(a, 1); } }); },
  tanks: p => p.at(-.2, 0, -.1, .75, props.tank).at(.27, 0, .22, .55, props.tank),
  wall: p => { p.box(0, 0, 0, 1, .8, .2); for (let r = 0; r < 5; r++) { p.line([[-.5, r * .16, .102], [.5, r * .16, .102]]); for (let c = 0; c < 5; c++) { const x = -.5 + (c + (r % 2) / 2) * .2; p.line([[x, r * .16, .102], [x, r * .16 + .16, .102]]); } } p.move('hatch', 0, 0, .12, q => q.box(0, 0, 0, .26, .36, .04).bars(-.1, .04, .022, .2, .28, 4)); },
  gear: p => { p.box(0, 0, 0, .9, .14, .5); spin(p, 'big', -.16, .52, .05, .3, 12); spin(p, 'small', .28, .34, .1, .16, 8, 4); },
  crane: p => { p.box(0, 0, 0, .7, .12, .6).box(-.2, .12, 0, .1, 1.05, .1).box(.1, 1.1, 0, .86, .07, .08).line([[-.2, .8, 0], [.1, 1.1, 0]]); p.move('hook', .42, 1.1, 0, q => q.line([[0, 0, 0], [0, -.38, 0]]).box(0, -.64, 0, .26, .26, .26)); },
  valve: p => { p.box(0, 0, 0, .8, .1, .5).cyl(0, .1, 0, .09, .4).box(-.33, .22, 0, .3, .14, .14).box(.33, .22, 0, .3, .14, .14); spin(p, 'turn', 0, .66, .06, .27, 0, 5); },
  scale: p => { p.cyl(0, 0, 0, .28, .08).cyl(0, .08, 0, .035, .85); p.move('beam', 0, .9, 0, q => q.line([[-.42, 0, 0], [.42, 0, 0]], 1)); for (const s of [-1, 1]) p.move(s < 0 ? 'panl' : 'panr', s * .42, .9, 0, q => q.line([[-.15, -.4, 0], [0, 0, 0], [.15, -.4, 0]]).cyl(0, -.44, 0, .17, .05).box(0, -.39, 0, .13, .13, .13)); },
  canister: p => { p.box(0, 0, 0, .9, .12, .5); for (const x of [-.28, 0, .28]) { p.tub(x, .12, 0, .11, .5, .03); p.move('lid', x, .62, 0, q => q.cyl(0, 0, 0, .13, .06)); } },
  book: p => { p.box(0, 0, 0, .9, .12, .6).box(0, .12, 0, .8, .06, .52).line([[0, .182, -.26], [0, .182, .26]]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.line([[s * .08, .184, -.15 + i * .09], [s * .32, .184, -.15 + i * .09]]); p.move('page', 0, .19, 0, q => q.box(.19, 0, 0, .37, .012, .48)); },
  numbers: p => { p.box(0, 0, 0, 1.1, .08, .42); for (let i = 0; i < 6; i++) if (i !== 4) p.move('n', -.42 + i * .17, .08, 0, q => q.box(0, 0, 0, .11, .7, .3).line([[-.03, .5, .152], [.03, .5, .152]])); },
  tree: p => {
    p.box(0, 0, 0, 1.1, .06, .5); const at = (r, i) => [-.48 + (i + .5) * .96 / (8 >> r), .06 + r * .29, 0];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8 >> r; i++) { const [x, y] = at(r, i); p.box(x, y, 0, .085, .085, .085); if (r) for (const d of [-1, 1]) p.line([[x, y, .043], [x + d * .24 / (8 >> r), y - .205, .043]]); }
    const q = [[0, 5], [1, 2], [2, 1], [3, 0]].map(a => { const [x, y] = at(...a); return [x, y + .04, .05]; });
    for (let i = 1; i < 4; i++) p.move('path', ...q[i - 1], s => s.hot.push(0, 0, 0, ...s.p(q[i].map((v, k) => v - q[i - 1][k]))));
  },
  beacon: p => { p.box(0, 0, 0, .6, .12, .6).cyl(0, .12, 0, .2, .85, .11).cyl(0, .97, 0, .17, .04).cyl(0, 1.01, 0, .08, .14).cyl(0, 1.15, 0, .13, .1, .01); for (const y of [.4, .66]) p.ring(0, y, 0, .165, 20, -.8, 2.3); p.move('beam', 0, 1.08, 0, q => { for (const s of [-1, 1]) q.hot.push(...q.p([s * .1, 0, 0]), ...q.p([s * .8, .1, 0]), ...q.p([s * .1, 0, 0]), ...q.p([s * .8, -.1, 0])); }); },
  pit: p => { p.tub(0, 0, 0, .46, .22, .07).box(0, .22, -.42, .1, .62, .08).line([[0, .8, -.4], [0, .8, 0]], 1); p.move('bucket', 0, .24, 0, q => q.box(0, 0, 0, .2, .16, .2).line([[0, .16, 0], [0, .4, 0]], 1)); },
  tube: p => { p.box(-.36, 0, 0, .3, .6, .5).box(.36, 0, 0, .3, .6, .5).box(0, .18, 0, .44, .08, .26); p.move('slug', 0, .26, 0, q => q.box(0, 0, 0, .16, .14, .14)); },
  cage: p => { p.box(0, 0, 0, .8, .08, .8).box(0, .08, 0, .36, .36, .36); p.move('bars', 0, .08, 0, q => { q.bars(-.36, 0, .36, .72, .82, 8); for (let i = 0; i <= 8; i++) q.line([[.36, 0, -.36 + i * .09], [.36, .82, -.36 + i * .09]]); q.line([[-.36, .82, .36], [.36, .82, .36], [.36, .82, -.36], [-.36, .82, -.36], [-.36, .82, .36]], 1); }); },
  gauge: p => { p.box(0, 0, -.05, .9, .3, .5).box(0, .3, -.18, .9, .5, .16); for (const x of [-.27, 0, .27]) { p.wheel(x, .56, -.095, .11, 0, 0); p.move('needle', x, .56, -.09, q => q.line([[0, 0, 0], [0, .085, 0]], 1)); } for (let i = 0; i < 5; i++) p.move('lever', -.3 + i * .15, .3, .08, q => q.line([[0, 0, 0], [0, .13, 0]], 1).box(0, .11, 0, .04, .04, .04)); },
  swap: p => { p.box(0, 0, 0, 1, .08, .9).cyl(0, .08, 0, .42, .05); p.move('plate', 0, .135, 0, q => q.box(-.2, 0, 0, .24, .5, .24).box(.2, 0, 0, .24, .3, .24).line([[-.2, .52, 0], [-.2, .72, 0], [-.05, .66, 0], [-.2, .6, 0]], 1)); },
  boat: p => p.move('hull', 0, 0, 0, q => { q.full = false; q.face([[-.5, .22, -.16], [-.5, .22, .16], [.3, .22, .16], [.55, .22, 0], [.3, .22, -.16]], [0, 1, 0]).face([[-.42, 0, .12], [.26, 0, .12], [.3, .22, .16], [-.5, .22, .16]], [0, 0, 1]).face([[.26, 0, .12], [.45, 0, 0], [.55, .22, 0], [.3, .22, .16]], [1, 0, 0]).line([[-.5, .22, .16], [.3, .22, .16], [.55, .22, 0], [.3, .22, -.16], [-.5, .22, -.16], [-.5, .22, .16], [-.42, 0, .12], [.26, 0, .12], [.45, 0, 0], [.55, .22, 0]], 1).box(-.2, .22, 0, .3, .18, .2).line([[.05, .22, 0], [.05, .75, 0]]); }),
  stairs: p => { for (let i = 0; i < 5; i++) p.box(-.36 + i * .18, 0, 0, .18, .14 * (i + 1), .5); p.move('man', -.36, .14, 0, q => q.person(0, 0, .8)); },
};

const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const part = (p, i, n) => ease(p * n - i); // the i-th of n movements in a row
const slide = (m, name, axis, v) => m[name]?.forEach(o => o.g.position[axis] = o.at['xyz'.indexOf(axis)] + v * o.k);
const turn = (m, name, axis, a) => m[name]?.forEach(o => o.g.rotation[axis] = a);
const lift = p => Math.sin(Math.PI * ease(p)); // up and back down
const open = (m, a, b, p) => { turn(m, a, 'y', -1.75 * p); turn(m, b, 'y', 1.75 * p); };

export const act = {
  person: (m, p) => slide(m, 'man', 'y', .22 * Math.abs(Math.sin(TAU * p))),
  crown: (m, p) => slide(m, 'crown', 'y', .5 * (1 - ease(p)) * (p > 0)),
  machine: (m, p) => turn(m, 'arm', 'y', -1.9 * Math.sin(TAU * ease(p))),
  key: (m, p) => { slide(m, 'key', 'y', -.16 * ease(p * 2)); turn(m, 'key', 'x', Math.PI * ease(p * 2 - 1)); },
  desk: (m, p) => slide(m, 'sheet', 'x', .3 * ease(p)),
  scroll: (m, p) => m.line.forEach((o, i) => o.g.scale.x = p === 0 ? 1 : Math.max(.001, part(p, i, 5))),
  stamp: (m, p) => { slide(m, 'ram', 'y', -.235 * lift(p)); m.mark[0].g.visible = p > .5; },
  door: (m, p) => open(m, 'left', 'right', -ease(p)),
  pass: (m, p) => { open(m, 'near', 'far', -ease(p * 2 - 1)); m.lamp[0].g.visible = p > .5; },
  lockdoor: (m, p) => m.bar.forEach((o, i) => o.g.position.x = o.at[0] + .9 * o.k * (p === 0 ? 0 : 1 - part(p, i, 3)) * (i % 2 ? -1 : 1)),
  clock: (m, p) => { turn(m, 'minute', 'z', -TAU * 2 * ease(p)); turn(m, 'hour', 'z', -TAU / 6 * ease(p)); },
  words: (m, p) => m.word.forEach((o, i) => o.g.scale.y = p === 0 ? 1 : Math.max(.04, part(p, i, 3))),
  crate: (m, p) => slide(m, 'top', 'y', .7 * (1 - ease(p)) * (p > 0)),
  drawers: (m, p) => slide(m, 'drawer', 'z', .3 * ease(p)),
  plug: (m, p) => slide(m, 'cable', 'y', p === 0 ? 0 : .4 * (1 - ease(p)) - .04),
  tank: (m, p) => m.level.forEach(o => o.g.position.y = o.at[1] + (.12 + .55 * ease(p)) * o.k),
  tanks: (m, p) => act.tank(m, p),
  wall: (m, p) => slide(m, 'hatch', 'y', .34 * ease(p)),
  gear: (m, p) => { turn(m, 'big', 'z', TAU * ease(p)); turn(m, 'small', 'z', -TAU * 1.5 * ease(p)); },
  crane: (m, p) => { slide(m, 'hook', 'x', -.34 * ease(p * 2 - .6)); slide(m, 'hook', 'y', -.32 * (1 - ease(p * 2)) * (p > 0) - .3 * ease(p * 2.4 - 1.4)); },
  valve: (m, p) => turn(m, 'turn', 'z', -TAU * .8 * ease(p)),
  scale: (m, p) => { const a = .3 * (1 - ease(p)) * Math.cos(p * 9) * (p > 0); turn(m, 'beam', 'z', a); slide(m, 'panl', 'y', -.42 * Math.sin(a)); slide(m, 'panr', 'y', .42 * Math.sin(a)); },
  canister: (m, p) => m.lid.forEach((o, i) => o.g.position.y = o.at[1] + .35 * o.k * (p === 0 ? 0 : 1 - part(p, i, 3))),
  book: (m, p) => turn(m, 'page', 'z', Math.PI * ease(p)),
  numbers: (m, p) => m.n.forEach((o, i) => o.g.scale.y = p === 0 ? 1 : Math.max(.03, part(p, i, 5))),
  tree: (m, p) => m.path.forEach((o, i) => o.g.scale.setScalar(p === 0 ? 1 : Math.max(.001, part(p, i, 3)))),
  beacon: (m, p) => { m.beam[0].g.visible = p > .02; turn(m, 'beam', 'y', TAU * ease(p) - .6); },
  pit: (m, p) => slide(m, 'bucket', 'y', .22 * ease(p)),
  tube: (m, p) => slide(m, 'slug', 'x', -.13 + .26 * ease(p)),
  cage: (m, p) => slide(m, 'bars', 'y', .85 * (1 - ease(p)) * (p > 0)),
  gauge: (m, p) => { m.needle.forEach((o, i) => o.g.rotation.z = 1.9 - 2.9 * part(p, i, 3)); m.lever.forEach((o, i) => o.g.rotation.x = -.5 + part(p, i, 5)); },
  swap: (m, p) => turn(m, 'plate', 'y', Math.PI * ease(p)),
  boat: (m, p) => { slide(m, 'hull', 'y', .07 * Math.sin(TAU * 2 * p)); slide(m, 'hull', 'x', .25 * lift(p)); },
  stairs: (m, p) => { const s = p * 4, i = Math.floor(s), f = s - i; slide(m, 'man', 'x', .18 * (i + ease(f))); slide(m, 'man', 'y', .14 * (i + ease(f * 1.6)) + .06 * Math.sin(Math.PI * f)); },
};
