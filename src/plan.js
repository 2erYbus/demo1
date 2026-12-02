// Original SVG drawings. Plan at 1:100 (1 m = 50 units). Section at 1:100 too.
const D = (d, cls = '') => `<path class="d ${cls}" pathLength="1" d="${d}"/>`;
const winH = (x1, x2, y) => D(`M${x1} ${y - 3}H${x2}M${x1} ${y}H${x2}M${x1} ${y + 3}H${x2}M${x1} ${y - 5}V${y + 5}M${x2} ${y - 5}V${y + 5}`, 'thin');
const winV = (x, y1, y2) => D(`M${x - 3} ${y1}V${y2}M${x} ${y1}V${y2}M${x + 3} ${y1}V${y2}M${x - 5} ${y1}H${x + 5}M${x - 5} ${y2}H${x + 5}`, 'thin');
const T = (x, y, s, cls = '', extra = '') => `<text class="${cls}" x="${x}" y="${y}" ${extra}>${s}</text>`;

export function planSVG() {
  const outer = [
    'M122 90H500', 'M600 90H725', 'M800 90H878', 'M875 87V150', 'M875 230V493', 'M878 490H787', 'M737 490H565', 'M515 490H400', 'M175 490H122', 'M125 493V390', 'M125 190V87',
  ].map((d) => D(d, 'wall-o')).join('');
  const inner = [
    'M450 90V190', 'M450 290V380', 'M450 430V490', 'M450 315H500', 'M560 315H650',
    'M650 90V230', 'M650 280V400', 'M650 450V490', 'M650 340H875', 'M725 340V390', 'M725 440V490',
  ].map((d) => D(d, 'wall-i')).join('');
  const openings = [
    winH(500, 600, 90), winH(725, 800, 90), winV(875, 150, 230), winV(125, 190, 390), winH(175, 400, 490), winH(737, 787, 490),
    D('M515 490V440M565 490A50 50 0 0 0 515 440', 'thin'),
    D('M450 430H400M450 380A50 50 0 0 0 400 430', 'thin'),
    D('M650 280H700M650 230A50 50 0 0 1 700 280', 'thin'),
    D('M650 450H600M650 400A50 50 0 0 0 600 450', 'thin'),
    D('M725 440H775M725 390A50 50 0 0 1 775 440', 'thin'),
  ].join('');
  const fixtures = [
    // living: dining table + chairs, sofa, coffee table, wood stove
    'M250 150H370V210H250Z', 'M265 132H285V146H265Z', 'M335 132H355V146H335Z', 'M265 214H285V228H265Z', 'M335 214H355V228H335Z',
    'M175 400H345V440H175Z', 'M205 330H315V375H205Z', 'M395 95H440V140H395Z', 'M440 117A10 10 0 1 0 420 117A10 10 0 1 0 440 117',
    // kitchen
    'M455 95H645V123H455Z', 'M505 101H555V117H505Z', 'M589 103a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', 'M609 103a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
    // bedroom
    'M780 120H866V220H780Z', 'M786 126H822V144H786Z', 'M826 126H862V144H826Z', 'M710 308H870V336H710Z',
    // bath
    'M783 346H870V386H783Z', 'M789 352H864V380H789Z', 'M735 346H763V360H735Z', 'M738 372a11 13 0 1 0 22 0a11 13 0 1 0 -22 0', 'M825 462H865V484H825Z',
    // terrace deck
    'M125 497H450V537H125Z', 'M175 497V537M225 497V537M275 497V537M325 497V537M375 497V537M425 497V537',
  ].map((d) => D(d, 'fix')).join('');
  const dims = [
    D('M125 60H875M120 66L130 54M870 66L880 54M125 54V68M875 54V68', 'dim'),
    D('M85 90V490M79 95L91 85M79 495L91 485M79 90H93M79 490H93', 'dim'),
  ].join('');
  const dimText = T(500, 50, '15 000', 'dimt', 'text-anchor="middle"') + T(70, 290, '8 000', 'dimt', 'text-anchor="middle" transform="rotate(-90 70 290)"');
  const labels = [
    T(287, 285, 'Living', 'rl rl--living', 'text-anchor="middle"'), T(555, 225, 'Kitchen', 'rl', 'text-anchor="middle"'), T(545, 375, 'Entry', 'rl', 'text-anchor="middle"'),
    T(765, 270, 'Bedroom', 'rl', 'text-anchor="middle"'), T(825, 428, 'Bath', 'rl', 'text-anchor="middle"'), T(688, 418, 'Store', 'rl rl--s', 'text-anchor="middle"'),
  ].join('');
  const scale = `<g class="p-scale-fill"><rect x="125" y="562" width="50" height="6"/><rect x="225" y="562" width="50" height="6"/><rect x="325" y="562" width="50" height="6"/></g>` +
    D('M125 562H375V568H125Z', 'dim') + D('M125 556V574M175 562V568M225 562V568M275 562V568M325 562V568M375 556V574', 'dim') +
    T(125, 592, '0', 'dimt', 'text-anchor="middle"') + T(375, 592, '5 m', 'dimt', 'text-anchor="middle"') + T(405, 572, '1:100', 'dimt');
  const north = `<g class="p-north">${D('M901 150a24 24 0 1 0 48 0a24 24 0 1 0 -48 0', 'dim')}<path class="fillink" d="M925 118L915 160L925 152L935 160Z"/>${T(925, 108, 'N', 'dimt', 'text-anchor="middle"')}</g>`;

  return `<svg viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<rect class="room" x="130" y="95" width="315" height="390"/>
<g class="g-fix">${fixtures}</g>
<g class="g-outer">${outer}</g>
<g class="g-inner">${inner}</g>
<g class="g-open">${openings}</g>
<g class="g-dim">${dims}</g>
<g class="g-labels">${dimText}${labels}</g>
<g class="g-scale"><g class="p-scale" transform="translate(0 24)">${scale}</g>${north}</g>
</svg>`;
}

