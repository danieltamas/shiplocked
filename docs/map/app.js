// Camera, labels, notes and stories. The camera only slides and zooms, over one continuous drawing.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { view, SE, CE, R2 } from './pen.js';
import { makeWorld, routes } from './world.js';
import { act } from './props.js';

const $ = id => document.getElementById(id), stage = $('stage'), still = matchMedia('(prefers-reduced-motion: reduce)');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const byId = new Map();
(function index(node, up, depth) { Object.assign(node, { up, depth }); byId.set(node.id, node); node.kids?.forEach(k => index(k, node, depth + 1)); })(root, null, 0);
const lineage = n => { const l = []; for (; n; n = n.up) l.unshift(n); return l; };

// ---- scene ----
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.prepend(renderer.domElement);
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 900);
cam.position.set(1, 1, 1).setLength(450); cam.lookAt(0, 0, 0);
const uni = { paper: { value: new THREE.Color() }, ink: { value: new THREE.Color() }, zoom: { value: 1 } };
// Faces turned to the right carry hatching. Its spacing follows the zoom, so it stays fine at every scale.
const paper = new THREE.ShaderMaterial({
  uniforms: uni, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
  vertexShader: 'varying vec3 n; varying vec3 w; void main(){ n = mat3(modelMatrix) * normal; w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 n; varying vec3 w; uniform vec3 paper, ink; uniform float zoom;
    float hatch(float c, float s){ float d = abs(fract(c / s) - .5) * s * zoom; return 1. - smoothstep(.25, .95, d); }
    void main(){ float a = 0.; if (n.x > .55) { float s = exp2(ceil(log2(5. / zoom))), px = s * zoom, c = w.y * 1.15 + w.z * .8; a = max(hatch(c, s), hatch(c + s * .5, s) * (px - 5.) / 5.) * .55; }
      gl_FragColor = vec4(mix(paper, ink, a), 1.);
      #include <colorspace_fragment>
    }`,
});
const world = makeWorld(root), layers = [], place = n => world.places.get(n);
const inkOf = (pts, width) => { const g = new LineSegmentsGeometry(); g.setPositions(pts); const m = new LineMaterial({ linewidth: width, transparent: true }); return new LineSegments2(g, m); };
const ink = { thin: [1], bold: [1.6], hot: [3] }, actors = new Map(); // actors: the objects that can act, by node
function shape(pen, l, parent) { // faces and lines of one pen; all parts of an object share its ink
  if (pen.v.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pen.v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pen.n, 3)); parent.add(new THREE.Mesh(g, paper)); }
  for (const [key, from] of [['thin', pen.ink], ['bold', pen.bold], ['hot', pen.hot]]) if (from.length) {
    const o = inkOf(from, ink[key][0]); if (l[key]) o.material = l[key]; else l[key] = o.material;
    if (key === 'hot') { o.renderOrder = 7; o.material.depthTest = false; } parent.add(o);
  }
}
for (const { node, pen, level, kind, k } of world.groups) {
  const l = { node, level, group: new THREE.Group() }; scene.add(l.group); shape(pen, l, l.group); layers.push(l);
  if (!kind) continue;
  const m = {}; for (const v of pen.movers) { const g = new THREE.Group(); g.position.set(...v.at); shape(v.pen, l, g); l.group.add(g); (m[v.name] ||= []).push({ g, at: v.at, k: v.k }); }
  actors.set(node, { m, kind, k, p: 0 }); act[kind](m, 0);
}
function perform(node, p) { const a = actors.get(node); if (a && a.p !== p) { act[a.kind](a.m, p); a.p = p; } }
const cast = n => n.kids ? n.kids.flatMap(cast) : actors.has(n) ? [n] : []; // every object inside a place
function rest() { for (const n of actors.keys()) perform(n, 0); }
// The signed order: one blue capsule on one blue route.
const blue = new THREE.MeshBasicMaterial({ depthTest: false }), pod = new THREE.Group();
pod.add(new THREE.Mesh(new THREE.CapsuleGeometry(.5, 1.1, 8, 20), blue)); pod.children[0].rotation.z = Math.PI / 2; pod.children[0].renderOrder = 9; scene.add(pod);
let trail = null, path = null;

// ---- camera ----
const eye = { x: 0, y: 0, z: 1 }, want = { x: 0, y: 0, z: 1 };
let W = 1, H = 1, focus = null, mode = 'story', flight = null, held = false; // held: keep the chosen place until the person moves
const fit = n => { const p = place(n), k = n === root ? .97 : n.depth === 1 ? .8 : .62; return Math.min(W * k / 2 / p.rx, (H - (n === root ? 46 : 0)) * k / 2 / p.ry); };
const frame = n => { const z = fit(n); return { x: place(n).c[0], y: place(n).c[1] - (n === root ? 16 : 30) / z, z }; };
const screen = ([x, y]) => [W / 2 + (x - eye.x) * eye.z, H / 2 - (y - eye.y) * eye.z];

function fly(to, ms) {
  Object.assign(want, to);
  if (still.matches) { Object.assign(eye, to); flight = null; return; }
  const from = { ...eye }, steps = Math.abs(Math.log2(to.z / from.z)), far = Math.hypot(to.x - from.x, to.y - from.y) * Math.min(to.z, from.z) / W;
  flight = { from, to, t0: performance.now(), ms: ms || clamp(600 + steps * 260 + far * 400, 700, 2200), out: far > .5 && steps < 1.2 ? .55 : 0 };
}
function go(node, how = 'explore') { mode = node === root ? 'story' : how; held = true; stop(); if (node === root) { menu(); return; } fly(frame(node)); setFocus(node); }

function pick(px, py, list) { // the room whose floor is under the pointer, or the nearest object
  let best = null, d = Infinity;
  for (const n of list) { const p = place(n), u = eye.x + (px - W / 2) / eye.z, v = ((p.pos[1] + p.h / 2) * CE - eye.y - (H / 2 - py) / eye.z) / SE; const [w, h] = p.room || [p.w, p.d], [x, y] = screen(p.c);
    const e = n.depth === 3 ? Math.hypot(px - x, py - y) : Math.max(Math.abs((u + v) * R2 - p.pos[0]) / w, Math.abs((v - u) * R2 - p.pos[2]) / h); if (e < d) { d = e; best = n; } }
  return best;
}
let aim = null, aimAt = 0;
function wander() { flight = null; held = false; stop(); if (mode === 'story') { mode = 'explore'; setFocus(focus); } } // the person leaves the story; it keeps its place
function zoom(amount, px, py) { // amount > 0 goes in
  wander();
  const now = performance.now(), base = focus;
  if (amount > 0) {
    if (!aim || now - aimAt > 260 || aim.dir < 0) aim = { dir: 1, line: null };
    // Walk down from the current level, towards what is under the pointer.
    let t = base; if (t.kids) t = pick(px, py, t.kids);
    aim.node = t;
    const max = fit(t) * (t.kids ? 1.05 : 1.25), z = Math.min(want.z * Math.exp(amount), Math.max(max, want.z));
    const k = 1 - Math.exp(-1.7 * amount), c = place(t).c, f = z / want.z;
    const sx = (c[0] - want.x) * want.z * (1 - k), sy = (c[1] - want.y) * want.z * (1 - k); // its place on screen slides to the middle
    want.x = c[0] - sx / (want.z * f); want.y = c[1] - sy / (want.z * f); want.z = z;
  } else {
    aim = { dir: -1 };
    const r = frame(root), z = Math.max(r.z, want.z * Math.exp(amount)), up = base.up || root, u = frame(up), k = z <= r.z ? 1 : 1 - Math.exp(1.5 * amount);
    want.x += (u.x - want.x) * k; want.y += (u.y - want.y) * k; want.z = z;
  }
  aimAt = now;
}
function settleFocus() { // the deepest place that is large and near the middle
  if (flight || held || mode === 'story') return;
  const line = aim?.dir > 0 && performance.now() - aimAt < 700 ? lineage(aim.node) : null; // zooming in: only what was pointed at counts
  let n = root;
  for (;;) {
    if (!n.kids) break;
    const c = line ? line[n.depth + 1] : pick(W / 2, H / 2, n.kids); if (!c) break;
    const p = place(c), [x, y] = screen(p.c);
    if (eye.z > Math.max(fit(c) * .72, n === root ? 0 : fit(n) * 1.12) && Math.abs(x - W / 2) < Math.max(W * .3, p.rx * eye.z) && Math.abs(y - H / 2) < Math.max(H * .3, p.ry * eye.z)) n = c; else break;
  }
  if (n !== focus) setFocus(n);
}

// ---- labels ----
const labels = new Map();
for (const n of byId.values()) if (n !== root) { const b = document.createElement('button'); b.className = 'label l' + n.depth; b.textContent = n.name; b.onclick = () => go(n); b.hidden = true; $('labels').append(b); labels.set(n, b); }
function showLabels() {
  const lit = mode === 'story' ? ends() : shown >= 0 && focus.kids ? [focus.kids[shown]?.id] : [], taken = [];
  for (const [n, b] of labels) {
    const on = n.up === (mode === 'story' && focus !== root && !focus.kids ? focus.up : focus);
    if (b.hidden === on) b.hidden = !on;
    if (!on) continue;
    const [x, y] = screen(place(n).top); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,6px)`;
    b.classList.toggle('lit', lit.includes(n.id));
    const w = b.wide ||= b.offsetWidth, clash = taken.some(([a, c, e]) => Math.abs(a - x) < (w + e) / 2 && Math.abs(c - y) < 22); // the notes still list a hidden one
    b.style.visibility = clash ? 'hidden' : ''; if (!clash) taken.push([x, y, w]);
  }
}

