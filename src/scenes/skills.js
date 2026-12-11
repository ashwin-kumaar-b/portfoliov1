// ============================================================
// skills.js — Scene: Skills & Tech Stack (Pure 2D DOM)
// Dynamic streak carry-in, 3D travel strip, chain links,
// and 2D reveal-all grid composition.
// Refactored to buildStage(data) supporting dual layers:
// .skills-left and .skills-right.
// ============================================================
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG, holdVh } from '../config.js';
import skillsData from '../../data/skills.json';
import { getSkillIcon } from '../skillIcons.js';

export function buildStage(data) {
  const isMobile = window.innerWidth < 700;
  const container = document.createElement('div');
  container.className = 'skills-stage-layer';
  container.style.background = 'transparent';

  // 1. Black fill background layer (inset clip-path)
  const blackBg = document.createElement('div');
  blackBg.className = 'skills-black-bg';
  blackBg.style.background = 'transparent';
  blackBg.setAttribute('aria-hidden', 'true');
  container.appendChild(blackBg);

  // 2. Trail Line (3px horizontal line across vertical center)
  const trail = document.createElement('div');
  trail.className = 'skills-trail';
  trail.setAttribute('aria-hidden', 'true');
  container.appendChild(trail);

  // 3. Streak Cube (16px yellow cube)
  const cube = document.createElement('div');
  cube.className = 'skills-cube';
  cube.setAttribute('aria-hidden', 'true');
  container.appendChild(cube);

  // 4. Visually hidden H2 for screen readers (accessibility)
  const srHeading = document.createElement('h2');
  srHeading.className = 'skills-sr-only';
  srHeading.textContent = 'Skills';
  container.appendChild(srHeading);

  // Watermark copy inside this half (.skills-left and .skills-right each have one)
  const watermark = document.createElement('div');
  watermark.className = 'skills-watermark';
  watermark.setAttribute('aria-hidden', 'true');
  watermark.textContent = 'SKILLS';
  container.appendChild(watermark);

  // 5. 3D Stage & Cards Track
  const stage = document.createElement('div');
  stage.className = 'skills-stage';

  const track = document.createElement('div');
  track.className = 'skills-cards-track';
  stage.appendChild(track);
  container.appendChild(stage);

  // 6. Build N = 6 Cards (5 groups + 1 Experience & Domains)
  const groups = data.groups || [];
  const N = 6;
  const cardElements = [];

  for (let i = 0; i < N; i++) {
    const article = document.createElement('article');
    article.className = 'skill-card';

    const cardTop = document.createElement('div');
    cardTop.className = 'skill-card-top';

    const pill = document.createElement('span');
    pill.className = 'skill-card-pill';
    pill.textContent = 'SKILLS';

    const num = document.createElement('span');
    num.className = 'skill-card-num';
    num.textContent = `0${i + 1}`;

    const titleEl = document.createElement('h3');
    titleEl.className = 'skill-card-title';

    cardTop.appendChild(pill);
    cardTop.appendChild(num);
    cardTop.appendChild(titleEl);
    article.appendChild(cardTop);

    if (i < groups.length) {
      // Group Card (0 to 4)
      const group = groups[i];
      titleEl.textContent = group.label;
      article.setAttribute('aria-label', group.label);

      // Icons items
      const itemsContainer = document.createElement('div');
      itemsContainer.className = 'skill-card-items';

      (group.items || []).forEach((item) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'skill-card-item';

        const iconWrap = document.createElement('div');
        iconWrap.innerHTML = getSkillIcon(item, isMobile ? 36 : 48);

        const nameEl = document.createElement('span');
        nameEl.className = 'skill-card-item-name';
        nameEl.textContent = typeof item === 'string' ? item : item.name;

        itemEl.appendChild(iconWrap);
        itemEl.appendChild(nameEl);
        itemsContainer.appendChild(itemEl);
      });
      article.appendChild(itemsContainer);

      // Used In chips
      const bottom = document.createElement('div');
      bottom.className = 'skill-card-bottom';

      const usedInLabel = document.createElement('span');
      usedInLabel.className = 'skill-usedin-label';
      usedInLabel.textContent = 'Used in';
      bottom.appendChild(usedInLabel);

      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'skill-usedin-chips';
      (group.usedIn || []).forEach((proj) => {
        const chip = document.createElement('span');
        chip.className = 'skill-usedin-chip';
        chip.textContent = proj;
        chipsWrap.appendChild(chip);
      });
      bottom.appendChild(chipsWrap);
      article.appendChild(bottom);
    } else {
      // 6th Card: Experience & Domains
      titleEl.textContent = 'Experience & Domains';
      article.setAttribute('aria-label', 'Experience & Domains');
      article.classList.add('skill-card-meta');

      const metaBody = document.createElement('div');
      metaBody.className = 'skill-card-meta-body';

      // Experience Section
      const expSection = document.createElement('div');
      expSection.className = 'skill-exp-section';
      const expTitle = document.createElement('div');
      expTitle.className = 'skill-meta-label';
      expTitle.textContent = '// EXPERIENCE';
      expSection.appendChild(expTitle);

      (data.experience || []).forEach((exp) => {
        const item = document.createElement('div');
        item.className = 'skill-exp-item';
        item.textContent = exp;
        expSection.appendChild(item);
      });
      metaBody.appendChild(expSection);

      // Domains Section
      const domSection = document.createElement('div');
      domSection.className = 'skill-domains-section';
      const domTitle = document.createElement('div');
      domTitle.className = 'skill-meta-label';
      domTitle.textContent = '// DOMAINS';
      domSection.appendChild(domTitle);

      const domChipsGrid = document.createElement('div');
      domChipsGrid.className = 'skill-domain-chips-grid';
      (data.domains || []).forEach((dom) => {
        const chip = document.createElement('span');
        chip.className = 'skill-meta-domain-chip';
        chip.textContent = dom;
        domChipsGrid.appendChild(chip);
      });
      domSection.appendChild(domChipsGrid);
      metaBody.appendChild(domSection);

      article.appendChild(metaBody);
    }

    track.appendChild(article);
    cardElements.push(article);
  }

  // 7. Chain links
  const linkElements = [];
  for (let k = 0; k < N - 1; k++) {
    const linkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    linkSvg.setAttribute('class', 'skills-chain-link');
    linkSvg.setAttribute('width', '100');
    linkSvg.setAttribute('height', '30');
    linkSvg.setAttribute('viewBox', '0 0 100 30');
    linkSvg.setAttribute('aria-hidden', 'true');
    linkSvg.innerHTML = `
      <line x1="0" y1="15" x2="25" y2="15" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <rect x="25" y="8" width="28" height="14" rx="7" fill="none" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="47" y="8" width="28" height="14" rx="7" fill="none" stroke="#FFFFFF" stroke-width="2"/>
      <line x1="75" y1="15" x2="100" y2="15" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    `;
    track.appendChild(linkSvg);
    linkElements.push(linkSvg);
  }

  container._refs = {
    blackBg,
    trail,
    cube,
    watermark,
    cardElements,
    linkElements,
  };

  return container;
}

