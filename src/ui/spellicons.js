// (29/11) "every skill slot shows the same picture": one small drawing per spell, in its element's colours, so the 16 spells can be
// told apart at a glance on the skill bar and in the skill book. Plain inline SVG (no image files): a dark round badge, a light
// rim in the element colour, and a white-and-colour sign for what the spell does (a slash, a ball, falling rocks, a ring…).
const EL = {
  fire: { a: '#ff6a2a', b: '#ffd23c', bg: '#4a1608' },
  ice: { a: '#6fd0ff', b: '#e8fbff', bg: '#0c2a44' },
  wind: { a: '#6fe08a', b: '#e6ffe9', bg: '#0e3320' },
  thunder: { a: '#ffd23c', b: '#fff7c2', bg: '#3a2a06' },
};
// each sign is drawn in a 48 x 48 box; A = the element colour, B = the bright tint
const SIGNS = {
  // fire
  flame_slash: (A, B) => `<path d="M10 34 Q24 6 40 12" fill="none" stroke="${B}" stroke-width="5" stroke-linecap="round"/><path d="M12 36 Q26 14 40 16" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round"/><path d="M30 30 q4 -6 1 -12 q7 4 6 12 q-1 6 -7 6 q-5 -1 0 -6z" fill="${A}"/>`,
  fireball: (A, B) => `<path d="M8 38 L22 26 M6 30 L19 22 M14 42 L26 30" stroke="${A}" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="30" cy="20" r="10" fill="${A}"/><circle cx="31" cy="19" r="5.5" fill="${B}"/>`,
  meteor: (A, B) => `<path d="M8 6 L20 20 M18 4 L28 16 M30 4 L38 14" stroke="${A}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><circle cx="22" cy="24" r="5.5" fill="${A}"/><circle cx="32" cy="18" r="4" fill="${A}"/><circle cx="36" cy="32" r="6.5" fill="${A}"/><circle cx="37" cy="31" r="3" fill="${B}"/><path d="M8 42 H40" stroke="${B}" stroke-width="2.5" stroke-linecap="round"/>`,
  inferno: (A, B) => `<circle cx="24" cy="26" r="15" fill="none" stroke="${A}" stroke-width="4"/><circle cx="24" cy="26" r="8" fill="${B}"/><path d="M24 4 l3 7 h-6z M42 18 l-6 4 -1 -6z M6 18 l6 4 1 -6z M24 46 l-3 -6 h6z" fill="${A}"/>`,
  // ice
  frost_strike: (A, B) => `<path d="M10 36 Q22 8 40 10" fill="none" stroke="${B}" stroke-width="4.5" stroke-linecap="round"/><path d="M30 26 l6 -4 2 7 -7 3z M20 32 l5 -2 1 5 -6 1z" fill="${A}"/><path d="M36 34 v8 M32 38 h8" stroke="${B}" stroke-width="2"/>`,
  ice_spear: (A, B) => `<path d="M8 40 L34 14" stroke="${A}" stroke-width="4" stroke-linecap="round"/><path d="M30 10 L42 6 L38 18 Z" fill="${B}" stroke="${A}" stroke-width="1.5"/><path d="M12 42 l-5 1 1 -5" fill="none" stroke="${B}" stroke-width="2"/>`,
  blizzard: (A, B) => `<path d="M24 8 v16 M17 12 l14 8 M31 12 l-14 8" stroke="${B}" stroke-width="2.6" stroke-linecap="round"/><path d="M12 30 v10 M7 32.5 l10 5 M17 32.5 l-10 5" stroke="${A}" stroke-width="2.2" stroke-linecap="round"/><path d="M36 30 v10 M31 32.5 l10 5 M41 32.5 l-10 5" stroke="${A}" stroke-width="2.2" stroke-linecap="round"/>`,
  absolute_zero: (A, B) => `<path d="M8 40 Q24 2 40 40 Z" fill="${A}" opacity=".35"/><path d="M8 40 Q24 2 40 40" fill="none" stroke="${B}" stroke-width="3"/><path d="M18 40 l3 -12 3 12 M26 40 l3 -16 3 16" fill="${B}" stroke="${A}" stroke-width="1.2"/>`,
  // wind
  whirlwind: (A, B) => `<path d="M24 24 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 0 1 16 -4" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round"/><path d="M38 10 l4 -2 -1 5z" fill="${A}"/>`,
  wind_blade: (A, B) => `<path d="M8 32 Q26 4 42 22 Q28 14 14 34 Z" fill="${B}" stroke="${A}" stroke-width="1.5"/><path d="M6 40 H22 M10 44 H28" stroke="${A}" stroke-width="2.5" stroke-linecap="round"/>`,
  tornado: (A, B) => `<path d="M8 10 H40 M11 17 H36 M15 24 H32 M18 31 H28 M21 38 H25" stroke="${B}" stroke-width="3.2" stroke-linecap="round"/><path d="M8 10 Q24 4 40 10" fill="none" stroke="${A}" stroke-width="2"/>`,
  storm_eye: (A, B) => `<path d="M4 10 H18 M6 16 H16 M8 22 H14 M10 28 H12" stroke="${A}" stroke-width="3" stroke-linecap="round"/><path d="M30 10 H44 M32 16 H42 M34 22 H40 M36 28 H38" stroke="${A}" stroke-width="3" stroke-linecap="round"/><ellipse cx="24" cy="36" rx="10" ry="6" fill="none" stroke="${B}" stroke-width="3"/><circle cx="24" cy="36" r="3" fill="${B}"/>`,
  // thunder
  thunder_fist: (A, B) => `<rect x="12" y="18" width="20" height="18" rx="5" fill="${B}"/><path d="M14 18 v-4 a3 3 0 0 1 6 0 v4 M20 18 v-5 a3 3 0 0 1 6 0 v5 M26 18 v-4 a3 3 0 0 1 6 0 v4" fill="${B}"/><path d="M36 8 L30 22 H37 L31 38" fill="none" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>`,
  lightning: (A, B) => `<path d="M28 4 L14 26 H24 L18 44 L36 18 H26 Z" fill="${B}" stroke="${A}" stroke-width="2" stroke-linejoin="round"/>`,
  thunderstorm: (A, B) => `<path d="M10 24 a7 7 0 0 1 4 -13 a9 9 0 0 1 17 -2 a7 7 0 0 1 7 15 Z" fill="${B}"/><path d="M16 28 l-4 8 h4 l-3 8 M28 28 l-4 8 h4 l-3 8" fill="none" stroke="${A}" stroke-width="2.6" stroke-linejoin="round"/>`,
  judgement: (A, B) => `<path d="M17 4 H31 L27 44 H21 Z" fill="${A}" opacity=".45"/><path d="M24 4 V44" stroke="${B}" stroke-width="4"/><circle cx="24" cy="40" r="5" fill="${B}"/><path d="M8 40 h6 M34 40 h6 M11 33 l4 3 M37 33 l-4 3" stroke="${A}" stroke-width="2.4" stroke-linecap="round"/>`,
};
/** The badge of a spell as an inline SVG string (size in px). Unknown ids fall back to a round dot in the element colour. */
export function spellIcon(id, el, size = 30) {
  const c = EL[el] || EL.fire, sign = SIGNS[id];
  return `<svg class="spi" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${c.bg}" stroke="${c.a}" stroke-width="2"/>${sign ? sign(c.a, c.b) : `<circle cx="24" cy="24" r="9" fill="${c.a}"/>`}</svg>`;
}
export const SPELL_ICON_IDS = Object.keys(SIGNS);