// ---- notes ----
const list = (title, items, tag = 'ul') => items ? `<h2>${title}</h2><${tag}>${items.map(i => `<li>${esc(i)}</li>`).join('')}</${tag.slice(0, 2)}>` : '';
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function setFocus(node) {
  focus = node; if (mode === 'explore') { rest(); shown = -1; since = performance.now(); } notes();
  const hash = '#' + node.id; if (location.hash !== hash && (location.hash || node !== root)) history.replaceState(null, '', hash);
}
function caption(n, name) { const s = $('see'); s.hidden = !n?.see; if (n?.see) s.innerHTML = (name ? `<b>${esc(n.name)}</b> ` : '') + esc(n.see); } // what the drawing is showing
function words(n) {
  const text = [n.lead, ...(n.how || []), ...(n.fits || []), n.see].join(' ');
  const used = glossary.filter(([find, word]) => find.test(text) && !new RegExp(`\\b(An?|The) ${word} is\\b`, 'i').test(text) && !new RegExp(`^${word} is\\b`, 'i').test(text)).slice(0, 4);
  return used.length ? `<h2>Words used here</h2><dl class="words">${used.map(([, w, d]) => `<div><dt>${w}</dt><dd>${d}.</dd></div>`).join('')}</dl>` : '';
}
function notes() {
  const n = focus, inStory = mode === 'story' || n === root;
  $('story').hidden = !inStory; $('note').hidden = inStory;
  if (inStory) { caption(null); return tell(); }
  caption(n);
  const line = lineage(n), sib = n.up.kids, i = sib.indexOf(n), a = sib[i - 1], b = sib[i + 1];
  $('note').innerHTML = `${running ? `<button id="resume">${icon('M15 5l-7 7 7 7')}Back to ${esc(stories[story][0])}, step ${at + 1}</button>` : ''}<nav aria-label="Where you are">${line.slice(0, -1).map(x => `<button data-id="${x.id}">${esc(x.name)}</button>`).join('<i>/</i>')}</nav>
    <h1 tabindex="-1">${esc(n.name)}</h1><p class="lead">${esc(n.lead)}</p>${n.code ? `<pre>${esc(n.code)}</pre>` : ''}
    ${n.fits ? `<dl class="fits">${['Gets', 'Does', 'Passes on'].map((t, i) => `<div><dt>${t}</dt><dd>${esc(n.fits[i])}</dd></div>`).join('')}</dl>` : ''}
    ${n.kids ? `<h2>Inside</h2><div class="kids" id="inside">${n.kids.map(k => `<button data-id="${k.id}"><b>${esc(k.name)}</b><span>${esc(k.sub)}</span></button>`).join('')}</div>` : ''}
    ${list('How it works', n.how, 'ol id="how"')}${list('What this prevents', n.stop)}${list('If something goes wrong', n.fail)}${list('Still to decide', n.open)}${words(n)}
    <div class="next">${a ? `<button data-id="${a.id}">${icon('M15 5l-7 7 7 7')}${esc(a.name)}</button>` : '<span></span>'}${b ? `<button data-id="${b.id}">${esc(b.name)}${icon('M9 5l7 7-7 7')}</button>` : ''}</div>`;
  $('side').scrollTop = 0;
}
$('note').onclick = e => { const b = e.target.closest('button'); if (b?.id === 'resume') step(at, deed); else if (b) { go(byId.get(b.dataset.id)); $('note').querySelector('h1')?.focus({ preventScroll: true }); } };