export function initSkills() {
  const section = document.getElementById('scene-skills');
  if (!section) return { update: () => {}, recalc: () => {} };

  // Clean existing trigger if re-init
  ScrollTrigger.getById('skills-trigger')?.kill();

  // Reset section
  section.innerHTML = '';
  section.style.position = 'relative';
  section.style.height = '100svh';
  section.style.backgroundColor = '#0A0A0A';
  section.style.backgroundImage = 'radial-gradient(rgba(255, 212, 0, 0.12) 1.5px, transparent 1.5px)';
  section.style.backgroundSize = '22px 22px';
  section.style.pointerEvents = 'none';
  section.style.overflow = 'hidden';

  const isClassic = typeof window !== 'undefined' && (
    window.location.search.includes('classic') ||
    window.location.search.includes('view=classic')
  );
  const prefersReduced = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isReduced = prefersReduced || isClassic;

  let stages = [];
  let stageLeft = null;
  let stageRight = null;

  if (isReduced) {
    // 8. CLASSIC / REDUCED MOTION: single stage, no split, static centered heading
    const singleStage = buildStage(skillsData);
    if (singleStage._refs?.watermark) {
      singleStage._refs.watermark.classList.add('skills-static-heading');
      singleStage._refs.watermark.setAttribute('aria-hidden', 'false');
    }
    section.appendChild(singleStage);
    stages = [singleStage];
  } else {
    // 2. SKILLS BUILDS TWICE: two layers (.skills-left and .skills-right)
    // each containing an identical watermark copy clipped at 50vw
    stageLeft = buildStage(skillsData);
    stageLeft.classList.add('skills-left');

    stageRight = buildStage(skillsData);
    stageRight.classList.add('skills-right');

    section.appendChild(stageLeft);
    section.appendChild(stageRight);
    stages = [stageLeft, stageRight];
  }

  // Dimensions state
  let isMobile = window.innerWidth < 700;
  let cardW = isMobile ? Math.min(360, window.innerWidth * 0.84) : Math.min(640, window.innerWidth * 0.52);
  let cardH = isMobile ? cardW * 1.25 : 0.62 * cardW;
  let gap = 0.18 * cardW;
  const cols = 3;
  const rows = 2;
  let gapG = 0.06 * cardW;
  let gridScale = 1.0;
  let gridBandGap = 120;
  let unscaledGridW = cols * cardW + (cols - 1) * gapG;
  let unscaledGridH = rows * cardH + gridBandGap;
  let gridCenterY = window.innerHeight * 0.50;

  let measuredWordW = 0;
  let measuredWordH = 0;
  let sweepT = 0;

  function recalcDimensions() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    isMobile = W < 700;

    cardW = isMobile ? Math.min(360, W * 0.84) : Math.min(640, W * 0.52);
    cardH = isMobile ? cardW * 1.25 : 0.62 * cardW;
    gap = 0.18 * cardW;
    gapG = 0.06 * cardW;

    // Word font-size: spans at most 90vw (96vw on mobile) and height fits band
    const maxWordSpan = (isMobile ? 0.96 : 0.90) * W;
    let computedFontSize = Math.min(maxWordSpan / 4.98, H * 0.15);
    computedFontSize = Math.max(32, Math.min(computedFontSize, 220));

    for (const st of stages) {
      if (st._refs?.watermark) {
        st._refs.watermark.style.fontSize = `${computedFontSize.toFixed(2)}px`;
      }
    }

    const sampleWm = stages[0]?._refs?.watermark;
    if (sampleWm) {
      const wmRect = sampleWm.getBoundingClientRect();
      measuredWordW = wmRect.width || (computedFontSize * 4.98);
      measuredWordH = wmRect.height || computedFontSize;

      if (measuredWordW > maxWordSpan) {
        const factor = maxWordSpan / measuredWordW;
        computedFontSize *= factor;
        for (const st of stages) {
          if (st._refs?.watermark) {
            st._refs.watermark.style.fontSize = `${computedFontSize.toFixed(2)}px`;
          }
        }
        measuredWordW = maxWordSpan;
        measuredWordH *= factor;
      }
    } else {
      measuredWordW = maxWordSpan;
      measuredWordH = computedFontSize;
    }

    // Grid band: vertical gap between the two rows = word rendered height + 24px on each side
    gridBandGap = measuredWordH + 48;

    unscaledGridW = cols * cardW + (cols - 1) * gapG;
    unscaledGridH = rows * cardH + gridBandGap;

    gridScale = Math.min((0.92 * W) / unscaledGridW, (0.86 * H) / unscaledGridH, 1.0);
    gridCenterY = H * 0.50;

    for (const st of stages) {
      const cards = st._refs?.cardElements || [];
      for (let i = 0; i < cards.length; i++) {
        cards[i].style.width = `${cardW}px`;
        cards[i].style.height = `${cardH}px`;
      }
    }

    // Sweep offset: start translate at p = 0 has left edge at 0.28W
    sweepT = 0.28 * W - (W - measuredWordW) / 2;

    if (import.meta.env?.DEV) {
      const p09Left = W / 2 - measuredWordW / 2;
      const p09Right = W / 2 + measuredWordW / 2;
      const p09Top = H / 2 - measuredWordH / 2;
      const p09Bottom = H / 2 + measuredWordH / 2;
      const p09CentreX = W / 2;
      const cutX = W / 2;

      console.log('[skills-watermark p=0.9 cut alignment]', {
        p: 0.9,
        rect: {
          x: Number(p09Left.toFixed(2)),
          y: Number(p09Top.toFixed(2)),
          width: Number(measuredWordW.toFixed(2)),
          height: Number(measuredWordH.toFixed(2)),
          left: Number(p09Left.toFixed(2)),
          right: Number(p09Right.toFixed(2)),
          top: Number(p09Top.toFixed(2)),
          bottom: Number(p09Bottom.toFixed(2)),
        },
        centreX: Number(p09CentreX.toFixed(2)),
        cutX: Number(cutX.toFixed(2)),
        fullyInsideViewport: p09Left >= 0 && p09Right <= W,
        matchesCutX: p09CentreX === cutX,
      });
    }
  }

  recalcDimensions();

  function clamp(v, min = 0, max = 1) {
    return Math.min(max, Math.max(min, v));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const x = t - 1;
    return 1 + c3 * Math.pow(x, 3) + c1 * Math.pow(x, 2);
  }

  function power3In(t) {
    return t * t * t;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  const seededRotZ = [-0.8, 0.9, -1.0, 0.7, -0.6, 0.9];
  const N = 6;

  // Frame Render Function (Pure function of p 0..1)
  function render(p) {
    const W = window.innerWidth;
    const H = window.innerHeight;

    // 5. STREAK (p 0.00 to 0.14)
    const tStreak = clamp(p / 0.14, 0, 1);
    const cubeXvw = -5 + 110 * power3In(tStreak);
    const scaleX = 1 + 2 * Math.sin(Math.PI * tStreak);
    const cubeOpacity = p < 0.12 ? 1 : 0;
    const cubeTransform = `translate3d(${cubeXvw.toFixed(2)}vw, -50%, 0) scaleX(${scaleX.toFixed(3)})`;

    // Trail Line
    const trailWidth = Math.max(0, cubeXvw);
    const trailColor = p < 0.10 ? '#0A0A0A' : '#FFFFFF';

    // 6. BLACK FILL (p 0.06 to 0.14)
    const tFill = clamp((p - 0.06) / (0.14 - 0.06), 0, 1);
    const eFill = easeInOutCubic(tFill);
    const insetY = (1 - eFill) * 50;
    const blackClip = `inset(${insetY.toFixed(2)}% 0% ${insetY.toFixed(2)}% 0%)`;

    // 7. WATERMARK SWEEP (p 0.00 to 0.80 sweep to center, hold center 0.80 to 1.00)
    let sweepTranslate = 0;
    if (p < 0.80) {
      const u = clamp(p / 0.80, 0, 1);
      sweepTranslate = sweepT * (1 - easeInOutCubic(u));
    } else {
      sweepTranslate = 0;
    }

    // Word visibility in grid: opacity 1 from p 0.12 onward;
    // stroke transitions from 1.5px rgba(255,255,255,0.35) to 1.5px rgba(255,255,255,0.7) during reveal (p 0.80 to 0.94)
    const watermarkOpacity = p >= 0.12 ? '1' : clamp(p / 0.12, 0, 1).toFixed(3);
    let strokeAlpha = 0.35;
    if (p >= 0.80) {
      const eReveal = easeInOutCubic(clamp((p - 0.80) / 0.14, 0, 1));
      strokeAlpha = 0.35 + 0.35 * eReveal;
    }
    const strokeWidth = isMobile ? 1.25 : 1.5;
    const watermarkStroke = `${strokeWidth}px rgba(255, 255, 255, ${strokeAlpha.toFixed(3)})`;
    const watermarkTransform = `translate(calc(-50% + ${sweepTranslate.toFixed(2)}px), -50%)`;

    if (import.meta.env?.DEV) {
      if (Math.abs(p - 0.9) < 0.005) {
        const wm = stages[0]?._refs?.watermark;
        if (wm) {
          const rect = wm.getBoundingClientRect();
          const centreX = rect.left + rect.width / 2;
          const cutX = W / 2;
          console.log('[skills-watermark cut alignment p=0.9]', {
            p: Number(p.toFixed(3)),
            rect: {
              x: Number(rect.x.toFixed(2)),
              y: Number(rect.y.toFixed(2)),
              width: Number(rect.width.toFixed(2)),
              height: Number(rect.height.toFixed(2)),
              left: Number(rect.left.toFixed(2)),
              right: Number(rect.right.toFixed(2)),
              top: Number(rect.top.toFixed(2)),
              bottom: Number(rect.bottom.toFixed(2)),
            },
            centreX: Number(centreX.toFixed(2)),
            cutX: Number(cutX.toFixed(2)),
            fullyInsideViewport: rect.left >= 0 && rect.right <= W,
            matchesCutX: Math.abs(centreX - cutX) < 1.0,
          });
        }
      }
    }

    // Toggle compact mode for mobile grid
    if (isMobile) {
      if (p >= 0.80) {
        section.classList.add('is-grid-compact');
      } else {
        section.classList.remove('is-grid-compact');
      }
    }

    // Card transform calculations
    const cardTransforms = [];
    const cardPositions = [];

    for (let i = 0; i < N; i++) {
      const offset_i = (i % 2 === 0 ? -1 : 1) * 0.6 * cardH;

      let x = 0;
      let y = 0;
      let scale = 1.0;
      let rotateY = 0;
      let rotateZ = 0;
      let blur = 0;
      let opacity = 1.0;
      let visibility = 'visible';
      let zIndex = 10;

      if (p < 0.34) {
        // POP (p 0.14 to 0.34)
        const xi = i * (cardW + gap);
        const local = clamp((p - (0.14 + i * 0.025)) / 0.12, 0, 1);
        const eBack = easeOutBack(local);

        x = xi;
        y = offset_i * eBack;
        scale = 0.2 + 0.8 * eBack;
        opacity = clamp(local * 4, 0, 1);
        rotateY = 0;
        rotateZ = 0;
        blur = 0;
        visibility = opacity > 0.01 ? 'visible' : 'hidden';
        zIndex = 20 - i;
      } else if (p < 0.80) {
        // TRAVEL (p 0.34 to 0.80)
        const tTravel = easeInOutCubic(clamp((p - 0.34) / 0.46, 0, 1));
        const f = (N - 1) * tTravel;
        const d = i - f;

        x = d * (cardW + gap);
        y = offset_i * (1 - tTravel);
        rotateY = clamp(-d * 22, -32, 32);
        rotateZ = Math.abs(d) < 0.5 ? -1.2 : 0;

        const absD = Math.min(Math.abs(d), 1.5);
        scale = 1 - 0.14 * absD;
        blur = absD * 4;
        opacity = 1 - 0.4 * absD;
        visibility = Math.abs(d) > 2.6 ? 'hidden' : 'visible';
        zIndex = Math.round(100 - Math.abs(d) * 20);
      } else {
        // REVEAL ALL (p 0.80 to 0.94)
        const e = easeInOutCubic(clamp((p - 0.80) / 0.14, 0, 1));

        // Travel state at f = N - 1 = 5
        const d5 = i - (N - 1);
        const travelX = d5 * (cardW + gap);
        const travelY = 0;
        const travelRotateY = clamp(-d5 * 22, -32, 32);
        const travelRotateZ = i === N - 1 ? -1.2 : 0;
        const absD5 = Math.min(Math.abs(d5), 1.5);
        const travelScale = 1 - 0.14 * absD5;
        const travelBlur = absD5 * 4;
        const travelOpacity = 1 - 0.4 * absD5;

        // Grid Target state: row 0 sits above band, row 1 sits below band
        const col = i % cols;
        const row = Math.floor(i / cols);
        const gridTargetX = (-unscaledGridW / 2 + col * (cardW + gapG) + cardW / 2) * gridScale;
        const rowOffset = (row === 0 ? -1 : 1) * (gridBandGap / 2 + cardH / 2) * gridScale;
        const gridTargetY = (gridCenterY - H / 2) + rowOffset;
        const gridRotateY = 0;
        const gridRotateZ = seededRotZ[i] || 0;
        const targetScale = gridScale;
        const gridBlur = 0;
        const targetOpacity = 1.0;

        x = lerp(travelX, gridTargetX, e);
        y = lerp(travelY, gridTargetY, e);
        scale = lerp(travelScale, targetScale, e);
        rotateY = lerp(travelRotateY, gridRotateY, e);
        rotateZ = lerp(travelRotateZ, gridRotateZ, e);
        blur = lerp(travelBlur, gridBlur, e);
        opacity = lerp(travelOpacity, targetOpacity, e);
        visibility = 'visible';
        zIndex = 10 + i;
      }

      cardTransforms.push({
        transform: `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        filter: blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none',
        opacity: opacity.toFixed(3),
        visibility,
        zIndex: zIndex.toString(),
      });

      cardPositions.push({ x, y, opacity, visibility });
    }

    // Trail fade in Travel Phase (p 0.34 to 0.48)
    let trailOp = 1;
    let trailDisp = 'block';
    if (p >= 0.34) {
      const t = clamp((p - 0.34) / 0.46, 0, 1);
      trailOp = clamp(1 - t / 0.3, 0, 1);
      trailDisp = trailOp > 0.01 ? 'block' : 'none';
    }

    // Chain links opacity
    let linkGlobalOp = 0;
    if (p >= 0.34 && p < 0.80) {
      const t = clamp((p - 0.34) / 0.46, 0, 1);
      linkGlobalOp = clamp((t - 0.3) / 0.3, 0, 1);
    } else if (p >= 0.80) {
      const e = clamp((p - 0.80) / 0.14, 0, 1);
      linkGlobalOp = clamp(1 - e / 0.4, 0, 1);
    }

    // Apply animation values to both layers (or single layer) identically
    for (const st of stages) {
      const r = st._refs;
      if (!r) continue;

      // Streak cube
      r.cube.style.transform = cubeTransform;
      r.cube.style.opacity = cubeOpacity.toString();

      // Trail
      r.trail.style.width = `${trailWidth.toFixed(2)}vw`;
      r.trail.style.backgroundColor = trailColor;
      r.trail.style.opacity = trailOp.toFixed(3);
      r.trail.style.display = trailDisp;

      // Black fill
      r.blackBg.style.clipPath = blackClip;

      // Watermark copy inside this layer (.skills-left and .skills-right each have one)
      if (r.watermark && !isReduced) {
        r.watermark.style.transform = watermarkTransform;
        r.watermark.style.opacity = watermarkOpacity;
        r.watermark.style.webkitTextStroke = watermarkStroke;
      }

      // Cards
      const cards = r.cardElements || [];
      for (let i = 0; i < N; i++) {
        const ct = cardTransforms[i];
        if (cards[i] && ct) {
          cards[i].style.transform = ct.transform;
          cards[i].style.filter = ct.filter;
          cards[i].style.opacity = ct.opacity;
          cards[i].style.visibility = ct.visibility;
          cards[i].style.zIndex = ct.zIndex;
        }
      }

      // Chain links
      const links = r.linkElements || [];
      for (let k = 0; k < links.length; k++) {
        const linkSvg = links[k];
        const p1 = cardPositions[k];
        const p2 = cardPositions[k + 1];

        if (!p1 || !p2 || linkGlobalOp <= 0.005) {
          linkSvg.style.display = 'none';
          continue;
        }

        const lx = (p1.x + p2.x) / 2;
        const ly = (p1.y + p2.y) / 2;
        const nearerOp = Math.max(p1.opacity, p2.opacity);
        const linkOp = linkGlobalOp * nearerOp;

        if (linkOp <= 0.01 || (p1.visibility === 'hidden' && p2.visibility === 'hidden')) {
          linkSvg.style.display = 'none';
        } else {
          linkSvg.style.display = 'block';
          linkSvg.style.transform = `translate3d(calc(-50% + ${lx.toFixed(1)}px), calc(-50% + ${ly.toFixed(1)}px), 0)`;
          linkSvg.style.opacity = linkOp.toFixed(3);
        }
      }
    }
  }

  // Initial draw
  render(0);

  // Standalone ScrollTrigger setup
  const len = CONFIG.scrollLengths?.skills || 300;
  const hold = CONFIG.holdVh?.skills ?? (holdVh?.skills ?? 0);
  const total = len + hold;

  ScrollTrigger.create({
    id: 'skills-trigger',
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * (total / 100)}`,
    pin: true,
    scrub: 0.5,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const progress = self.progress;
      const p = clamp(progress * total / len, 0, 1);
      const h = hold > 0 ? clamp((progress * total - len) / hold, 0, 1) : 0;

      if (hold > 0 && (progress * total - len) > 0) {
        section.dispatchEvent(new CustomEvent('scene-hold', { detail: { p: h } }));
      }

      render(p);
    },
    onRefresh: () => {
      recalcDimensions();
      render(0);
    },
  });

  // Debounced resize handler (150ms)
  let resizeTimer;
  function handleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      recalcDimensions();
      ScrollTrigger.refresh();
    }, 150);
  }

  window.addEventListener('resize', handleResize);

  return {
    update: render,
    recalc: recalcDimensions,
    stageLeft,
    stageRight,
  };
}
