import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduce, finePointer } from './util.js';
import { projects, picture, alts, credits } from './data.js';

const EASE_IO = 'quart.inOut';
let lastTrigger = null;
let lenisRef = null;
const canVT = typeof document.startViewTransition === 'function' && !reduce;

const previewPic = (p) => picture(p.preview, 'p', { sizes: '(min-width:768px) 28vw, 88px', alt: '' });

export function initWork(lenis) {
  lenisRef = lenis;
  const list = $('[data-list]');
  list.innerHTML = projects.map((p, i) => `
    <li><button class="row" type="button" data-i="${i}" aria-haspopup="dialog">
      <span class="row__thumb" aria-hidden="true">${picture(p.preview, 'p', { sizes: '96px', alt: '' })}</span>
      <span class="row__meta"><span class="row__no">${p.no}</span> <span class="row__where">${p.short}</span></span> 
      <span class="row__name">${p.name}</span>
      <span class="row__rule" aria-hidden="true"></span>
    </button></li>`).join('');

  const rows = $$('.row', list);
  rows.forEach((r) => r.addEventListener('click', () => openDetail(+r.dataset.i, r)));

  if (!reduce) {
    rows.forEach((r) => {
      const scrollTrigger = { trigger: r, start: 'top 90%', once: true };
      gsap.fromTo(r, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'expo.out', scrollTrigger });
      gsap.fromTo(r.querySelector('.row__name'), { clipPath: 'inset(-0.15em 100% -0.35em 0)' }, { clipPath: 'inset(-0.15em 0% -0.35em 0)', duration: 0.9, ease: EASE_IO, clearProps: 'clipPath', scrollTrigger });
    });
    // mobile / touch thumbs unmask on enter
    rows.forEach((r) => {
      const th = $('.row__thumb', r);
      if (getComputedStyle(th).display === 'none') return;
      gsap.fromTo(th, { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: EASE_IO, clearProps: 'clipPath',
        scrollTrigger: { trigger: r, start: 'top 90%', once: true },
      });
      gsap.from($('img', th), { scale: 1.15, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 90%', once: true } });
    });
  }

  initPreview(list, rows);
  initDetail();
}

function initPreview(list, rows) {
  const stage = $('.work__stage');
  const pv = $('[data-preview]');
  const layers = $$('.preview__layer', pv);
  const no = $('[data-preview-no]');
  if (reduce) return;
  const mq = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
  let cur = -1, front = 0, shown = false, yTo = null, pvH = 0, stH = 0;

  const measure = () => { pvH = pv.offsetHeight; stH = stage.clientHeight; };
  const setY = (clientY, instant) => {
    if (!mq.matches) return;
    const r = stage.getBoundingClientRect();
    let y = clientY - r.top - pvH / 2;
    y = Math.max(0, Math.min(stH - pvH, y));
    if (instant) gsap.set(pv, { y }); else yTo(y);
  };
  yTo = gsap.quickTo(pv, 'y', { duration: 0.6, ease: 'quart.out' });

  const show = (i, clientY) => {
    if (!mq.matches) return;
    measure();
    const first = !shown;
    if (first) { setY(clientY, true); gsap.to(pv, { autoAlpha: 1, duration: 0.3, ease: 'quart.out', overwrite: 'auto' }); shown = true; }
    else setY(clientY, false);
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    if (i === cur) return;
    const p = projects[i];
    const incoming = layers[1 - front];
    const outgoing = layers[front];
    incoming.innerHTML = previewPic(p);
    incoming.dataset.pidx = i;
    no.textContent = p.no;
    if (first) {
      gsap.set(incoming, { zIndex: 2, clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(outgoing, { zIndex: 1, clipPath: 'inset(100% 0% 0% 0%)' });
    } else {
      gsap.set(incoming, { zIndex: 2, clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(outgoing, { zIndex: 1 });
      gsap.to(incoming, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: EASE_IO, clearProps: 'clipPath' });
      gsap.fromTo($('img', incoming), { scale: 1.1 }, { scale: 1, duration: 0.9, ease: 'expo.out' });
    }
    front = 1 - front;
    cur = i;
  };
  const hide = () => {
    shown = false; cur = -1;
    rows.forEach((r) => r.classList.remove('is-active'));
    gsap.to(pv, { autoAlpha: 0, duration: 0.3, ease: 'quart.out', overwrite: 'auto' });
  };
  // put the current project into the visible preview layer without a wipe (used when closing the sheet)
  primePreview = (i) => {
    if (!mq.matches) return;
    measure();
    const layer = layers[front];
    layer.innerHTML = previewPic(projects[i]);
    layer.dataset.pidx = i;
    gsap.set(layer, { zIndex: 2, clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set(layers[1 - front], { zIndex: 1, clipPath: 'inset(100% 0% 0% 0%)' });
    no.textContent = projects[i].no;
    const b = rows[i].getBoundingClientRect();
    setY(b.top + b.height / 2, true);
    gsap.set(pv, { autoAlpha: 1 });
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    shown = true; cur = i;
  };
  rows.forEach((r, i) => {
    r.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(i, e.clientY); });
    r.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && shown) setY(e.clientY, false); });
    r.addEventListener('focus', () => { const b = r.getBoundingClientRect(); show(i, b.top + b.height / 2); });
  });
  list.addEventListener('pointerleave', hide);
  list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) hide(); });
  addEventListener('resize', measure);
  ScrollTrigger.addEventListener('refresh', measure);
}