// ---- stories ----
// A story has steps; a step has a route (action -1) and then the exact actions inside it.
let story = 0, at = 0, deed = -1, began = 0, timer = 0, playing = false, running = false, shown = -1, since = 0;
const steps = () => stories[story][1], now = () => steps()[at], detail = () => inside[story][at], deeds = () => detail()[3];
const leaf = () => byId.get(deeds()[deed][0]);
const ends = () => deed >= 0 ? [deeds()[deed][0]] : now()[2] ? now()[2].split('>') : [now()[3]];
const first0 = () => now()[2] ? -1 : 0;
$('tabs').innerHTML = stories.map(([name], i) => `<button data-i="${i}">${esc(name)}</button>`).join('');
$('plain').textContent = root.lead;
$('whole').innerHTML = root.kids.map(k => `<button data-id="${k.id}"><b>${esc(k.name)}</b><span>${esc(k.fits[1])}</span></button>`).join('');
$('whole').onclick = e => { const b = e.target.closest('button'); if (b) go(byId.get(b.dataset.id)); };
function tell() {
  const all = steps(), last = at === all.length - 1 && deed === deeds().length - 1;
  $('menu').hidden = running; $('run').hidden = !running;
  [...$('tabs').children].forEach((b, i) => b.setAttribute('aria-pressed', i === story));
  $('play').innerHTML = playing ? icon('M8 5v14M16 5v14') + 'Pause' : icon('M7 4l13 8-13 8z') + (last ? 'Play again' : 'Play');
  $('prev').disabled = !at && deed <= first0(); $('next').disabled = last;
  if (!running) return;
  $('name').textContent = stories[story][0]; $('count').textContent = `Step ${at + 1} of ${all.length}`; $('say').textContent = all[at][0];
  $('deeds').innerHTML = deeds().map(([, text], i) => `<li class="${i < deed ? 'done' : i === deed ? 'on' : ''}"${i === deed ? ' aria-current="step"' : ''}><button data-i="${i}">${esc(text)}</button></li>`).join('');
  const [, title, lines] = detail(), whole = title[0] === '=', met = lines.map((_, i) => deeds().findIndex(d => d[2].includes(i)));
  $('data').innerHTML = `<h2>${esc(title.replace('=', ''))}</h2><pre>${lines.map((l, i) => `<span class="${deed >= 0 && deeds()[deed][2].includes(i) ? 'hl' : whole || met[i] <= deed ? (whole && met[i] < deed && met[i] >= 0 ? 'ok' : '') : 'later'}">${esc(l)}</span>`).join('')}</pre>`;
  const on = $('deeds').querySelector('.on'); if (on) { const box = $('scroll'), a = on.offsetTop - box.offsetTop; if (a < box.scrollTop + 60 || a + on.offsetHeight > box.scrollTop + box.clientHeight - 60) box.scrollTo({ top: Math.max(0, a - 90), behavior: still.matches ? 'auto' : 'smooth' }); } else $('scroll').scrollTop = 0;
}
function lay() { // the blue route of this step
  if (trail) { scene.remove(trail); trail.geometry.dispose(); trail = null; } path = null;
  const edge = now()[2]; if (!edge) return;
  const [a, b] = edge.split('>'), pts = (routes[edge] || [...routes[`${b}>${a}`]].reverse()).map(([x, z]) => [x, .4, z]);
  const seg = []; let len = 0; for (let i = 1; i < pts.length; i++) { seg.push(...pts[i - 1], ...pts[i]); len += Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k])); }
  trail = inkOf(seg, 3.5); trail.renderOrder = 8; trail.material.color.copy(blue.color); scene.add(trail);
  path = { pts, len, t0: performance.now() };
}
function look() { // the view that shows this step
  const v = path.pts.map(p => view(...p)).concat(now()[2].split('>').flatMap(id => { const p = place(byId.get(id)); return [[p.c[0] - p.rx, p.c[1] - p.ry], [p.c[0] + p.rx, p.c[1] + p.ry]]; }));
  const xs = v.map(p => p[0]), ys = v.map(p => p[1]), l = Math.min(...xs), r = Math.max(...xs), b = Math.min(...ys), t = Math.max(...ys);
  return { x: (l + r) / 2, y: (b + t) / 2, z: Math.min(W * .92 / (r - l), H * .86 / (t - b), fit(root) * 2.6) };
}
function close(n) { const p = place(n), z = Math.min(W * .2 / p.rx, H * .25 / p.ry); return { x: p.c[0], y: p.c[1] - H * .03 / z, z }; } // near enough to see it work, wide enough to see its neighbours
const spotOf = n => { const { pos: [x, y, z], k } = place(n); return actors.get(n).kind === 'pass' ? [x - .72 * k, y + .3 * k, z] : [x, y + .16 * k, z + .72 * k]; };
let from = null, arrive = 0;
function step(i, d) { // go to action d of step i
  const fresh = i !== at || d < deed || !running, was = running && deed >= 0 && i === at ? leaf() : null;
  if (fresh) rest();
  mode = 'story'; at = i; deed = Math.max(d ?? first0(), first0()); began = performance.now(); lay();
  for (let j = 0; j < deed; j++) perform(byId.get(deeds()[j][0]), 1); // earlier actions stay done
  if (deed < 0) { fly(running ? look() : frame(root)); setFocus(root); }
  else { const n = leaf(), near = was && was.up === n.up; from = near ? spotOf(was) : null; arrive = near && was !== n ? 1000 : was === n ? 150 : 700; perform(n, 0); if (was !== n) fly(close(n), near ? 1000 : 0); arrive = Math.max(arrive, flight && !near ? flight.ms * .8 : 0); setFocus(n.kids ? n : n.depth === 3 ? n.up : n); }
  plan();
}
function move(d) { // one action on or back, across steps
  running = true; let i = at, j = deed + d;
  if (j >= deeds().length) { if (i === steps().length - 1) return false; i++; j = -1; } else if (j < first0()) { if (!i) return false; i--; j = inside[story][i][3].length - 1; }
  step(i, j); return true;
}
function plan() {
  clearTimeout(timer); if (!playing) return;
  const text = deed < 0 ? now()[0] : deeds()[deed][1];
  timer = setTimeout(() => { if (!move(1)) { playing = false; tell(); } }, deed < 0 ? 2600 + text.length * 30 : arrive + Math.max(2600, 900 + text.length * 46));
}
function stop() { playing = false; clearTimeout(timer); }
function menu() { stop(); running = false; mode = 'story'; rest(); step(0, -1); }
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { story = +b.dataset.i; running = true; playing = !still.matches; at = -1; deed = -1; step(0); } };
$('deeds').onclick = e => { const b = e.target.closest('button'); if (b) { stop(); step(at, +b.dataset.i); } };
$('all').onclick = menu;
$('prev').onclick = () => { stop(); move(-1); }; $('next').onclick = () => { stop(); move(1); };
$('play').onclick = () => { if (playing) { stop(); tell(); return; } const over = at === steps().length - 1 && deed === deeds().length - 1; playing = true; if (!running || over) { running = true; at = -1; step(0); } else if (mode === 'story') { plan(); tell(); } else step(at, deed); };
$('look').onclick = () => go(byId.get(deed >= 0 ? deeds()[deed][0] : now()[1]));

