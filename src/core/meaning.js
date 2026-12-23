// Small helper without imports, so that every list of answers can use it.
/** (23/12, turn 147) Two Vietnamese meanings that share a part ("thích" and "thích, yêu thích") must not stand among the same answers. */
const partsOf = (vi) => String(vi || '').toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;/]/).map((x) => x.trim()).filter(Boolean);
export function sharesMeaning(a, b) { const q = partsOf(b); return a === b || partsOf(a).some((x) => q.includes(x)); }
