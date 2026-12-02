import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduce } from './util.js';

const CAPTIONS = ['A-103 Hytte ved Ertevann, Ertevann 2022', 'A-105 Hus p\u00e5 Bratt\u00e5s, Bratt\u00e5s 2020', 'A-101 Hus Ravnestad, Idd 2024'];
// what the survey line measures (demo drawing data; A-101 matches the 15 000 mm plan)
const SURVEY = [
  { mm: 9600, label: 'east elevation, A-103' },
  { mm: 11200, label: 'north wall, A-105' },
  { mm: 15000, label: 'south facade, A-101' },
];
const HOLD = 7;
const WIPE = 1.8;
const fmtMm = (n) => String(Math.round(n / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0mm';

/** Resolves when the first hero image is decoded (hard cap 2s). */
export function heroReady() {
  const img = $('.slide.is-on img');
  const decoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  const cap = new Promise((r) => setTimeout(r, 2000));
  return Promise.race([Promise.all([decoded, document.fonts.ready.catch(() => {})]), cap]);
}

export function initHero() {
  const hero = $('#hero');
  const media = $('[data-hero-media]');
  const slides = $$('.slide:not(.slide--ink)', media);
  const ink = $('.slide--ink', media);
  const letters = $$('.lt');
  const capA = $('[data-cap-a]');
  const capB = $('[data-cap-b]');
  const prog = $('.hero__progress i');
  const pause = $('[data-pause]');
  const survey = $('.hero__survey');
  const front = $('.hero__front');
  const dimline = $('.hero__dimline');
  const label = $('[data-dim-label]');
  const num = $('[data-dim-num]');
  const sfx = $('[data-dim-sfx]');
  // keep the label inside the safe zone: left of the front when it fits, otherwise to its right
  const setLabel = (p, i, x) => {
    num.textContent = fmtMm(p * SURVEY[i].mm);
    const W = hero.clientWidth, w = label.offsetWidth;
    let lx = x - w - 14;
    if (lx < 16) lx = Math.min(x + 14, W - 16 - w);
    label.style.transform = `translate(${Math.max(16, lx)}px, calc(-100% - 8px))`;
  };

  if (reduce) {
    $('.hero__progress').hidden = true;
    pause.hidden = true;
    survey.hidden = true;
    gsap.set(slides[0].querySelector('img'), { scale: 1 });
    return;
  }

  let cur = 0;
  let live = [];
  const hold = { user: false, view: false, tab: false };
  const isHeld = () => hold.user || hold.view || hold.tab;
  const track = (t) => { live.push(t); return t; };
  const apply = () => { live = live.filter((t) => t.progress() < 1); live.forEach((t) => t.paused(isHeld())); };

  let curCap = capA;
  let otherCap = capB;
  const roll = (text) => {
    otherCap.textContent = text;
    otherCap.setAttribute('aria-hidden', 'false');
    curCap.setAttribute('aria-hidden', 'true');
    const o = curCap, n = otherCap;
    track(gsap.fromTo(o, { yPercent: 0 }, { yPercent: -100, duration: 0.8, ease: 'quart.inOut' }));
    track(gsap.fromTo(n, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: 'quart.inOut' }));
    curCap = n; otherCap = o;
  };

  const startProgress = () => {
    track(gsap.fromTo(prog, { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: 'none', onComplete: next }));
  };

  /* survey wipe: the next project is uncovered left to right behind a white hairline,
     while a dimension line measures the site from the left edge to the front. */
  function next() {
    const prev = cur;
    cur = (cur + 1) % slides.length;
    const s = slides[cur];
    const img = s.querySelector('img');
    img.loading = 'eager';
    sfx.textContent = SURVEY[cur].label;
    gsap.set(slides[prev], { zIndex: 1 });
    gsap.set(s, { zIndex: 2, autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set(img, { scale: 1.08 });
    gsap.set(survey, { autoAlpha: 1 });
    gsap.set(front, { x: 0 });
    gsap.set(dimline, { scaleX: 0 });
    const state = { p: 0 };
    track(gsap.to(state, {
      p: 1, duration: WIPE, ease: 'quart.inOut',
      onUpdate: () => {
        const p = state.p;
        s.style.clipPath = `inset(0% ${(1 - p) * 100}% 0% 0%)`;
        gsap.set(front, { x: p * hero.clientWidth });
        gsap.set(dimline, { scaleX: p });
        setLabel(p, cur, p * hero.clientWidth);
      },
      onComplete: () => {
        gsap.set(s, { clearProps: 'clipPath' });
        gsap.set(slides[prev], { autoAlpha: 0 });
        track(gsap.to(survey, { autoAlpha: 0, duration: 0.3, ease: 'quart.out' }));
      },
    }));
    track(gsap.to(img, { scale: 1, duration: HOLD + WIPE, ease: 'none' }));
    roll(CAPTIONS[cur]);
    startProgress();
    apply();
  }

  // opening: the first project is surveyed in, left to right, by the same measuring front
  gsap.set(slides.slice(1), { autoAlpha: 0 });
  gsap.set(slides[0], { zIndex: 2 });
  const img0 = slides[0].querySelector('img');
  gsap.set(letters, { yPercent: 140 });
  gsap.set('.hero__intro, .hero__sub, .hero__time, .hero__cap', { autoAlpha: 0 });
  gsap.set(slides[0], { clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(survey, { autoAlpha: 1 });
  gsap.set(front, { x: 0 });
  gsap.set(dimline, { scaleX: 0 });
  sfx.textContent = SURVEY[0].label;
  const OPEN = 1.6;
  const open = { p: 0 };
  let lettersIn = false;
  gsap.fromTo(ink ? [img0, ink.querySelector('img')] : img0, { scale: 1.15 }, { scale: 1.08, duration: OPEN, ease: 'expo.out' });
  gsap.to(open, {
    p: 1, duration: OPEN, ease: 'quart.inOut',
    onUpdate: () => {
      const p = open.p;
      slides[0].style.clipPath = `inset(0% ${(1 - p) * 100}% 0% 0%)`;
      gsap.set(front, { x: p * hero.clientWidth });
      gsap.set(dimline, { scaleX: p });
      setLabel(p, 0, p * hero.clientWidth);
      if (!lettersIn && p >= 0.4) {
        lettersIn = true;
        gsap.to(letters, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.04, clearProps: 'transform' });
        gsap.to('.hero__intro', { autoAlpha: 1, duration: 1.1, ease: 'expo.out', clearProps: 'opacity,visibility' });
        gsap.to('.hero__sub, .hero__time, .hero__cap', { autoAlpha: 1, duration: 0.9, ease: 'quart.out', delay: 0.3, clearProps: 'opacity,visibility' });
      }
    },
    onComplete: () => {
      gsap.set(slides[0], { clearProps: 'clipPath' });
      if (ink) gsap.set(ink, { display: 'none' });
      gsap.to(survey, { autoAlpha: 0, duration: 0.3, ease: 'quart.out' });
      track(gsap.to(img0, { scale: 1, duration: HOLD, ease: 'none' }));
      startProgress();
    },
  });

  setTimeout(() => slides.slice(1).forEach((s) => { const im = s.querySelector('img'); im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); }), 2500);

  pause.addEventListener('click', () => {
    hold.user = !hold.user;
    pause.textContent = hold.user ? 'Play' : 'Pause';
    apply();
  });
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onToggle: (self) => { hold.view = !self.isActive; apply(); } });
  document.addEventListener('visibilitychange', () => { hold.tab = document.hidden; apply(); });
}
