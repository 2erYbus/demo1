import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduce, splitLines } from './util.js';
import { sectionSVG } from './plan.js';
import { credits, picture, alts } from './data.js';

export function initPractice() {
  const host = $('[data-section-svg]');
  host.innerHTML = sectionSVG();
  const svg = $('svg', host);
  if (matchMedia('(max-width: 767px)').matches) svg.setAttribute('viewBox', '330 0 1010 430');

  // practice image: concrete corner in raking light, mask reveal with counter-scale and bounded parallax
  const pic = $('[data-practice-pic]');
  pic.innerHTML = picture('mat-corner', 'p', { sizes: '(min-width:768px) 30vw, 100vw', alt: alts['mat-corner'] });

  // statement: line reveal
  const st = $('[data-statement]');
  let lines = splitLines(st);
  if (reduce) return;
  gsap.set(lines, { yPercent: 130 });
  const play = () => {
    gsap.to(lines, {
      yPercent: 0, duration: 1.0, ease: 'expo.out', stagger: 0.08, clearProps: 'transform',
      scrollTrigger: { trigger: st, start: 'top 80%', once: true },
    });
  };
  play();
  let w = innerWidth, to;
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    clearTimeout(to);
    to = setTimeout(() => {
      // re-split only if the reveal already ran
      lines = splitLines(st);
      ScrollTrigger.refresh();
    }, 200);
  });

  const frame = $('.practice__frame');
  const st2 = { trigger: frame, start: 'top 85%', once: true };
  gsap.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'quart.inOut', clearProps: 'clipPath', scrollTrigger: st2 });
  gsap.fromTo($('img', pic), { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: st2 });
  gsap.fromTo(pic, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });

  // hairlines draw in when their sheet label / paragraph enters
  document.querySelectorAll('.work .tb, .practice .tb, .contact .tb, .para').forEach((el) => {
    gsap.fromTo(el, { '--rule': 0 }, { '--rule': 1, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  document.querySelectorAll('.para').forEach((para) => {
    gsap.fromTo([para.querySelector('h3'), para.querySelector('p')], { clipPath: 'inset(-0.2em 100% -0.4em 0)' }, {
      clipPath: 'inset(-0.2em 0% -0.4em 0)', duration: 0.9, ease: 'expo.out', stagger: 0.08, clearProps: 'clipPath',
      scrollTrigger: { trigger: para, start: 'top 85%', once: true },
    });
  });

  // section drawing: time-based, structure first, ground hatch last
  const all = $$('.d', svg);
  const paths = [...all.filter((e) => !e.classList.contains('hatch') && !e.classList.contains('g-ground')), ...all.filter((e) => e.classList.contains('g-ground')), ...all.filter((e) => e.classList.contains('hatch'))];
  const lvl = $$('.s-levels text', svg);
  gsap.set(paths, { strokeDashoffset: 1.05 });
  gsap.set(lvl, { autoAlpha: 0 });
  const trig = { trigger: '[data-section-drawing]', start: 'top 75%', once: true };
  gsap.to(paths, { strokeDashoffset: 0, duration: 1.5, ease: 'quart.inOut', stagger: { amount: 0.3 }, scrollTrigger: trig });
  gsap.to(lvl, { autoAlpha: 1, duration: 0.6, ease: 'quart.out', stagger: 0.08, delay: 0.9, scrollTrigger: trig });
}

export function initContact() {
  if (reduce) return;
  // director r6: text reveals are time-based (a scrubbed clip can park mid-word at rest — Known failure 2)
  const trigger = { trigger: '.contact__body', start: 'top 88%', once: true };
  gsap.timeline({ scrollTrigger: trigger })
    .fromTo('.contact__text', { clipPath: 'inset(-0.15em 100% -0.35em 0)' }, { clipPath: 'inset(-0.15em 0% -0.35em 0)', duration: 1.0, ease: 'quart.inOut', clearProps: 'clipPath' }, 0)
    .fromTo('.contact__meta > div', { clipPath: 'inset(-0.2em 100% -0.4em 0)' }, { clipPath: 'inset(-0.2em 0% -0.4em 0)', duration: 0.6, ease: 'quart.out', stagger: 0.1, clearProps: 'clipPath' }, 0.5);
  // the closing dimension line draws across the sheet
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.dim', start: 'top 95%', end: 'top 55%', scrub: 0.6 } })
    .fromTo('.dim__line', { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, 0)
    .fromTo('.dim__t--l', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0)
    .fromTo('.dim__t--r', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.8)
    .fromTo('.dim__label', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.8);
}

export function initFooter() {
  $('[data-credits]').innerHTML = Object.values(credits)
    .map((c) => `<li><a href="${c.url}" rel="noopener">${c.what}</a>, ${c.author}</li>`).join('');
  const bars = $$('.scalebar__bar i');
  const lbl = $$('.scalebar__lbl b');
  if (reduce) return;
  gsap.set(bars, { scaleX: 0 });
  gsap.set(lbl, { autoAlpha: 0 });
  ScrollTrigger.create({
    trigger: '[data-scalebar]', start: 'top 92%', once: true,
    onEnter: () => {
      gsap.to(bars, { scaleX: 1, duration: 0.9, ease: 'expo.out', stagger: 0.18 });
      gsap.to(lbl, { autoAlpha: 1, duration: 0.5, ease: 'quart.out', stagger: 0.14, delay: 0.4 });
    },
  });
}
