// ============================================================
// panes.js — SVG clip-path pane transition module
// Extracted pane transition module; scene-agnostic.
//
// Usage:
//   import { initPanes } from './panes.js';
//   const panes = initPanes({
//     section,          // DOM element or selector string
//     cols,             // number of columns (desktop, default 10)
//     rows,             // number of rows (desktop, default 6)
//     mobileCols,       // number of columns (mobile < 768px, optional)
//     mobileRows,       // number of rows (mobile < 768px, optional)
//   });
//   panes.update(progress); // progress 0..1
// ============================================================

export function initPanes({ section, cols, rows, mobileCols, mobileRows }) {
  const sectionEl = typeof section === 'string' ? document.querySelector(section) : section;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const COLS = (isMobile && mobileCols) ? mobileCols : (cols || 10);
  const ROWS = (isMobile && mobileRows) ? mobileRows : (rows || 6);

  // Generate unique clipPath id so multiple instances never collide
  const clipId = `panes-clip-${Math.random().toString(36).slice(2, 9)}`;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.setAttribute('aria-hidden', 'true');

  const defs = document.createElementNS(SVG_NS, 'defs');
  const clipPathEl = document.createElementNS(SVG_NS, 'clipPath');
  clipPathEl.id = clipId;
  clipPathEl.setAttribute('clipPathUnits', 'objectBoundingBox');

  const paneTiles = [];

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function seededRandom(c, r) {
    let h = (c * 374761393 + r * 668265263) ^ 0x27d4eb2d;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function clamp(v, lo = 0, hi = 1) {
    return Math.min(hi, Math.max(lo, v));
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const rect = document.createElementNS(SVG_NS, 'rect');
      const delay = ((COLS - 1 - c) / (COLS - 1)) * 0.5 + seededRandom(c, r) * 0.1;
      rect.setAttribute('y', (r / ROWS).toString());
      rect.setAttribute('height', (1 / ROWS).toString());
      rect.setAttribute('x', (c / COLS).toString());
      rect.setAttribute('width', (1 / COLS).toString());
      clipPathEl.appendChild(rect);
      paneTiles.push({ rect, c, r, delay });
    }
  }

  defs.appendChild(clipPathEl);
  svg.appendChild(defs);
  if (typeof document !== 'undefined' && document.body) {
    document.body.appendChild(svg);
  }

  const supportsClipPath = (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') && (
    CSS.supports('clip-path', `url(#${clipId})`) ||
    CSS.supports('-webkit-clip-path', `url(#${clipId})`)
  );

  function updatePanes(irisVal) {
    for (let i = 0; i < paneTiles.length; i++) {
      const { rect, c, delay } = paneTiles[i];
      const t = clamp((irisVal - delay) / 0.4, 0, 1);
      const s = 1 - easeInOutCubic(t);
      const w = s / COLS;
      const x = c / COLS + (1 - s) / (2 * COLS);
      rect.setAttribute('width', w.toString());
      rect.setAttribute('x', x.toString());
    }
  }

  let pIris = 0;

  function applyPanes(irisVal) {
    if (!sectionEl) return;
    pIris = clamp(irisVal, 0, 1);

    if (pIris >= 1) {
      sectionEl.style.visibility = 'hidden';
      sectionEl.style.pointerEvents = 'none';
    } else {
      sectionEl.style.visibility = 'visible';
      sectionEl.style.pointerEvents = 'auto';
    }

    if (!supportsClipPath) {
      sectionEl.style.clipPath = 'none';
      sectionEl.style.webkitClipPath = 'none';
      sectionEl.style.opacity = Math.max(0, 1 - pIris).toFixed(3);
      return;
    }

    sectionEl.style.opacity = '1';

    if (pIris === 0) {
      sectionEl.style.clipPath = 'none';
      sectionEl.style.webkitClipPath = 'none';
      updatePanes(0);
      return;
    }

    sectionEl.style.clipPath = `url(#${clipId})`;
    sectionEl.style.webkitClipPath = `url(#${clipId})`;
    updatePanes(pIris);
  }

  return {
    update(progress) {
      applyPanes(clamp(progress, 0, 1));
    },
  };
}