// ---- input ----
stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1); zoom(clamp(-d * (e.ctrlKey ? .012 : .0022), -.35, .35), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
const fingers = new Map(); let gap = 0, moved = 0;
const mid = () => { const f = [...fingers.values()], r = stage.getBoundingClientRect(); return [(f[0][0] + f[1][0]) / 2 - r.left, (f[0][1] + f[1][1]) / 2 - r.top, Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1])]; };
stage.addEventListener('pointerdown', e => { fingers.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (fingers.size === 2) gap = mid()[2]; });
addEventListener('pointermove', e => {
  const old = fingers.get(e.pointerId); if (!old) return;
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) { const [x, y, g] = mid(); if (gap && g) zoom(Math.log(g / gap) * 1.5, x, y); gap = g; moved = 99; return; }
  const dx = e.clientX - old[0], dy = e.clientY - old[1]; moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 5) { wander(); eye.x = want.x -= dx / eye.z; eye.y = want.y += dy / eye.z; stage.classList.add('drag'); }
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { fingers.delete(e.pointerId); stage.classList.remove('drag'); });
renderer.domElement.addEventListener('click', e => { if (moved > 5) return; const r = stage.getBoundingClientRect(), k = focus.kids && pick(e.clientX - r.left, e.clientY - r.top, focus.kids); if (k) go(k); });
$('labels').addEventListener('click', e => { if (moved > 5) e.stopPropagation(); }, true);
$('in').onclick = () => zoom(.9, W / 2, H / 2); $('out').onclick = () => go(focus.up || root); $('home').onclick = () => go(root);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const sib = focus.up?.kids, d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (e.key === 'Escape' || e.key === '-') go(focus.up || root); else if (e.key === '+' || e.key === '=') zoom(.6, W / 2, H / 2);
  else if (d) { if (mode === 'story' || !sib) { stop(); move(d); } else { const n = sib[sib.indexOf(focus) + d]; if (n) go(n); } } else return;
  e.preventDefault();
});
addEventListener('hashchange', () => { const n = byId.get(location.hash.slice(1)); if (n && n !== focus) go(n); });

