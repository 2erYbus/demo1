import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduce } from './util.js';
import { picture, alts } from './data.js';
import { planSVG } from './plan.js';
import { setNav } from './nav.js';

const MATS = [
  { key: 'mat-pine', cap: 'Untreated pine cladding', no: 'M-01' },
  { key: 'mat-granite', cap: 'Iddefjord granite', no: 'M-02' },
  { key: 'mat-concrete', cap: 'Board-marked concrete', no: 'M-03' },
];

export function initFeatured() {
  const sec = $('#featured');
  const stage = $('[data-stage]', sec);
  const track = $('[data-track]', sec);
  const plan = $('[data-plan]', sec);
  plan.innerHTML = '<div class="plan-rot">' + planSVG() + '</div>';

  track.innerHTML = `
    <figure class="panel panel--room"><div class="panel__media">${picture('a101-interior', 'w', { sizes: '100vw', alt: alts['a101-interior'] })}</div>
      <figcaption class="panel__cap panel__cap--light" data-room-cap><span>A-202</span> Room facing the garden, Hus Ravnestad</figcaption></figure>
    <figure class="panel panel--ext"><div class="panel__media">${picture('hero-a101', 'w', { sizes: '(min-width:768px) 70vw, 82vw', alt: alts['hero-a101'] })}</div>
      <figcaption class="panel__cap"><span>A-203</span> Hus Ravnestad from the south-west</figcaption></figure>
    ${MATS.map((m) => `<figure class="panel panel--mat"><div class="panel__media">${picture(m.key, 'p', { sizes: '(min-width:768px) 32vw, 70vw', alt: alts[m.key] })}</div>
      <figcaption class="panel__cap"><span>${m.no}</span> ${m.cap}</figcaption></figure>`).join('')}`;

  if (reduce) return; // stacked, drawn, still (CSS default)

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1px)', () => {
    sec.classList.add('is-pinned');
    const svg = $('svg', plan);
    const walls = $$('.wall-o', svg), inner = $$('.wall-i', svg), open = $$('.g-open .d', svg), fix = $$('.g-fix .d', svg), dim = $$('.g-dim .d, .g-scale .d', svg);
    const labels = $$('.g-labels text, .g-scale text, .p-north text', svg);
    const room = $('.room', svg);
    const roomLabel = $('.rl--living', svg);
    const fills = $$('.p-scale-fill rect, .fillink', svg);
    const media = $('.panel--room .panel__media', track);
    const roomImg = $('img', media);
    const roomCap = $('[data-room-cap]', track);
    const mats = $$('.panel--mat .panel__media img', track);
    const mobile = matchMedia('(max-width: 767px)').matches;

    gsap.set([...walls, ...inner, ...open, ...fix, ...dim], { strokeDashoffset: 1.05 });
    gsap.set(labels, { autoAlpha: 0 });
    gsap.set(fills, { autoAlpha: 0 });
    gsap.set($('.feat__head', sec), { autoAlpha: 0 });
    gsap.set(room, { fillOpacity: 0 });
    gsap.set(roomCap, { autoAlpha: 0 });
    gsap.set(media, { autoAlpha: 0 });

    // clip-path from the room's bbox, measured against the stage
    const ins = { t: 0, r: 0, b: 0, l: 0 };
    const clip = { p: 0 };
    const measure = () => {
      const s = stage.getBoundingClientRect(), r = room.getBoundingClientRect();
      ins.t = r.top - s.top; ins.l = r.left - s.left; ins.r = s.right - r.right; ins.b = s.bottom - r.bottom;
      roomImg.style.transformOrigin = `${r.left - s.left + r.width / 2}px ${r.top - s.top + r.height / 2}px`;
    };
    const apply = () => {
      const k = 1 - clip.p;
      media.style.clipPath = clip.p >= 0.999 ? 'inset(0px)' : `inset(${ins.t * k}px ${ins.r * k}px ${ins.b * k}px ${ins.l * k}px)`;
    };
    ScrollTrigger.addEventListener('refreshInit', () => { gsap.set(track, { x: 0 }); measure(); apply(); });

    // start state: the photo is only the room-sized window
    measure(); apply();

    const dist = () => track.scrollWidth - innerWidth;
    const L = mobile ? 2.4 : 3;      // pinned length in screens
    const PRE = 1.0;                 // the plan starts drawing as the sheet enters (top bottom)
    const vh = () => innerHeight;

    // the outer walls arrive as a whole rectangle as the sheet enters (time-based, not scrubbed)
    gsap.to(walls, { strokeDashoffset: 0, duration: 1.2, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: sec, start: 'top 95%', once: true } });

    // the pin itself
    ScrollTrigger.create({ trigger: sec, start: 'top top', end: () => '+=' + Math.round(vh() * L), pin: true, anticipatePin: 1, invalidateOnRefresh: true });

    // the sequence: 1 unit of timeline = 1 screen of scroll, starting before the pin
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, start: 'top bottom', end: () => '+=' + Math.round(vh() * (PRE + L)), scrub: 0.6, invalidateOnRefresh: true },
    });
    const pe = PRE + 0.35 * L;       // plan fully drawn
    const at = (f) => PRE + f * L;   // fraction of the pinned length

    // 1. plan draws (before and during the first part of the pin)
    tl.to($('.feat__head', sec), { autoAlpha: 1, duration: 0.08 * pe }, 0)
      .to(inner, { strokeDashoffset: 0, duration: 0.2 * pe, stagger: 0.012 * pe }, 0.26 * pe)
      .to(open, { strokeDashoffset: 0, duration: 0.14 * pe, stagger: 0.01 * pe }, 0.46 * pe)
      .to(fix, { strokeDashoffset: 0, duration: 0.14 * pe, stagger: 0.005 * pe }, 0.6 * pe)
      .to(dim, { strokeDashoffset: 0, duration: 0.14 * pe, stagger: 0.008 * pe }, 0.68 * pe)
      .to(fills, { autoAlpha: 1, duration: 0.05 * pe }, 0.9 * pe)
      .to(labels, { autoAlpha: 1, duration: 0.08 * pe, stagger: 0.006 * pe }, 0.86 * pe);

    // 2. the living room opens into its photograph, then holds full-screen
    tl.to(room, { fillOpacity: 0.12, duration: 0.07 * L }, at(0.35))
      .to(roomLabel, { fill: 'var(--redline)', duration: 0.05 * L }, at(0.35))
      .to(media, { autoAlpha: 1, duration: 0.01 }, at(0.4))
      .to(clip, { p: 1, duration: 0.2 * L, ease: 'quart.inOut', onUpdate: apply }, at(0.4))
      .fromTo(roomImg, { scale: 1.25 }, { scale: 1, duration: 0.2 * L, ease: 'quart.inOut' }, at(0.4))
      .to($('.feat__plan', sec), { autoAlpha: 0, duration: 0.01 }, at(0.6))
      .to(roomCap, { autoAlpha: 1, duration: 0.03 * L }, at(0.57))
      .call(() => setNav('light'), null, at(0.5))
      .call(() => setNav('dark'), null, at(0.64));

    // 3. horizontal track + counter-parallax
    tl.to(track, { x: () => -dist(), duration: 0.36 * L }, at(0.64))
      .to(roomCap, { autoAlpha: 0, duration: 0.02 * L }, at(0.65))
      .fromTo(mats, { xPercent: -5 }, { xPercent: 5, duration: 0.36 * L }, at(0.64));

    return () => { sec.classList.remove('is-pinned'); };
  });
}
