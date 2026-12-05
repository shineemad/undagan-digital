// Draws the guest's name onto the link-preview cover (api/_sampul/base.png, 1200x630).
// Everything else on the cover is baked into the base image; only the name changes per link.
// The name is converted to vector outlines with opentype.js, so the server needs no installed fonts,
// then sharp composites it and encodes a JPEG small enough for WhatsApp (it drops images over ~300 KB).
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const sharp = require('sharp');
const { DEFAULT_GUEST } = require('./guest');

const DIR = path.join(__dirname, '..', '_sampul');
const BASE = fs.readFileSync(path.join(DIR, 'base.png'));
const FONT = opentype.loadSync(path.join(DIR, 'cormorant-500.ttf'));

const COLOR = '#7A2E3B';
const CX = 600;              // horizontal centre of the cover
const MAX_W = 600;           // the name stays inside the centre square that WhatsApp crops for small thumbnails
const TRACK = 0.06;          // letter-spacing in em, as on the invitation cover
const ONE_LINE = { size: 44, min: 34, baseline: 551 };
const TWO_LINES = { size: 34, min: 22, center: 552, leading: 1.15 };

// Characters the font lacks (emoji, other scripts) are left out rather than drawn as boxes.
// (opentype.js 1.x hasChar() is always true, so check the glyph index instead.)
const drawable = name => [...name].filter(ch => ch === ' ' || FONT.charToGlyphIndex(ch) > 0).join('').replace(/\s+/g, ' ').trim();
const glyphsOf = text => FONT.stringToGlyphs(text).filter(g => g.index !== 0);

const widthOf = (glyphs, size) => {
  const scale = size / FONT.unitsPerEm;
  let w = 0;
  glyphs.forEach((g, i) => {
    w += g.advanceWidth * scale;
    if (i < glyphs.length - 1) w += FONT.getKerningValue(g, glyphs[i + 1]) * scale + TRACK * size;
  });
  return w;
};

const pathOf = (glyphs, size, baseline) => {
  const scale = size / FONT.unitsPerEm;
  let x = CX - widthOf(glyphs, size) / 2;
  let d = '';
  glyphs.forEach((g, i) => {
    d += g.getPath(x, baseline, size).toPathData(2);
    x += g.advanceWidth * scale;
    if (i < glyphs.length - 1) x += FONT.getKerningValue(g, glyphs[i + 1]) * scale + TRACK * size;
  });
  return d;
};

// Largest size between max and min at which every line fits, or min if none does.
const fitSize = (lines, max, min) => {
  for (let s = max; s > min; s -= 1) if (lines.every(l => widthOf(l, s) <= MAX_W)) return s;
  return min;
};

// Split at the space that makes the two lines most even.
const splitTwo = text => {
  const words = text.split(' ');
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const worst = Math.max(widthOf(glyphsOf(a), 34), widthOf(glyphsOf(b), 34));
    if (!best || worst < best.worst) best = { a, b, worst };
  }
  return best && [best.a, best.b];
};

const layoutName = raw => {
  const name = drawable(raw) || DEFAULT_GUEST;
  const one = glyphsOf(name);
  if (!one.length) return '';
  if (widthOf(one, ONE_LINE.min) <= MAX_W) {
    const size = fitSize([one], ONE_LINE.size, ONE_LINE.min);
    return pathOf(one, size, ONE_LINE.baseline);
  }
  const parts = splitTwo(name);
  if (!parts) {
    // A single very long word: shrink it until it fits on one line.
    let size = ONE_LINE.min;
    while (size > 12 && widthOf(one, size) > MAX_W) size -= 1;
    return pathOf(one, size, ONE_LINE.baseline);
  }
  const lines = parts.map(glyphsOf);
  let size = fitSize(lines, TWO_LINES.size, TWO_LINES.min);
  while (size > 12 && lines.some(l => widthOf(l, size) > MAX_W)) size -= 1;
  const cap = ((FONT.tables.os2 && FONT.tables.os2.sCapHeight) || 0.63 * FONT.unitsPerEm) * size / FONT.unitsPerEm;
  const lead = TWO_LINES.leading * size;
  const b1 = TWO_LINES.center + cap / 2 - lead / 2;
  return pathOf(lines[0], size, b1) + pathOf(lines[1], size, b1 + lead);
};

const renderSampul = async name => {
  const d = layoutName(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path d="${d}" fill="${COLOR}"/></svg>`;
  return sharp(BASE)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
};

module.exports = { renderSampul, layoutName };