/* ---------- detail dialog + View Transition ---------- */
let dlg, curIndex = -1, sourceEl = null;
let primePreview = () => {};

function fillDetail(i) {
  const p = projects[i];
  curIndex = i;
  $('[data-d-no]', dlg).textContent = p.no;
  $('[data-d-title]', dlg).textContent = p.name;
  $('[data-d-desc]', dlg).textContent = p.desc;
  $('[data-d-meta]', dlg).innerHTML = [['No.', p.no], ['Place', p.place], ['Year', p.year], ['Type', p.type], ['Status', 'Completed']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('[data-d-hero]', dlg).innerHTML = picture(p.wide, 'w', { sizes: '100vw', alt: alts[p.wide], eager: true });
  $('[data-d-second]', dlg).innerHTML = picture(p.second, 'w', { sizes: '(min-width:768px) 66vw, 100vw', alt: alts[p.second] });
  const c1 = credits[p.wide], c2 = credits[p.second];
  $('[data-d-credit]', dlg).innerHTML = `Stand-in photographs, not this studio’s work: ${c1.author} and ${c2.author}, on Pexels.`;
  $('[data-d-next-n]', dlg).textContent = projects[(i + 1) % projects.length].name;
  dlg.scrollTop = 0;
}

function visible(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && cs.visibility !== 'hidden' && +cs.opacity > 0.1;
}

function sourceFor(button) {
  const i = +button.dataset.i;
  const layer = $$('.preview__layer').find((l) => +l.dataset.pidx === i && visible(l));
  if (layer && visible($('[data-preview]'))) return layer;
  const th = $('.row__thumb', button);
  return visible(th) ? th : null;
}

const decoded = async () => { const im = $('[data-d-hero] img', dlg); try { if (im && im.decode) await im.decode(); } catch (e) { /* ignore */ } };
const copyIn = () => requestAnimationFrame(() => dlg.classList.add('copy-in'));

function openDetail(i, button) {
  lastTrigger = button;
  sourceEl = sourceFor(button);
  const swap = async () => {
    if (sourceEl) sourceEl.style.viewTransitionName = '';
    fillDetail(i);
    document.documentElement.classList.add('dialog-open');
    lenisRef && lenisRef.stop();
    dlg.showModal();
    const h = $('[data-d-hero]', dlg);
    h.style.viewTransitionName = canVT ? 'project-media' : '';
    await decoded(); // the new snapshot must hold a decoded image
  };
  if (!canVT) { swap().then(copyIn); return; }
  if (sourceEl) sourceEl.style.viewTransitionName = 'project-media';
  const vt = document.startViewTransition(swap);
  vt.finished.finally(() => { $('[data-d-hero]', dlg).style.viewTransitionName = ''; copyIn(); });
}

function closeDetail() {
  const done = () => {
    $('[data-d-hero]', dlg).style.viewTransitionName = '';
    dlg.close();
    dlg.classList.remove('closing', 'copy-in');
    document.documentElement.classList.remove('dialog-open');
    lenisRef && lenisRef.start();
  };
  if (!canVT) return done();
  dlg.classList.add('closing'); // copy is hidden before the old snapshot is taken
  $('[data-d-hero]', dlg).style.viewTransitionName = 'project-media';
  const btn = lastTrigger;
  const vt = document.startViewTransition(() => {
    done();
    primePreview(curIndex); // the list shows the project we are leaving, so the morph lands on its own row
    const back = btn && sourceFor(btn);
    if (back) { back.style.viewTransitionName = 'project-media'; sourceEl = back; }
  });
  vt.finished.finally(() => { if (sourceEl) sourceEl.style.viewTransitionName = ''; });
}

async function goNext() {
  const i = (curIndex + 1) % projects.length;
  lastTrigger = $$('.row')[i] || lastTrigger;
  const hero = $('[data-d-hero]', dlg);
  const swap = async () => { dlg.classList.remove('copy-in'); fillDetail(i); await decoded(); };
  if (!canVT) { swap().then(copyIn); return; }
  // bring the hero on screen first; the old copy stays visible while the sheet scrolls up
  if (dlg.scrollTop > 2) {
    dlg.scrollTo({ top: 0, behavior: 'smooth' });
    const t0 = performance.now();
    while (dlg.scrollTop >= 2 && performance.now() - t0 < 600) await new Promise((r) => requestAnimationFrame(r));
  }
  dlg.classList.add('closing');
  document.documentElement.dataset.vt = 'next';
  hero.style.viewTransitionName = 'project-media';
  const vt = document.startViewTransition(async () => { await swap(); dlg.classList.remove('closing'); });
  vt.finished.finally(() => { hero.style.viewTransitionName = ''; delete document.documentElement.dataset.vt; copyIn(); });
}

function initDetail() {
  dlg = $('#detail');
  $('[data-d-close]', dlg).addEventListener('click', closeDetail);
  $('[data-d-next]', dlg).addEventListener('click', goNext);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDetail(); });
  dlg.addEventListener('close', () => { if (lastTrigger) lastTrigger.focus({ preventScroll: true }); });
}
