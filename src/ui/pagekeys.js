// (25/12, turn 158) The keyboard moves a long page: the windows take every key while they are open, so the browser never scrolled them (a child with only a touchpad met a list of 7000 px).
const STEP = { ArrowDown: (b) => b.scrollTop + 70, ArrowUp: (b) => b.scrollTop - 70, PageDown: (b) => b.scrollTop + b.clientHeight * 0.85, PageUp: (b) => b.scrollTop - b.clientHeight * 0.85, Home: () => 0, End: (b) => b.scrollHeight };
/** Scrolls `page` for this key; true when the key was one of these. */
export function pageKey(page, code) { const f = STEP[code]; if (!f || !page) return false; page.scrollTop = f(page); return true; }
