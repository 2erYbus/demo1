// Usage: node scripts/images.mjs <folder-with-originals>   (originals named <pexels-id>.jpg)
// One grade for every photo: saturation .82, brightness .98, linear(.94, 6) lifts blacks a touch.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
const out = 'public/img';
fs.mkdirSync(out, { recursive: true });

const photos = {
  // hero slides (contemporary Nordic buildings), exposure-normalised to mean L* 40-55
  'hero-a101': { id: 7404306, kind: 'wide', norm: true, pos: 'centre', target: 53.5, box: { l: 0, t: 0.2, w: 0.55 } },
  'hero-a103': { id: 37007316, kind: 'wide', norm: true },
  'a105-house': { id: 20215721, kind: 'wide', norm: true },
  'hero-a102': { id: 38344738, kind: 'wide', pos: 'centre' },
  'a101-interior': { id: 6999630, kind: 'wide', pos: 'centre', extract: { top: 0, h: 0.74 } },
  'a102-detail': { id: 4593942, kind: 'wide', pos: 'centre' },
  'a103-cabin': { id: 18513512, kind: 'wide' },
  'a104-boathouse': { id: 39543122, kind: 'wide' },
  'a104-pier': { id: 39543121, kind: 'wide' },
  'a105-facade': { id: 14538949, kind: 'wide' },
  'mat-pine': { id: 6205567, kind: 'mat' },
  'mat-granite': { id: 7718565, kind: 'mat' },
  'mat-concrete': { id: 13094315, kind: 'mat' },
  'mat-corner': { id: 6252322, kind: 'mat' },
};
const manifest = {};
const exposureLog = [];
async function meanL(img) {
  const { data } = await img.clone().resize(240).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let sum = 0, n = 0;
  for (let i = 0; i < data.length; i += 3) {
    const Y = 0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2]);
    sum += Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
    n++;
  }
  return sum / n;
}
// returns a function (img) => img with exposure adjusted so mean L* sits at the middle of 40-55
let p_force = false;
async function normaliser(base, targetL = 47.5) {
  const before = await meanL(base);
  if (before >= 41 && before <= 54 && !p_force) return { fn: (i) => i, before, after: before };
  const target = targetL;
  let lo = 0.4, hi = 3;
  const apply = (i, v) => i.linear(v, 0);
  let best = 1;
  for (let k = 0; k < 10; k++) {
    const mid = (lo + hi) / 2;
    const L = await meanL(sharp(await apply(base.clone(), mid).png().toBuffer()));
    if (L < target) lo = mid; else hi = mid;
    best = mid;
  }
  const after = await meanL(sharp(await apply(base.clone(), best).png().toBuffer()));
  return { fn: (i) => apply(i, best), before, after };
}
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
// one grade for every photo; a per-photo override (sat, wb gains) is allowed where a photo sits outside the set
const grade = (img, p = {}) => (p.mix ? (i) => i.recomb(p.mix) : (i) => i)(img.modulate({ saturation: p.sat ?? 0.82, brightness: 0.98 }).linear(p.wb ? p.wb.map((g) => 0.94 * g) : 0.94, p.wb ? [6, 6, 6] : 6));
const lab = (r, g, b) => {
  const R = lin(r), G = lin(g), B = lin(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
};
async function labStats(file) {
  const { data, info } = await sharp(file).resize(480).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const A = [], Bs = [], SA = [], SB = [];
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3, [L, a, b] = lab(data[i], data[i + 1], data[i + 2]);
    if (L > 60) { SA.push(a); SB.push(b); }
    if (L > 55) A.push(a);                       // bright pixels: lit windows, snow
    if (y < info.height * 0.15) Bs.push(b);      // sky band
  }
  A.sort((m, n) => m - n);
  const mean = (v) => (v.length ? v.reduce((m, n) => m + n, 0) / v.length : NaN);
  return { aP99: A[Math.floor(A.length * 0.99)], skyB: mean(Bs), snowA: mean(SA), snowB: mean(SB) };
}

