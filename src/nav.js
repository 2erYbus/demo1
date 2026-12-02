import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduce } from './util.js';

const nav = $('.nav');
const noEl = $('[data-sheet-no]');
let aEl = $('[data-sheet-a]');
let bEl = $('[data-sheet-b]');
let curSheet = 'A-000|Cover';

/** theme: 'light' | 'dark' | null (keep). */
export function setNav(theme) {
  if (theme && nav.dataset.theme !== theme) nav.dataset.theme = theme;
}

/** The nav carries the drawing-set index: sheet number and title roll when the section changes. */
export function setSheet(sheet) {
  if (!sheet || sheet === curSheet) return;
  curSheet = sheet;
  const [no, title] = sheet.split('|');
  noEl.textContent = no;
  if (reduce) { aEl.textContent = title; return; }
  bEl.textContent = title;
  gsap.fromTo(aEl, { yPercent: 0 }, { yPercent: -100, duration: 0.5, ease: 'quart.inOut', overwrite: true });
  gsap.fromTo(bEl, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'quart.inOut', overwrite: true });
  [aEl, bEl] = [bEl, aEl];
}

export function initNav() {
  const mobile = () => matchMedia('(max-width: 767px)').matches;
  $$('[data-nav]').forEach((sec) => {
    const pinned = sec.id === 'featured' && !reduce;
    const sync = () => {
      setNav(sec.dataset.nav);
      nav.style.setProperty('--nav-bg', sec.dataset.navbg || 'var(--paper)');
    };
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 36px',
      end: pinned ? () => '+=' + (sec.offsetHeight + Math.round(innerHeight * (mobile() ? 2.4 : 3))) : 'bottom 36px',
      invalidateOnRefresh: true,
      onToggle: (self) => { if (self.isActive) sync(); },
      onRefresh: (self) => { if (self.isActive) sync(); },
    });
  });

  // the sheet label follows the section that fills the viewport
  $$('[data-sheet]').forEach((sec) => {
    const pinned = sec.id === 'featured' && !reduce;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 62%',
      end: pinned ? () => '+=' + (sec.offsetHeight + Math.round(innerHeight * (mobile() ? 2.4 : 3))) : 'bottom 62%',
      invalidateOnRefresh: true,
      onToggle: (self) => { if (self.isActive) setSheet(sec.dataset.sheet); },
      onRefresh: (self) => { if (self.isActive) setSheet(sec.dataset.sheet); },
    });
  });

  if (reduce) return;
  // hide on scroll down once past the hero, return on scroll up
  let hidden = false;
  const show = () => { if (!hidden) return; hidden = false; gsap.to(nav, { yPercent: 0, duration: 0.4, ease: 'quart.out', overwrite: true }); };
  const hide = () => { if (hidden) return; hidden = true; gsap.to(nav, { yPercent: -100, duration: 0.4, ease: 'quart.inOut', overwrite: true }); };
  let lastY = 0, down = 0, up = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      const d = y - lastY;
      lastY = y;
      if (document.documentElement.classList.contains('dialog-open')) return;
      if (y < 10) { show(); down = up = 0; return; }
      if (d > 0) { down += d; up = 0; if (down > 6) hide(); }
      else if (d < 0) { up -= d; down = 0; if (up > 2) show(); }
    },
  });
  nav.addEventListener('focusin', show);
}
