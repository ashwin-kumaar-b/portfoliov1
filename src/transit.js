// ============================================================
// transit.js — Fixed Transit Cube between Hackathons & Rocket
// ============================================================
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { rocketTotalLen } from './config.js';
import { createBeat } from './beats.js';

/**
 * Initializes the transit cube connecting the hackathons spine to the rocket window.
 *
 * @param {Object} options
 * @param {boolean} [options.reducedMotion]
 * @param {Function} [options.getNode0ScreenYAtProgress]
 * @param {Function} [options.getRocketWindowPosScreen]
 * @param {Function} [options.getRocketWindowCube]
 * @returns {{ recompute: Function, update: Function, dispose: Function }}
 */
export function initTransit(options = {}) {
  const isReduced = options.reducedMotion ||
    (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (isReduced) {
    return {
      recompute: () => {},
      update: () => {},
      dispose: () => {},
    };
  }

  // 1. Create Fixed DOM Elements appended to body
  // Cube: 14px yellow cube, z-index 9000, pointer-events none, left 50vw, transform translate(-50%, -50%)
  const cubeEl = document.createElement('div');
  cubeEl.className = 'transit-cube';
  cubeEl.id = 'transit-cube';
  cubeEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cubeEl);

  // Trail: 2px white trail pointing up behind the cube, base length 120px
  const trailEl = document.createElement('div');
  trailEl.className = 'transit-trail';
  trailEl.id = 'transit-trail';
  trailEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(trailEl);

  // Arrival flash ring: white ring flashing at window screen position
  const flashRingEl = document.createElement('div');
  flashRingEl.className = 'transit-flash-ring';
  flashRingEl.id = 'transit-flash-ring';
  flashRingEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(flashRingEl);

  // Arrival window flash: white bloom flash at window screen position
  const windowFlashEl = document.createElement('div');
  windowFlashEl.className = 'transit-window-flash';
  windowFlashEl.id = 'transit-window-flash';
  windowFlashEl.setAttribute('aria-hidden', 'true');
  windowFlashEl.style.position = 'fixed';
  windowFlashEl.style.width = '36px';
  windowFlashEl.style.height = '36px';
  windowFlashEl.style.borderRadius = '50%';
  windowFlashEl.style.backgroundColor = '#FFFFFF';
  windowFlashEl.style.boxShadow = '0 0 24px #FFFFFF, 0 0 48px #FFFFFF';
  windowFlashEl.style.pointerEvents = 'none';
  windowFlashEl.style.zIndex = '9002';
  windowFlashEl.style.left = '50vw';
  windowFlashEl.style.transform = 'translate(-50%, -50%)';
  windowFlashEl.style.opacity = '0';
  windowFlashEl.style.display = 'none';
  document.body.appendChild(windowFlashEl);

  // Real-time Arrival Beat (cube scales to 0 in 0.15s, ring scales 0.2->3 and fades in 0.45s, window flash fades in/out in 0.25s)
  const arrivalBeat = createBeat({
    build(tl) {
      tl.to(cubeEl, {
        scale: 0,
        opacity: 0,
        duration: 0.15,
        ease: 'power2.in',
      }, 0);

      tl.fromTo(flashRingEl,
        { scale: 0.2, opacity: 1, display: 'block' },
        {
          scale: 3.0,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          onComplete: () => { flashRingEl.style.display = 'none'; },
        },
        0
      );

      tl.fromTo(windowFlashEl,
        { opacity: 0, display: 'block' },
        {
          opacity: 0.8,
          duration: 0.08,
          ease: 'power2.out',
        },
        0
      );
      tl.to(windowFlashEl, {
        opacity: 0,
        duration: 0.17,
        ease: 'power2.in',
        onComplete: () => { windowFlashEl.style.display = 'none'; },
      }, 0.08);
    },
  });

  // State
  let S0 = 0;
  let S1 = 0;
  let S2 = 0;
  let startY = 0;
  let endY = 0;
  let windowTargetScreenY = window.innerHeight * 0.4;
  let anchorValid = false;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, min = 0, max = 1) {
    return Math.min(max, Math.max(min, v));
  }

  function fadeCubeOut() {
    cubeEl.style.opacity = '0';
    cubeEl.style.display = 'none';
    trailEl.style.opacity = '0';
    trailEl.style.display = 'none';
    flashRingEl.style.display = 'none';
    windowFlashEl.style.display = 'none';
  }

  // 2. Recompute recalculates startY, endY, S0, and S1
  function recompute() {
    const wrapperST = ScrollTrigger.getById('skills-hackathons-trigger');
    const rocketST = ScrollTrigger.getById('rocket3d-trigger');
    const rocketSection = document.getElementById('scene-rocket');
    const node0El = document.querySelector('.hackathons-node-row[data-index="0"] .hackathons-node-square')
      || document.querySelector('.hackathons-node-square');

    const windowCube = (typeof options.getRocketWindowCube === 'function' ? options.getRocketWindowCube() : null)
      || rocketSection?.userData?.windowCube;

    // Check if either anchor is missing
    if (!node0El || !rocketSection || !windowCube) {
      anchorValid = false;
      fadeCubeOut();
      arrivalBeat.set(false);
      console.warn('[transit] Transit cube anchor missing, fading out.');
      return;
    }

    anchorValid = true;

    // S0: document scroll position where wrapper's progress reaches 0.88
    if (wrapperST) {
      S0 = wrapperST.start + 0.88 * (wrapperST.end - wrapperST.start);
    } else {
      S0 = 0;
    }

    // S1: document scroll position where rocket pre-launch reaches 12vh (the impact)
    // S2: document scroll position where transit trail completes (18vh)
    const arrivalFraction = 12 / (rocketTotalLen || 344);
    if (rocketST) {
      const rocketDist = rocketST.end - rocketST.start;
      S1 = rocketST.start + arrivalFraction * rocketDist;
      S2 = rocketST.start + (18 / (rocketTotalLen || 344)) * rocketDist;
    } else {
      const rRect = rocketSection.getBoundingClientRect();
      const rDocTop = rRect.top + window.scrollY;
      S1 = rDocTop + (12 / 100) * window.innerHeight;
      S2 = rDocTop + (18 / 100) * window.innerHeight;
    }

    // Start: document y of RobochipX node on the spine, taken from getBoundingClientRect plus scrollY
    if (typeof options.getNode0ScreenYAtProgress === 'function') {
      const node0ScreenY = options.getNode0ScreenYAtProgress(0.88);
      startY = S0 + node0ScreenY;
    } else {
      const node0Rect = node0El.getBoundingClientRect();
      startY = node0Rect.top + window.scrollY;
    }

    // End: document y of rocket.userData.windowCube,
    // taken from rocket section's position (rect plus scrollY) and window's projected screen position
    let winScreen = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.4 };
    if (typeof options.getRocketWindowPosScreen === 'function') {
      winScreen = options.getRocketWindowPosScreen();
    } else if (typeof rocketSection.getWindowPosScreen === 'function') {
      winScreen = rocketSection.getWindowPosScreen();
    }
    windowTargetScreenY = winScreen.y;

    // At S1, the rocket section is pinned at top 0, so document Y = S1 + window's screen Y
    endY = S1 + windowTargetScreenY;
  }

  // 3. Render / Update on scroll
  function updateTransit(scrollY = window.scrollY) {
    if (!anchorValid || S1 <= S0) {
      fadeCubeOut();
      arrivalBeat.set(false);
      return;
    }

    const rawT = (scrollY - S0) / (S1 - S0);

    if (rawT < 0) {
      // Before S0: hidden (opacity 0)
      fadeCubeOut();
      arrivalBeat.set(false);
    } else if (rawT < 1.0) {
      // Between S0 and S1 (rawT in [0, 1)):
      arrivalBeat.set(false);
      const t = rawT;
      // Document y = lerp(startY, endY, t^2.2) (power ease-in accelerates through spine)
      const docY = lerp(startY, endY, Math.pow(t, 2.2));
      // Viewport y = documentY - scrollY, x stays at 50vw
      const viewportY = docY - scrollY;

      cubeEl.style.display = 'block';
      cubeEl.style.left = '50vw';
      cubeEl.style.top = `${viewportY.toFixed(1)}px`;
      cubeEl.style.transform = 'translate(-50%, -50%) scale(1)';
      cubeEl.style.opacity = '1';

      // Trail length scales with current speed up to 240px
      const speedNorm = Math.pow(t, 1.2);
      const trailLen = Math.min(240, 120 + 120 * speedNorm);

      trailEl.style.display = 'block';
      trailEl.style.left = '50vw';
      trailEl.style.top = `${(viewportY - trailLen).toFixed(1)}px`;
      trailEl.style.height = `${trailLen.toFixed(1)}px`;
      trailEl.style.opacity = '1';

      flashRingEl.style.display = 'none';
      windowFlashEl.style.display = 'none';
    } else {
      // Arrival beat, on when the transit's raw t >= 1
      trailEl.style.display = 'none';
      cubeEl.style.left = '50vw';
      cubeEl.style.top = `${windowTargetScreenY.toFixed(1)}px`;
      flashRingEl.style.left = '50vw';
      flashRingEl.style.top = `${windowTargetScreenY.toFixed(1)}px`;
      windowFlashEl.style.left = '50vw';
      windowFlashEl.style.top = `${windowTargetScreenY.toFixed(1)}px`;

      arrivalBeat.set(true);
    }
  }

  // 4. Resize and ScrollTrigger Refresh Listeners (debounced 150ms)
  let resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      recompute();
      updateTransit(window.scrollY);
    }, 150);
  }

  function onSTRefresh() {
    recompute();
    updateTransit(window.scrollY);
  }

  window.addEventListener('resize', onResize);
  ScrollTrigger.addEventListener('refresh', onSTRefresh);

  const scrollHandler = () => updateTransit(window.scrollY);
  window.addEventListener('scroll', scrollHandler, { passive: true });

  // Initial calculation
  recompute();
  updateTransit(window.scrollY);

  return {
    recompute,
    update: updateTransit,
    dispose: () => {
      window.removeEventListener('resize', onResize);
      ScrollTrigger.removeEventListener('refresh', onSTRefresh);
      window.removeEventListener('scroll', scrollHandler);
      arrivalBeat.tl.kill();
      if (cubeEl.parentNode) cubeEl.parentNode.removeChild(cubeEl);
      if (trailEl.parentNode) trailEl.parentNode.removeChild(trailEl);
      if (flashRingEl.parentNode) flashRingEl.parentNode.removeChild(flashRingEl);
      if (windowFlashEl.parentNode) windowFlashEl.parentNode.removeChild(windowFlashEl);
    },
  };
}