export function sectionSVG() {
  const hatch = (x0, x1) => { let s = ''; for (let x = x0; x <= x1; x += 16) s += `M${x} 330l-12 14`; return s; };
  const P = [];
  // ground
  P.push(D('M0 330H412', 'g-ground'), D('M1188 330H1600', 'g-ground'));
  P.push(D(hatch(12, 396), 'hatch'), D(hatch(1200, 1596), 'hatch'));
  // plinth + footing
  P.push(D('M412 316H460V384H412Z', 'g-stone'), D('M1140 316H1188V384H1140Z', 'g-stone'), D('M396 384H476V406H396Z', 'g-stone'), D('M1124 384H1204V406H1124Z', 'g-stone'));
  // floor
  P.push(D('M460 316H1140', 'g-floor'), D('M460 332H1140', 'g-floor'), D('M500 316V332M600 316V332M700 316V332M800 316V332M900 316V332M1000 316V332M1100 316V332', 'hatch'));
  // walls (left wall with window opening y211..271, right wall with door head y211)
  P.push(D('M424 316V271M424 211V186', 'g-wall'), D('M448 316V271M448 211V186', 'g-wall'), D('M418 271H454M418 211H454', 'thin'), D('M434 211V271M438 211V271', 'thin'));
  P.push(D('M1152 211V186', 'g-wall'), D('M1176 211V186', 'g-wall'), D('M1146 211H1182', 'thin'), D('M1152 316H1176', 'thin'));
  // plate lines
  P.push(D('M424 186H448M1152 186H1176', 'thin'));
  // roof
  P.push(D('M360 187L800 27L1240 187', 'g-roof'), D('M424 186L800 49L1176 186', 'g-roof thin'), D('M360 187V205H424M1240 187V205H1176', 'thin'));
  P.push(D('M790 27V49H810V27', 'thin'), D('M619 115H981', 'thin'));
  // rafters + furniture hints
  P.push(D('M560 112L568 126M640 83L648 97M720 54L728 68M880 54L872 68M960 83L952 97M1040 112L1032 126', 'hatch'));
  P.push(D('M520 316V268H600V316M520 292H600', 'thin'), D('M900 316V256H1000V316', 'thin'));
  // levels
  const lv = (y, t) => D(`M1260 ${y}H1400M1260 ${y}l10 -8M1260 ${y}l10 8`, 'dim') + `<text class="dimt" x="1410" y="${y + 4}">${t}</text>`;
  const levels = lv(316, '+0.00') + lv(186, '+2.60') + lv(27, '+5.80') + D('M1240 330H1400M1400 330V342', 'dim') + `<text class="dimt" x="1410" y="352">−0.30</text>`;
  return `<svg viewBox="0 0 1600 430" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g class="s-lines">${P.join('')}</g><g class="s-levels">${levels}</g></svg>`;
}
