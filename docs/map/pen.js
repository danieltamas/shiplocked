// The drawing kit. A Pen collects paper-coloured faces (they hide what is behind) and ink lines.
// The view never rotates, so the outline of every round shape can be drawn once, for this one angle.
export const EL = Math.atan(1 / Math.SQRT2), SE = Math.sin(EL), CE = Math.cos(EL), R2 = Math.SQRT1_2;
export const view = (x, y, z) => [(x - z) * R2, y * CE - (x + z) * R2 * SE];
const RIGHT = [R2, 0, -R2], UP = [-SE * R2, CE, -SE * R2];
const TAU = Math.PI * 2;

export class Pen {
  constructor() { this.v = []; this.n = []; this.ink = []; this.bold = []; this.hot = []; this.movers = []; this.o = [0, 0, 0]; this.s = 1; }
  at(x, y, z, s, fn) { // draw fn in a smaller space placed at x, y, z
    const { o, s: k } = this;
    this.o = [o[0] + x * k, o[1] + y * k, o[2] + z * k]; this.s = k * s; fn(this); this.o = o; this.s = k; return this;
  }
  move(name, x, y, z, fn) { // a working part: drawn around its own pivot, so it can turn and slide
    const pen = new Pen(); pen.s = this.s; pen.full = true; fn(pen); this.movers.push({ name, pen, at: this.p([x, y, z]), k: this.s }); return this;
  }
  p(a) { const { o, s } = this; return [o[0] + a[0] * s, o[1] + a[1] * s, o[2] + a[2] * s]; }
  face(pts, n) { const q = pts.map(a => this.p(a)); for (let i = 1; i < q.length - 1; i++) { this.v.push(...q[0], ...q[i], ...q[i + 1]); this.n.push(...n, ...n, ...n); } return this; }
  line(pts, bold) { const q = pts.map(a => this.p(a)), t = bold ? this.bold : this.ink; for (let i = 1; i < q.length; i++) t.push(...q[i - 1], ...q[i]); return this; }
  box(x, y, z, w, h, d, bold) { // x and z are the centre, y is the base
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, g = y + h;
    this.face([[a, g, e], [a, g, f], [b, g, f], [b, g, e]], [0, 1, 0]).face([[b, y, e], [b, g, e], [b, g, f], [b, y, f]], [1, 0, 0]).face([[a, y, f], [b, y, f], [b, g, f], [a, g, f]], [0, 0, 1]);
    this.line([[a, y, f], [a, g, f], [a, g, e], [b, g, e], [b, y, e], [b, y, f], [a, y, f]], bold);
    if (this.full) this.line([[a, y, f], [a, y, e], [b, y, e]]).line([[a, y, e], [a, g, e]]); // it may turn, so draw the far edges too
    return this.line([[a, g, f], [b, g, f], [b, g, e]]).line([[b, g, f], [b, y, f]]);
  }
  ring(x, y, z, r, seg = 40, from = 0, to = TAU) { const q = []; for (let i = 0; i <= seg; i++) { const a = from + (to - from) * i / seg; q.push([x + r * Math.cos(a), y, z + r * Math.sin(a)]); } return this.line(q); }
  cyl(x, y, z, r, h, top = r, seg = 36) {
    const c = (a, k, yy) => [x + k * Math.cos(a), yy, z + k * Math.sin(a)], cap = [];
    for (let i = 0; i < seg; i++) {
      const a = TAU * i / seg, b = TAU * (i + 1) / seg, m = (a + b) / 2;
      this.face([c(a, r, y), c(a, top, y + h), c(b, top, y + h), c(b, r, y)], [Math.cos(m), .1, Math.sin(m)]);
      cap.push(c(a, top, y + h));
    }
    if (top > .001) this.face(cap.reverse(), [0, 1, 0]).ring(x, y + h, z, top);
    this.ring(x, y, z, r);
    for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) this.line([c(a, r, y), c(a, top, y + h)]);
    return this;
  }
  tub(x, y, z, r, h, wall = .12) { // open round vessel: you see its inner wall
    this.cyl(x, y, z, r, h);
    const k = r - wall, q = [], n = 36;
    for (let i = 0; i < n; i++) q.push([x + k * Math.cos(TAU * i / n), y + h + .004, z + k * Math.sin(TAU * i / n)]);
    this.ring(x, y + h + .006, z, k);
    for (let i = 1; i < 5; i++) this.ring(x, y + h + .006, z, k * (1 - i * .19), 40, Math.PI * .8, Math.PI * 1.7);
    return this;
  }
  disc(x, y, z, r) { // a ball: always a circle for the viewer
    const q = []; for (let i = 0; i <= 28; i++) { const a = TAU * i / 28, c = r * Math.cos(a), s = r * Math.sin(a); q.push([x + RIGHT[0] * c + UP[0] * s, y + UP[1] * s, z + RIGHT[2] * c + UP[2] * s]); }
    return this.face(q.slice(0, -1), [0, 1, 0]).line(q);
  }
  wheel(x, y, z, r, teeth = 0, spokes = 6) { // stands upright, faces +z
    const q = [], n = teeth ? teeth * 4 : 36;
    for (let i = 0; i <= n; i++) { const a = TAU * i / n, k = teeth && i % 4 < 2 ? r * 1.14 : r; q.push([x + k * Math.cos(a), y + k * Math.sin(a), z]); }
    this.face(q.slice(0, -1), [0, 0, 1]).line(q);
    const c = (k, a) => [x + k * Math.cos(a), y + k * Math.sin(a), z + .002];
    for (const k of [r * .78, r * .2]) this.line(Array.from({ length: 33 }, (_, i) => c(k, TAU * i / 32)));
    for (let i = 0; i < spokes; i++) this.line([c(r * .2, TAU * i / spokes), c(r * .78, TAU * i / spokes)]);
    return this;
  }
  gable(x, y, z, w, h, d) { // roof with the ridge along x
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, g = y + h;
    this.face([[a, y, f], [b, y, f], [b, g, z], [a, g, z]], [0, .6, .6]).face([[b, y, e], [b, g, z], [b, y, f]], [1, 0, 0]);
    this.line([[a, y, f], [b, y, f], [b, g, z], [a, g, z], [a, y, f]]).line([[b, g, z], [b, y, e]]);
    for (let i = 1; i < w / .35; i++) this.line([[a + i * .35, y, f], [a + i * .35, g, z]]);
    return this;
  }
  bars(x, y, z, w, h, n) { for (let i = 0; i <= n; i++) this.line([[x + w * i / n, y, z], [x + w * i / n, y + h, z]]); return this; }
  arch(x, y, z, w, h) { // doorway outline on a face looking to +z
    const q = [[x - w / 2, y, z]]; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); q.push([x + w / 2 * Math.cos(a), y + h - w / 2 + w / 2 * Math.sin(a), z]); }
    q.push([x + w / 2, y, z]); return this.line(q);
  }
  person(x, z, s = 1, y = 0) { return this.at(x, y, z, s, p => p.cyl(0, 0, 0, .13, .42, .07, 14).disc(0, .53, 0, .095)); }
}
