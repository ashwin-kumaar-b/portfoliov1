// ============================================================
// hackathons.js — Scene: Hackathons Mission Briefing
// Cinematic in-place active node expansion, focus pull transitions,
// depth blurs, 6vh film frame letterboxing, and static grain overlay.
// ============================================================
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG, holdVh } from '../config.js';
import hackathonsData from '../../data/hackathons.json';

export function initHackathons(options = {}) {
  const section = document.getElementById('scene-hackathons');
  if (!section) return { update: () => {}, recalc: () => {} };

  // Clean existing trigger if re-init
  ScrollTrigger.getById('hackathons-trigger')?.kill();

  // Reset section
  section.innerHTML = '';
  section.style.position = 'relative';
  section.style.height = '100svh';
  section.style.background = '#0A0A0A';
  section.style.overflow = 'hidden';
  section.style.fontFamily = "var(--font-mono, 'Space Mono', monospace)";

  // ── 5. Film Frame: 6vh black letterbox bars & static grain overlay ──
  const letterboxTop = document.createElement('div');
  letterboxTop.className = 'hackathons-letterbox-top';
  letterboxTop.setAttribute('aria-hidden', 'true');
  section.appendChild(letterboxTop);

  const letterboxBottom = document.createElement('div');
  letterboxBottom.className = 'hackathons-letterbox-bottom';
  letterboxBottom.setAttribute('aria-hidden', 'true');
  section.appendChild(letterboxBottom);

  const grainOverlay = document.createElement('div');
  grainOverlay.className = 'hackathons-grain-overlay';
  grainOverlay.setAttribute('aria-hidden', 'true');
  section.appendChild(grainOverlay);

  // ── Mission Briefing Layer ──
  const briefing = document.createElement('div');
  briefing.className = 'hackathons-briefing';

  // Header: // MISSION LOG label + huge HACKATHONS headline
  const header = document.createElement('div');
  header.className = 'hackathons-header';

  const tag = document.createElement('div');
  tag.className = 'hackathons-tag';
  tag.textContent = '// MISSION LOG';

  const headline = document.createElement('h2');
  headline.className = 'hackathons-title';
  headline.textContent = 'HACKATHONS';

  header.appendChild(tag);
  header.appendChild(headline);
  briefing.appendChild(header);

  // ── Vertical Timeline Track (Centred spine at x = 50%) ──
  const trackWrap = document.createElement('div');
  trackWrap.className = 'hackathons-track-wrap';

  const trackPanner = document.createElement('div');
  trackPanner.className = 'hackathons-track-panner';

  // Track Line (spine)
  const trackLine = document.createElement('div');
  trackLine.className = 'hackathons-track-line';
  trackPanner.appendChild(trackLine);

  // Nodes along track in exact data order
  const entries = hackathonsData || [];
  const N = entries.length;
  const nodeElements = [];
  const nodeSquareElements = [];
  let alsoLabelEl = null;

  for (let idx = 0; idx < N; idx++) {
    const item = entries[idx];

    // Insert "Also" label above smaller nodes (before index 3)
    if (idx === 3) {
      alsoLabelEl = document.createElement('div');
      alsoLabelEl.className = 'hackathons-also-label';
      alsoLabelEl.textContent = '// ALSO';
      trackPanner.appendChild(alsoLabelEl);
    }

    const row = document.createElement('div');
    // Odd-numbered nodes (1, 3, 5 -> idx 0, 2, 4) sit left of spine
    // Even-numbered nodes (2, 4, 6 -> idx 1, 3, 5) sit right of spine
    const sideClass = (idx % 2 === 0) ? 'is-left' : 'is-right';
    row.className = `hackathons-node-row ${sideClass}`;
    row.setAttribute('data-index', idx.toString());

    // 14px square sitting on the spine with 1px border
    const square = document.createElement('div');
    const isWinner = item.result && item.result.toLowerCase().includes('winner');
    square.className = `hackathons-node-square ${isWinner ? 'is-winner' : ''}`;
    square.textContent = `0${idx + 1}`;
    row.appendChild(square);

    // Compact label (shown when inactive)
    const compactLabel = document.createElement('div');
    compactLabel.className = 'hackathons-compact-label';

    const compactEvent = document.createElement('span');
    compactEvent.className = 'hackathons-compact-event';
    compactEvent.textContent = item.event;

    const compactMeta = document.createElement('span');
    compactMeta.className = 'hackathons-compact-meta';
    compactMeta.textContent = `${item.host ? item.host + ' · ' : ''}${item.result}`;

    compactLabel.appendChild(compactEvent);
    compactLabel.appendChild(compactMeta);
    row.appendChild(compactLabel);

    // Active expanded block (opens in place beside spine on its own side)
    const activeBlock = document.createElement('div');
    activeBlock.className = 'hackathons-active-block';

    // 1. Result word: clamp(3.5rem, 9vw, 8rem), white, letter-spacing -0.02em
    const resultWord = document.createElement('div');
    resultWord.className = 'hackathons-result-word';
    const wordText = (item.result || '').split('(')[0].trim().toUpperCase();
    resultWord.textContent = wordText;
    activeBlock.appendChild(resultWord);

    // 2. 1px rule in rgba(255,255,255,0.12) above the event name
    const rule = document.createElement('div');
    rule.className = 'hackathons-active-rule';
    activeBlock.appendChild(rule);

    // 3. Event name: clamp(1.2rem, 2vw, 1.6rem), uppercase, letter-spacing 0.2em, yellow
    const eventName = document.createElement('div');
    eventName.className = 'hackathons-active-event';
    eventName.textContent = item.event;
    activeBlock.appendChild(eventName);

    // 4. Host and track: 12px monospace, rgba(255,255,255,0.55)
    const metaParts = [];
    if (item.host) metaParts.push(item.host);
    if (item.track) metaParts.push(item.track);
    if (item.result && item.result.includes('(')) {
      const extra = item.result.substring(item.result.indexOf('('));
      metaParts.push(extra);
    }
    if (metaParts.length > 0) {
      const metaLine = document.createElement('div');
      metaLine.className = 'hackathons-active-meta';
      metaLine.textContent = metaParts.join(' · ');
      activeBlock.appendChild(metaLine);
    }

    // 5. Summary: clamp(1rem, 1.3vw, 1.2rem), line-height 1.6, max-width 46ch, rgba(255,255,255,0.85)
    if (item.summary && item.summary.trim() !== '') {
      const summary = document.createElement('p');
      summary.className = 'hackathons-active-summary';
      summary.textContent = item.summary;
      activeBlock.appendChild(summary);
    }

    // 6. Tags: plain text separated by " / ", yellow at 70%. No chips.
    if (item.tags && item.tags.length > 0) {
      const tagsEl = document.createElement('div');
      tagsEl.className = 'hackathons-active-tags';
      tagsEl.textContent = item.tags.join(' / ');
      activeBlock.appendChild(tagsEl);
    }

    // 7. View link (underlined, 12px monospace) only when link is non-empty, as a real <a>
    if (item.link && item.link.trim() !== '') {
      const linkWrap = document.createElement('div');
      linkWrap.className = 'hackathons-active-link-wrap';

      const viewLink = document.createElement('a');
      viewLink.className = 'hackathons-active-view-link';
      viewLink.href = item.link;
      viewLink.target = '_blank';
      viewLink.rel = 'noopener noreferrer';
      viewLink.textContent = 'View ↗';

      linkWrap.appendChild(viewLink);
      activeBlock.appendChild(linkWrap);
    }

    row.appendChild(activeBlock);
    trackPanner.appendChild(row);
    nodeElements.push(row);
    nodeSquareElements.push(square);
  }

  trackWrap.appendChild(trackPanner);
  briefing.appendChild(trackWrap);
  section.appendChild(briefing);

  // ── Measurements & Layout Recalculation ──
  let trackHeight = 1200;
  let viewportH = window.innerHeight;
  let nodeYPositions = [];
  let currentActiveIndex = -1;

  function recalcDimensions() {
    viewportH = window.innerHeight;
    currentActiveIndex = -1;
    const isMobile = window.innerWidth < 700;

    const startY = viewportH * 0.50;
    const spacing = isMobile ? Math.max(160, viewportH * 0.32) : Math.max(220, viewportH * 0.38);
    const alsoGap = isMobile ? 48 : 72;

    nodeYPositions = [];
    let curY = startY;

    for (let i = 0; i < N; i++) {
      if (i === 3 && alsoLabelEl) {
        alsoLabelEl.style.top = `${curY}px`;
        curY += alsoGap;
      }
      nodeYPositions[i] = curY;
      if (nodeElements[i]) {
        nodeElements[i].style.top = `${curY}px`;
      }
      if (i < N - 1) {
        curY += spacing;
      }
    }

    const lastNodeY = nodeYPositions[N - 1] || curY;
    trackHeight = lastNodeY + viewportH * 0.50;
    trackLine.style.height = `${trackHeight}px`;
  }

  recalcDimensions();

  function clamp(v, min = 0, max = 1) {
    return Math.min(max, Math.max(min, v));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeInCubic(t) {
    return t * t * t;
  }

  // ── Render Loop (Pure function of p 0..1, fully reversible) ──
  function render(p) {
    // Determine wrapper progress (0.0 to 1.0)
    let wrapperProgress = p;
    const wrapperST = ScrollTrigger.getById('skills-hackathons-trigger');
    if (wrapperST && typeof wrapperST.progress === 'number') {
      wrapperProgress = wrapperST.progress;
    }

    // Track line is solid at x = 50%
    trackLine.style.transform = 'scaleY(1)';

    // PANNING: track moves vertically translateY from 0 to -(trackHeight - viewportHeight)
    const maxPan = Math.max(0, trackHeight - viewportH);
    const panY = -p * maxPan;
    trackPanner.style.transform = `translate3d(0, ${panY.toFixed(1)}px, 0)`;

    // ACTIVE NODE: the one nearest the viewport centre
    let nearestIdx = 0;
    let minDiff = Infinity;
    const viewCenter = viewportH / 2;

    for (let i = 0; i < N; i++) {
      const nodeScreenY = (nodeYPositions[i] || 0) + panY;
      const diff = Math.abs(nodeScreenY - viewCenter);
      if (diff < minDiff) {
        minDiff = diff;
        nearestIdx = i;
      }
    }

    if (nearestIdx !== currentActiveIndex) {
      currentActiveIndex = nearestIdx;

      // 2. FOCUS PULL & 3. DEPTH
      for (let i = 0; i < N; i++) {
        const dist = Math.abs(i - nearestIdx);
        const rowEl = nodeElements[i];
        const sqEl = nodeSquareElements[i];

        if (dist === 0) {
          // Active: 100% opacity, 0px blur
          rowEl.classList.add('is-active-row');
          rowEl.classList.remove('is-depth-1', 'is-depth-far');
          sqEl.classList.add('is-active-node');
          rowEl.style.opacity = '1.0';
          rowEl.style.filter = 'blur(0px)';
          rowEl.style.zIndex = '20';
        } else if (dist === 1) {
          // One step from active: 45% opacity with 2px blur
          rowEl.classList.remove('is-active-row', 'is-depth-far');
          rowEl.classList.add('is-depth-1');
          sqEl.classList.remove('is-active-node');
          rowEl.style.opacity = '0.45';
          rowEl.style.filter = 'blur(2px)';
          rowEl.style.zIndex = '10';
        } else {
          // Further away: 20% opacity with 4px blur
          rowEl.classList.remove('is-active-row', 'is-depth-1');
          rowEl.classList.add('is-depth-far');
          sqEl.classList.remove('is-active-node');
          rowEl.style.opacity = '0.20';
          rowEl.style.filter = 'blur(4px)';
          rowEl.style.zIndex = '5';
        }
      }
    }

    // ── 1. FADE TO BLACK (0.92 to 1.00, easeInOutCubic) ──
    const wrapper = document.getElementById('skills-hackathons');
    const whiteLine = document.getElementById('white-cut-line');

    if (wrapperProgress >= 0.92) {
      const tFade = clamp((wrapperProgress - 0.92) / (1.00 - 0.92), 0, 1);
      const eFade = easeInOutCubic(tFade);
      const opContent = 1 - eFade;
      const opStr = opContent.toFixed(3);

      briefing.style.opacity = opStr;
      letterboxTop.style.opacity = opStr;
      letterboxBottom.style.opacity = opStr;
      grainOverlay.style.opacity = (0.04 * opContent).toFixed(4);

      const isHidden = opContent <= 0.001;
      briefing.style.visibility = isHidden ? 'hidden' : 'visible';
      letterboxTop.style.visibility = isHidden ? 'hidden' : 'visible';
      letterboxBottom.style.visibility = isHidden ? 'hidden' : 'visible';
      grainOverlay.style.visibility = isHidden ? 'hidden' : 'visible';

      // Hackathons background goes to #000000 over 0.92 to 1.00
      const bgVal = Math.round(10 * (1 - eFade));
      const bgStr = `rgb(${bgVal}, ${bgVal}, ${bgVal})`;
      section.style.backgroundColor = bgStr;
      if (wrapper) wrapper.style.backgroundColor = bgStr;

      // Ensure hackathons section stays visible as the solid black backdrop
      section.style.opacity = '1';
      section.style.visibility = 'visible';

      if (whiteLine) {
        whiteLine.style.opacity = (0.6 * (1 - eFade)).toFixed(3);
        if (wrapperProgress >= 1.00) {
          whiteLine.style.display = 'none';
        }
      }
    } else {
      briefing.style.opacity = '1.0';
      briefing.style.visibility = 'visible';
      letterboxTop.style.opacity = '1.0';
      letterboxTop.style.visibility = 'visible';
      letterboxBottom.style.opacity = '1.0';
      letterboxBottom.style.visibility = 'visible';
      grainOverlay.style.opacity = '0.04';
      grainOverlay.style.visibility = 'visible';
      section.style.backgroundColor = '#0A0A0A';
      if (wrapper) wrapper.style.backgroundColor = '#0A0A0A';
    }
  }

  // Initial draw
  render(0);

  // Standalone Trigger Setup (used only when not controlled by wrapper)
  if (options.standalone) {
    const len = CONFIG.scrollLengths?.hackathons || 320;
    const hold = CONFIG.holdVh?.hackathons ?? (holdVh?.hackathons ?? 0);
    const total = len + hold;

    ScrollTrigger.create({
      id: 'hackathons-trigger',
      trigger: section,
      start: 'top top',
      end: () => `+=${window.innerHeight * (total / 100)}`,
      pin: true,
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        render(self.progress);
      },
      onRefresh: () => {
        recalcDimensions();
        render(0);
      },
    });
  }

  // Recompute on resize (debounced 150ms)
  let resizeTimer;
  function handleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      recalcDimensions();
      if (options.standalone) {
        ScrollTrigger.refresh();
      }
    }, 150);
  }

  window.addEventListener('resize', handleResize);

  return {
    update: render,
    recalc: recalcDimensions,
    getNode0Pos: () => {
      const isMobile = window.innerWidth < 700;
      const x = isMobile ? window.innerWidth * 0.12 : window.innerWidth * 0.50;
      const y = (nodeYPositions[0] || (window.innerHeight * 0.50));
      const inView = y >= 0 && y <= window.innerHeight;
      return { x, y, inView };
    },
    getNode0ScreenYAtProgress: (progress = 0.88) => {
      const tPan = clamp((progress - 0.66) / (0.96 - 0.66), 0, 1);
      const ePan = 1 - Math.pow(1 - tPan, 4);
      const maxPan = Math.max(0, trackHeight - viewportH);
      const panY = -ePan * maxPan;
      return (nodeYPositions[0] || (viewportH * 0.50)) + panY;
    },
  };
}
