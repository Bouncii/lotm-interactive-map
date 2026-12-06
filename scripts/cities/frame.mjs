/** Habillage commun des plans de ville. */

/** Cartouche (titre, sous-titre, note) et double cadre doré, communs à tous les plans. */
export function frame(c) {
  const x = c.cartouche === 'left' ? 30 : c.width - 430;
  return `  <g transform="translate(${x} ${c.height - 130})">
    <rect width="400" height="105" fill="#0b0e14" fill-opacity="0.85" stroke="#c5a059" stroke-width="2" />
    <rect x="7" y="7" width="386" height="91" fill="none" stroke="#c5a059" stroke-opacity="0.45" />
    <text x="200" y="48" text-anchor="middle" class="title">${c.title}</text>
    <text x="200" y="74" text-anchor="middle" class="subtitle">${c.subtitle}</text>
    <text x="200" y="92" text-anchor="middle" class="note">${c.note ?? 'Schematic map'}</text>
  </g>
  <rect x="5" y="5" width="${c.width - 10}" height="${c.height - 10}" fill="none" stroke="#c5a059" stroke-width="3" />
  <rect x="14" y="14" width="${c.width - 28}" height="${c.height - 28}" fill="none" stroke="#c5a059" stroke-opacity="0.4" />`;
}

/** Styles du texte du cartouche. */
export const FRAME_STYLE = `
    .title { font: 700 40px 'Cinzel', serif; fill: #e2d5b5; letter-spacing: 8px; }
    .subtitle { font: italic 18px 'IM Fell English', serif; fill: #c5a059; }
    .note { font: italic 13px 'IM Fell English', serif; fill: #b8ab8c; }`;
