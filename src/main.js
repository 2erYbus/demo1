import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $, $$, reduce, mountClocks } from './util.js';
import { heroReady, initHero } from './hero.js';
import { initWork } from './work.js';
import { initFeatured } from './featured.js';
import { initPractice, initFooter, initContact } from './misc.js';
import { initNav } from './nav.js';

gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement;

let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09 });
  window.lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// in-page anchors
$$('a[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const top = id === '#top';
  const target = top ? document.body : $(id);
  if (!target) return;
  e.preventDefault();
  const focusTarget = top ? $('#main') : target;
  const done = () => {
    focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
    history.replaceState(null, '', id);
  };
  if (lenis) lenis.scrollTo(top ? 0 : target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), onComplete: done });
  else { target.scrollIntoView(); done(); }
}));

mountClocks(gsap);
// ScrollTriggers must be created in page order so each one counts the pin spacing above it
initWork(lenis);
initFeatured();
initPractice();
initContact();
initFooter();
initNav();

heroReady().then(() => {
  root.classList.remove('loading');
  initHero();
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
});
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