for (const [name, p] of Object.entries(photos)) {
  const file = path.join(src, p.id + '.jpg');
  const meta = await sharp(file).metadata();
  // optional explicit extract: keep the top fraction of the frame at the original aspect, centred
  let region = null, W = meta.width, H = meta.height;
  if (p.box) { // explicit 3:2 box in fractions of the source (left, top, width): keeps people and clutter out
    const w = Math.round(meta.width * p.box.w), h = Math.round(w / 1.5);
    region = { left: Math.round(meta.width * p.box.l), top: Math.round(meta.height * p.box.t), width: w, height: h };
    W = w; H = h;
  }
  if (p.extract) {
    const h = Math.round(meta.height * p.extract.h);
    const w = Math.min(meta.width, Math.round(h * (meta.width / meta.height)));
    region = { left: Math.round((meta.width - w) / 2), top: Math.round(meta.height * (p.extract.top || 0)), width: w, height: h };
    W = w; H = h;
  }
  manifest[name] = { id: p.id, w: W, h: H, wide: [], tall: [] };
  const wideWidths = p.kind === 'mat' ? [] : [640, 1024, 1600, 2400].filter((w) => w <= W);
  if (p.kind === 'wide' && W < 1600 && !wideWidths.includes(W)) wideWidths.push(W); // largest honest width
  const cropWidths = p.kind === 'mat' ? [480, 800, 1200] : [480, 800];
  let adjust = (i) => i;
  if (p.norm) {
    let probe = sharp(file).rotate();
    if (region) probe = probe.extract(region);
    probe = grade(probe.resize(480), p);
    const r = await normaliser(sharp(await probe.png().toBuffer()), p.target || 47.5);
    adjust = r.fn;
    exposureLog.push(`${name}: mean L* before ${r.before.toFixed(1)}, after ${r.after.toFixed(1)}`);
  }
  const jobs = [];
  for (const w of wideWidths) jobs.push(p.kind === 'tall' ? { w, h: Math.round((w * 2) / 3), tag: 'w', crop: true, list: 'wide' } : { w, h: Math.round((w * H) / W), tag: 'w', crop: false, list: 'wide' });
  for (const w of cropWidths) jobs.push({ w, h: Math.round(w * 1.25), tag: 'p', crop: true, list: 'tall' });
  for (const j of jobs) {
    let img = sharp(file).rotate();
    if (region) img = img.extract(region);
    img = j.crop ? img.resize(j.w, j.h, { fit: 'cover', position: p.pos || sharp.strategy.attention }) : img.resize(j.w);
    img = adjust(grade(img, p));
    const base = path.join(out, name + '-' + j.tag + j.w);
    await img.clone().avif({ quality: 48, effort: 5 }).toFile(base + '.avif');
    await img.clone().webp({ quality: 72, effort: 5 }).toFile(base + '.webp');
    manifest[name][j.list].push({ w: j.w, h: j.h });
  }
}
fs.mkdirSync('src', { recursive: true });
fs.writeFileSync('src/images.json', JSON.stringify(manifest, null, 1));
for (const [name, p] of Object.entries(photos)) if (p.norm || p.sat) { const st = await labStats(path.join(out, name + '-w' + manifest[name].wide.at(-1).w + '.webp')); exposureLog.push(`${name}: p99 a* of bright pixels ${st.aP99.toFixed(1)}, sky-band mean b* ${st.skyB.toFixed(1)}, snow (L*>60) mean a* ${st.snowA.toFixed(1)} b* ${st.snowB.toFixed(1)}`); }
fs.mkdirSync('.design/qa/round-9', { recursive: true });
fs.writeFileSync('.design/qa/round-9/exposure.txt', exposureLog.join('\n') + '\n');
console.log(exposureLog.join('\n'));
console.log('done');
