import manifest from './images.json';

export const credits = {
  'hero-a101': { author: 'Pavel Danilyuk', url: 'https://www.pexels.com/photo/a-house-on-snow-covered-ground-7404306/', what: 'Silvered timber house in snow' },
  'a101-interior': { author: 'Ksenia Chernaya', url: 'https://www.pexels.com/photo/brown-wooden-table-near-glass-window-6999630/', what: 'Snowy forest room' },
  'hero-a103': { author: 'Andrea Davis', url: 'https://www.pexels.com/photo/modern-tiny-house-in-forest-setting-37007316/', what: 'Black timber cabin' },
  'a103-cabin': { author: 'Francesco Ungaro', url: 'https://www.pexels.com/photo/wooden-facade-of-residential-building-with-windows-18513512/', what: 'Silvered timber facade' },
  'hero-a102': { author: 'David Hernandez', url: 'https://www.pexels.com/photo/modern-library-interior-with-large-windows-in-mexico-city-38344738/', what: 'Concrete reading room' },
  'a102-detail': { author: 'Grishkoff', url: 'https://www.pexels.com/photo/empty-reading-hall-in-library-in-daytime-4593942/', what: 'Timber reading desks' },
  'a104-boathouse': { author: 'shutter-speed', url: 'https://www.pexels.com/photo/tranquil-lake-scene-with-wooden-house-at-sunrise-39543122/', what: 'Timber boathouse on a pier' },
  'a104-pier': { author: 'shutter-speed', url: 'https://www.pexels.com/photo/tranquil-lakeside-cabin-with-pier-at-dawn-39543121/', what: 'Long timber pier' },
  'a105-house': { author: 'Minwoo Seo', url: 'https://www.pexels.com/photo/sheds-in-forest-20215721/', what: 'Concrete volume in a forest' },
  'a105-facade': { author: 'diesgomo', url: 'https://www.pexels.com/photo/close-up-of-a-wooden-building-exterior-14538949/', what: 'Dark timber roof edge' },
  'mat-pine': { author: 'ywanphoto', url: 'https://www.pexels.com/photo/close-up-of-wooden-fence-texture-6205567/', what: 'Weathered pine boards' },
  'mat-granite': { author: 'Marina Zasorina', url: 'https://www.pexels.com/photo/close-up-photo-of-brown-and-gray-rock-formation-7718565/', what: 'Granite rock surface' },
  'mat-concrete': { author: 'Fahmi Garna', url: 'https://www.pexels.com/photo/concrete-wall-of-the-building-13094315/', what: 'Concrete wall' },
  'mat-corner': { author: 'Lucas Pezeta', url: 'https://www.pexels.com/photo/corner-of-residential-building-with-cement-walls-6252322/', what: 'Concrete corner' },
};

export const alts = {
  'hero-a101': 'A low house clad in silvered horizontal timber boards with a glass corner, standing in snow under an overcast sky',
  'a101-interior': 'A quiet room with a long glass wall onto a snow-covered pine forest',
  'hero-a103': 'A small cabin clad in black timber with a pitched roof, standing in a forest clearing',
  'a103-cabin': 'Silvered vertical boards on a timber facade with dark-framed windows',
  'hero-a102': 'A concrete reading room with long tables behind tall louvred windows',
  'a102-detail': 'Rows of timber reading desks in a daylit hall with concrete walls',
  'a104-boathouse': 'A small dark timber boathouse at the end of a pier over still, grey water',
  'a104-pier': 'A long timber pier leading out to a boathouse over calm water at dawn',
  'a105-house': 'A square concrete volume with a deep timber-framed window, standing among pines',
  'a105-facade': 'Dark timber boards running up a roof edge against a pale sky',
  'mat-pine': 'Weathered, untreated pine boards, silver-grey with knots',
  'mat-granite': 'The rough, cracked surface of grey and brown granite',
  'mat-concrete': 'A board-formed concrete wall with a shadow falling across it',
  'mat-corner': 'The corner of a concrete building in raking light, with two windows in the shaded wall',
};

export const projects = [
  { no: 'A-101', name: 'Hus Ravnestad', place: 'Idd, Halden', year: '2024', type: 'House, silvered timber', short: 'Idd 2024', preview: 'hero-a101', wide: 'hero-a101', second: 'a101-interior',
    desc: 'A single-storey house that sits low on its plot and opens to the south, where a glass corner takes the winter light. Silvered timber boards outside, timber within, and one change of material at the threshold.' },
  { no: 'A-102', name: 'Tistedal bibliotek', place: 'Tistedal', year: '2023', type: 'Library, concrete and oak', short: 'Tistedal 2023', preview: 'hero-a102', wide: 'hero-a102', second: 'a102-detail',
    desc: 'A public library of board-marked concrete and oak, organised around one long reading room. Daylight comes from above and the shelves do the work of walls.' },
  { no: 'A-103', name: 'Hytte ved Ertevann', place: 'Ertevann', year: '2022', type: 'Cabin, blackened timber', short: 'Ertevann 2022', preview: 'hero-a103', wide: 'hero-a103', second: 'a103-cabin',
    desc: 'A small cabin of blackened timber in a forest clearing, built from one plan and a short list of parts. Dark boards on the weather side, silvered pine around the openings; it settles into the trees.' },
  { no: 'A-104', name: 'Naust Svinesund', place: 'Svinesund', year: '2021', type: 'Boathouse, timber', short: 'Svinesund 2021', preview: 'a104-boathouse', wide: 'a104-boathouse', second: 'a104-pier',
    desc: 'A boathouse of dark timber at the end of a long timber pier, low against the water. The slip and the loft are the whole programme.' },
  { no: 'A-105', name: 'Hus p\u00e5 Bratt\u00e5s', place: 'Bratt\u00e5s', year: '2020', type: 'House, concrete and dark timber', short: 'Bratt\u00e5s 2020', preview: 'a105-house', wide: 'a105-house', second: 'a105-facade',
    desc: 'A house of board-marked concrete and dark timber set into the slope. One deep, timber-framed window faces the forest, and the concrete is left as it came from the formwork.' },
];

/** <picture> markup. kind 'w' = full-bleed 3:2 set, 'p' = 4:5 crops. */
export function picture(key, kind, { sizes = '100vw', alt = '', eager = false, fit = '' } = {}) {
  const m = manifest[key];
  const list = kind === 'w' ? m.wide : m.tall;
  const t = kind;
  const srcset = (ext) => list.map((s) => `/img/${key}-${t}${s.w}.${ext} ${s.w}w`).join(', ');
  const mid = list[Math.min(1, list.length - 1)];
  const big = list[list.length - 1];
  return `<picture><source type="image/avif" srcset="${srcset('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset('webp')}" sizes="${sizes}"><img src="/img/${key}-${t}${mid.w}.webp" width="${big.w}" height="${big.h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${fit ? ` style="object-position:${fit}"` : ''}></picture>`;
}