// ---- every frame ----
function colours() {
  const c = getComputedStyle($('probe')); uni.paper.value.set(c.backgroundColor); uni.ink.value.set(c.color); blue.color.set(c.borderTopColor);
  for (const l of layers) { l.thin?.color.copy(uni.ink.value); l.bold?.color.copy(uni.ink.value); l.hot?.color.copy(blue.color); } trail?.material.color.copy(blue.color);
}
let before = 0;
function tick(t) {
  const dt = Math.min(60, t - before); before = t;
  if (flight) {
    const { from, to, t0, ms, out } = flight, x = clamp((t - t0) / ms), e = x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
    eye.z = from.z * (to.z / from.z) ** e * (1 - out * Math.sin(Math.PI * e) * .6);
    const m = Math.abs(to.z / from.z - 1) < .02 ? e : clamp((1 / from.z - 1 / (from.z * (to.z / from.z) ** e)) / (1 / from.z - 1 / to.z)); // keeps the target steady while zooming
    eye.x = from.x + (to.x - from.x) * m; eye.y = from.y + (to.y - from.y) * m;
    if (x === 1) flight = null;
  } else { const k = still.matches ? 1 : 1 - Math.exp(-dt / 85); eye.z *= (want.z / eye.z) ** k; eye.x += (want.x - eye.x) * k; eye.y += (want.y - eye.y) * k; }
  settleFocus();
  Object.assign(cam, { left: eye.x - W / 2 / eye.z, right: eye.x + W / 2 / eye.z, top: eye.y + H / 2 / eye.z, bottom: eye.y - H / 2 / eye.z }); cam.updateProjectionMatrix();
  uni.zoom.value = eye.z;
  const chain = lineage(focus);
  for (const l of layers) { // ink gets finer when a thing is small, and steps back when it is not part of what you look at
    const p = place(l.node), px = l.level ? Math.min(p.rx, p.ry) * eye.z : 999, [x, y] = screen(p.c);
    const seen = !l.level || (Math.abs(x - W / 2) < W / 2 + p.rx * eye.z * 1.6 && Math.abs(y - H / 2) < H / 2 + p.ry * eye.z * 2.5);
    l.group.visible = seen;
    if (!seen) continue;
    const near = focus === root || !l.level || chain.includes(l.node) || lineage(l.node).includes(focus), dim = near ? 1 : .3;
    l.dim = (l.dim ?? dim) + (dim - (l.dim ?? dim)) * .12;
    if (l.thin) { l.thin.linewidth = clamp(px / 45, .45, 1.25); l.thin.opacity = clamp(px / 24, .4, .92) * l.dim; }
    if (l.hot) { l.hot.linewidth = clamp(px / 40, .5, 3.2); l.hot.opacity = l.dim; }
    if (l.bold) { l.bold.linewidth = clamp(l.level ? px / 30 : eye.z / 4, .8, 2.1); l.bold.opacity = l.dim; }
  }
  drive(t);
  showLabels(); renderer.render(scene, cam); requestAnimationFrame(tick);
}
const HOLD = 1500;
function drive(t) { // moves the objects and the capsule
  const inStory = mode === 'story'; pod.visible = false; if (trail) trail.visible = inStory && deed < 0; $('tag').hidden = true;
  if (inStory && deed >= 0) { // the capsule goes to the object, then the object works on it
    const n = leaf(), e = t - began, p = still.matches ? 1 : clamp((e - arrive) / HOLD), to = spotOf(n), x = from && !still.matches ? clamp(e / Math.max(arrive, 1)) : 1, f = x * x * (3 - 2 * x), k = place(n).k;
    perform(n, p); pod.visible = true; pod.scale.setScalar(.15 * k); pod.rotation.y = 0;
    pod.position.set(...to.map((v, i) => from ? from[i] + (v - from[i]) * f : v)); pod.position.y += .1 * k; tag(detail()[0]);
  } else if (inStory && path) {
    const s = clamp(16 / eye.z, .25, 1.7); pod.visible = true; pod.scale.setScalar(s);
    let go = still.matches ? path.len * .5 : Math.min(path.len, ((t - path.t0) % 3400) / 2900 * path.len);
    for (let i = 1; i < path.pts.length; i++) { const a = path.pts[i - 1], b = path.pts[i], l = Math.hypot(...b.map((v, k) => v - a[k])); if (go <= l || i === path.pts.length - 1) { const f = l ? clamp(go / l) : 0; pod.position.set(...a.map((v, k) => v + (b[k] - v) * f)); pod.rotation.y = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); break; } go -= l; }
    pod.position.y += .5 * s; if (running) tag(detail()[0]);
  } else if (!inStory && focus !== root && !still.matches) { // exploring: what you look at shows how it works, again and again
    const e = t - since - 900; if (e < 0) return;
    const parts = focus.kids || [focus], n = focus.kids ? parts.length : focus.how?.length || 1, each = 3800, run = n * each, c = e % (run + 1900), back = clamp((c - run - 1300) / 600);
    if (focus.kids) parts.forEach((k, i) => cast(k).forEach((o, j, all) => perform(o, clamp((c - i * each - j * 1500 / all.length) / 1700) * (1 - back)))); // one part at a time
    else { const l = e % 4600; perform(focus, clamp(l / 2200) * (1 - clamp((l - 4000) / 600))); } // the same movement again and again, while the steps are read
    point(c < run ? Math.floor(c / each) : -1, parts);
  }
}
function point(i, parts) { // marks the line that is being shown
  if (i === shown) return; shown = i;
  if (focus.kids) i >= 0 ? caption(parts[i], true) : caption(focus);
  const rows = focus.kids ? $('inside')?.children : $('how')?.children; if (!rows) return;
  const real = focus.kids && i >= 0 ? focus.kids.indexOf(parts[i]) : i; shown = i; [...rows].forEach((r, j) => r.classList.toggle('on', j === real));
}
function tag(text) { const g = $('tag'), { x, y, z } = pod.position, [a, b] = screen(view(x, y, z)); g.hidden = false; if (g.textContent !== text) g.textContent = text; g.style.transform = `translate(${a.toFixed(1)}px,${(b - 13 * pod.scale.x * eye.z / 13 - 8).toFixed(1)}px) translate(-50%,-100%)`; }
function size() { W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H); const f = mode === 'story' && running ? (deed < 0 ? look() : close(leaf())) : frame(focus || root); Object.assign(want, f); Object.assign(eye, f); flight = null; }
new ResizeObserver(size).observe(stage);
new MutationObserver(colours).observe(document.documentElement, { attributes: true }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colours);
W = stage.clientWidth; H = stage.clientHeight; colours();
const first = byId.get(location.hash.slice(1));
if (first && first !== root) { mode = 'explore'; held = true; setFocus(first); } else step(0, -1);
size(); $('wait')?.remove(); requestAnimationFrame(tick);
