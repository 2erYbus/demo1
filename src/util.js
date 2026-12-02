export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches && matchMedia('(min-width: 768px)').matches;

/** Wrap each rendered line of an element in an overflow clip (box extended outside the glyphs). */
export function splitLines(el) {
  if (!el.dataset.text) el.dataset.text = el.textContent.trim();
  el.textContent = '';
  const words = el.dataset.text.split(/\s+/);
  const spans = words.map((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w;
    el.append(s, i < words.length - 1 ? ' ' : '');
    return s;
  });
  const lines = [];
  let top = null;
  spans.forEach((s) => {
    const t = s.offsetTop;
    if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
    lines[lines.length - 1].push(s.textContent);
  });
  el.textContent = '';
  return lines.map((ws) => {
    const ln = document.createElement('span');
    ln.className = 'ln';
    const inn = document.createElement('span');
    inn.className = 'ln__in';
    inn.textContent = ws.join(' ');
    ln.append(inn);
    el.append(ln);
    return inn;
  });
}

/* Clock: Europe/Oslo, digits roll on the minute. */
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit', hour12: false });
export const osloTime = (d = new Date()) => fmt.format(d);

export function mountClocks(gsap) {
  const els = $$('[data-clock]');
  els.forEach((el) => {
    el.innerHTML = '<span class="sr"></span><span class="clk" aria-hidden="true"><span class="d"><i></i></span><span class="d"><i></i></span><span class="sep">:</span><span class="d"><i></i></span><span class="d"><i></i></span></span>';
  });
  const render = (animate) => {
    const str = osloTime();
    els.forEach((el) => {
      el.querySelector('.sr').textContent = str;
      const digits = str.replace(':', '').split('');
      [...el.querySelectorAll('.d')].forEach((d, i) => {
        const cur = d.querySelector('i:last-child');
        if (cur.textContent === digits[i]) return;
        if (!animate || !cur.textContent) { cur.textContent = digits[i]; return; }
        const nw = document.createElement('i');
        nw.textContent = digits[i];
        d.append(nw);
        gsap.fromTo(cur, { yPercent: 0 }, { yPercent: -100, duration: 0.5, ease: 'quart.out' });
        gsap.fromTo(nw, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'quart.out', onComplete: () => { cur.remove(); gsap.set(nw, { clearProps: 'all' }); } });
      });
    });
    const sun = sunsetOslo();
    $$('[data-sunset]').forEach((n) => { n.textContent = sun; });
  };
  render(false);
  const tick = () => { render(!reduce); setTimeout(tick, 60000 - (Date.now() % 60000) + 40); };
  setTimeout(tick, 60000 - (Date.now() % 60000) + 40);
}

/* NOAA sunrise equation for Halden (59.12 N, 11.39 E), shown in Europe/Oslo time. */
export function sunsetOslo(date = new Date()) {
  const lat = 59.12, lon = 11.39, r = Math.PI / 180;
  const jd = date.getTime() / 86400000 + 2440587.5;
  const n = Math.ceil(jd - 2451545.0 + 0.0008);
  const Js = n - lon / 360; // mean solar noon: east of Greenwich is earlier
  const M = (357.5291 + 0.98560028 * Js) % 360;
  const C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r);
  const lam = (M + C + 180 + 102.9372) % 360;
  const Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * lam * r);
  const sinD = Math.sin(lam * r) * Math.sin(23.4397 * r);
  const cosD = Math.cos(Math.asin(sinD));
  const cw = (Math.sin(-0.833 * r) - Math.sin(lat * r) * sinD) / (Math.cos(lat * r) * cosD);
  if (cw > 1 || cw < -1) return '—';
  const jset = Jt + (Math.acos(cw) / r) / 360;
  return osloTime(new Date((jset - 2440587.5) * 86400000));
}
