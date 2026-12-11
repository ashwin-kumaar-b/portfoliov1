// ============================================================
// main.js — App entry: Lenis smooth-scroll, GSAP ScrollTrigger,
//           loader, reduced-motion check, scene init
// ============================================================
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { CONFIG } from './config.js';
// Scene initialisers
import { initIntro } from './scenes/intro.js';
import { initFlip }  from './scenes/flip.js';
// Future phases
import { initRun }    from './scenes/run.js';
import { initSkills } from './scenes/skills.js';
import { initHackathons } from './scenes/hackathons.js';
import { initRocket } from './scenes/rocket.js';
import { initRocket3D } from './scenes/rocket3d.js';
import { initTransit } from './transit.js';
import { initMoon }   from './scenes/moon.js';
import { initMoon3D } from './scenes/moon3d.js';
import { initTrain }  from './scenes/train.js';
import { initBase }   from './scenes/base.js';
import { initSpace }  from './scenes/space.js';
import { initNav }    from './nav.js';
import achievements from '../data/achievements.json';
import projects     from '../data/projects.json';
import skillsData   from '../data/skills.json';

// Register GSAP plugin
gsap.registerPlugin(ScrollTrigger);

// ── Reduced motion check ──
const prefersReducedMotion =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderStaticContent(staticEl) {
  if (!staticEl) return;
  staticEl.removeAttribute('hidden');

  const achievementsList = (achievements || []).map((item, idx) => `
    <div class="classic-hack-item selected">
      <div class="classic-hack-badge">${item.tag || `// ACHIEVEMENT 0${idx + 1}`}</div>
      <div class="classic-hack-main">
        <h3>${item.title}</h3>
        <p class="classic-hack-desc">${item.detail}</p>
      </div>
    </div>
  `).join('');

  const projectsList = (projects || []).map((proj) => `
    <div class="classic-project-card">
      <div>
        <div class="classic-project-top">
          <h3 class="classic-project-title">${proj.title}</h3>
          <a href="${proj.link && proj.link !== '#' ? proj.link : 'https://github.com/ashwin-kumaar-b'}" target="_blank" rel="noopener noreferrer" class="classic-project-link">
            EXPLORE ↗
          </a>
        </div>
        <p class="classic-project-desc">${proj.description}</p>
      </div>
      <div class="classic-project-tags">
        ${(proj.tags || []).map(t => `<span>${t}</span>`).join('')}
      </div>
    </div>
  `).join('');

  staticEl.innerHTML = `
    <!-- Top Return Banner -->
    <div class="classic-mode-banner">
      <div class="classic-banner-info">
        <span class="classic-pulse-dot" aria-hidden="true"></span>
        <span>Classic Static View</span>
        <span class="classic-banner-sep">·</span>
        <span class="classic-banner-sub">Reading &amp; Quick Navigation Layout</span>
      </div>
      <button type="button" class="classic-switch-btn" onclick="window.setViewMode('cinematic')">
        <span>✨ Return to 3D Experience</span>
        <span>🚀</span>
      </button>
    </div>

    <!-- Hero Profile Section -->
    <section id="static-hero" class="classic-hero">
      <div class="classic-hero-top">
        <div class="classic-profile-avatar">
          <span>A</span>
        </div>
        <div class="classic-hero-badge">
          <span class="classic-pulse-green"></span>
          <span>Open to AI / Web / Flutter Opportunities</span>
        </div>
      </div>
      <h1 class="classic-hero-name">Ashwin Kumaar B</h1>
      <p class="classic-hero-title">B.Tech AI &amp; Data Science · Rajalakshmi Institute of Technology</p>
      <p class="classic-hero-location">📍 Chennai, India</p>
      <p class="classic-hero-tagline">
        Building tech that helps people make better decisions — specialized in intelligent telemetry, machine learning, predictive maintenance, and resilient distributed systems.
      </p>
      <div class="classic-hero-actions">
        <a href="mailto:ashwinkumaar.bk@gmail.com" class="classic-action-btn primary">Email Me ✉</a>
        <a href="https://www.linkedin.com/in/ashwin-kumaar-b-16271932b/" target="_blank" rel="noopener noreferrer" class="classic-action-btn">LinkedIn ↗</a>
        <a href="https://github.com/ashwin-kumaar-b" target="_blank" rel="noopener noreferrer" class="classic-action-btn">GitHub ↗</a>
        <button type="button" class="classic-action-btn highlight" onclick="window.setViewMode('cinematic')">
          Launch 3D Cinematic Mode 🚀
        </button>
      </div>
    </section>

    <!-- Domains Section -->
    <section id="static-domains" class="classic-section">
      <div class="classic-section-header">
        <span class="classic-section-sub">// 01. SPECIALIZATIONS</span>
        <h2 class="classic-section-title">Core Domains &amp; Focus</h2>
      </div>
      <div class="classic-grid-2">
        <div class="classic-domain-card">
          <div class="classic-card-icon">🩺</div>
          <h3>Clinical AI &amp; Medical Screening</h3>
          <p>End-to-end medical screening pipelines grading retinal fundus images for Diabetic Retinopathy in &lt;2s with Grad-CAM explainability, ONNX-optimized FastAPI inference, and dynamic medical-grade PDF reporting.</p>
          <div class="classic-card-tags">
            <span>EfficientNet</span><span>ONNX Runtime</span><span>Grad-CAM</span><span>React 19</span>
          </div>
        </div>
        <div class="classic-domain-card">
          <div class="classic-card-icon">🤖</div>
          <h3>Predictive Maintenance &amp; Telemetry</h3>
          <p>PHM telemetry and Remaining Useful Life (RUL) estimation using XGBoost algorithms and real-time edge telemetry analysis to preempt device hardware failures.</p>
          <div class="classic-card-tags">
            <span>XGBoost</span><span>PHM Telemetry</span><span>Hardware Analytics</span>
          </div>
        </div>
        <div class="classic-domain-card">
          <div class="classic-card-icon">📡</div>
          <h3>Zero-Cloud Neural Mesh Comms</h3>
          <p>100% offline, zero-cloud emergency communication. Transcribes Indic voice to ~0.4 KB packets via on-device INT8 neural models, hopped over Wi-Fi Direct and BLE mesh with 360° Haversine radar triage.</p>
          <div class="classic-card-tags">
            <span>Sherpa-ONNX</span><span>Wi-Fi Direct</span><span>Bluetooth Mesh</span><span>SIH 2026</span>
          </div>
        </div>
        <div class="classic-domain-card">
          <div class="classic-card-icon">💊</div>
          <h3>Medication &amp; Dietary Intelligence</h3>
          <p>Smart healthcare platform providing precision medication scheduling, automated food and nutritional synergy suggestions to accelerate recovery, and real-time drug interaction safety checks.</p>
          <div class="classic-card-tags">
            <span>Healthcare</span><span>Drug Interactions</span><span>Dietary AI</span><span>Web &amp; Mobile</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Skills Section -->
    <section id="static-skills" class="classic-section">
      <div class="classic-section-header">
        <span class="classic-section-sub">// 02. TECHNICAL PROFICIENCY</span>
        <h2 class="classic-section-title">Skills &amp; Technologies</h2>
      </div>
      <div class="classic-skills-grid">
        ${(skillsData.groups || []).map(group => `
          <div class="classic-skill-category">
            <h4>${group.label}</h4>
            <div class="classic-tag-group" aria-label="${group.label}">
              ${(group.items || []).map(item => {
                const name = typeof item === 'string' ? item : item.name;
                return `<span class="classic-tag yellow">${name}</span>`;
              }).join('')}
            </div>
            ${(group.usedIn && group.usedIn.length > 0) ? `
              <div style="margin-top: 0.6rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem;">
                <span style="font-size: 11px; text-transform: uppercase; color: #888; font-weight: 700;">Used in:</span>
                ${group.usedIn.map(u => `<span style="font-size: 11px; border: 1px solid rgba(255,255,255,0.2); border-radius: 999px; padding: 1px 7px; color: #aaa;">${u}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
      <div class="classic-skills-meta" style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.6rem; font-family: var(--font-mono); border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem;">
        <div>
          <strong style="color: var(--c-yellow, #FFD400); text-transform: uppercase;">Experience:</strong>
          <span style="color: #eee; margin-left: 0.5rem;">${(skillsData.experience || []).join(' / ')}</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;">
          <strong style="color: var(--c-yellow, #FFD400); text-transform: uppercase;">Domains:</strong>
          <div style="display: inline-flex; flex-wrap: wrap; gap: 0.4rem; margin-left: 0.25rem;">
            ${(skillsData.domains || []).map(d => `<span style="font-size: 0.85rem; border: 1px solid #444; border-radius: 999px; padding: 0.2em 0.6em; color: #ccc;">${d}</span>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Hackathons Section -->
    <section id="static-hackathons" class="classic-section">
      <div class="classic-section-header">
        <span class="classic-section-sub">// 03. COMPETITIVE ARENA</span>
        <h2 class="classic-section-title">Hackathons &amp; Recognition</h2>
      </div>
      <div class="classic-hackathons-list">
        <div class="classic-hack-item winner">
          <div class="classic-hack-badge">🏆 1st Place Winner</div>
          <div class="classic-hack-main">
            <h3>RobochipX 2026 — AI Track</h3>
            <p class="classic-hack-org">Department of VLSI · Rajalakshmi Institute of Technology (RIT Chennai)</p>
            <p class="classic-hack-desc">Won 1st place in the flagship AI Track, developing an end-to-end intelligent automation telemetry model recognized for real-time model accuracy and production viability.</p>
          </div>
        </div>
        <div class="classic-hack-item finalist">
          <div class="classic-hack-badge">🎖️ Shortlisted Finalist (Out of 3,000+)</div>
          <div class="classic-hack-main">
            <h3>CSI ORIGIN 2026 — Offline Hackathon</h3>
            <p class="classic-hack-org">Computer Society of India · VIT Chennai</p>
            <p class="classic-hack-desc">Shortlisted in competitive online prelims out of 3,000+ national participants and qualified for the on-campus finale hackathon at VIT Chennai.</p>
          </div>
        </div>
        <div class="classic-hack-item selected">
          <div class="classic-hack-badge">🏛️ Selected College Representative</div>
          <div class="classic-hack-main">
            <h3>Smart India Hackathon (SIH 2026)</h3>
            <p class="classic-hack-org">Internal Hackathon Round · Rajalakshmi Institute of Technology</p>
            <p class="classic-hack-desc">Selected in the highly competitive institutional internal hackathon round at RIT to represent the college at the national Smart India Hackathon (SIH 2026).</p>
          </div>
        </div>
        <div class="classic-hack-item participant">
          <div class="classic-hack-badge">⚡ 24h Sprint Participant</div>
          <div class="classic-hack-main">
            <h3>CODEATHON 4.0</h3>
            <p class="classic-hack-org">Department of CSE &amp; CSBS · Prathyusha Engineering College (10th &amp; 11th March 2026)</p>
            <p class="classic-hack-desc">Competed in rapid 24-hour sprint developing and presenting algorithmic prototypes under strict criteria.</p>
          </div>
        </div>
        <div class="classic-hack-item participant">
          <div class="classic-hack-badge">🔬 Engineering Hackathon Participant</div>
          <div class="classic-hack-main">
            <h3>Nanohack 2026</h3>
            <p class="classic-hack-org">SIMATS Engineering, Chennai</p>
            <p class="classic-hack-desc">Engineered smart-technology solutions addressing real-world engineering constraints in high-pressure team setting.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Projects Section -->
    <section id="static-projects" class="classic-section">
      <div class="classic-section-header">
        <span class="classic-section-sub">// 04. FEATURED PROJECTS</span>
        <h2 class="classic-section-title">Selected Works</h2>
      </div>
      <div class="classic-projects-grid">
        ${projectsList}
      </div>
    </section>

    <!-- Achievements Section -->
    <section id="static-achievements" class="classic-section">
      <div class="classic-section-header">
        <span class="classic-section-sub">// 05. HIGHLIGHTED ACHIEVEMENTS</span>
        <h2 class="classic-section-title">Mission Highlights</h2>
      </div>
      <div class="classic-hackathons-list">
        ${achievementsList}
      </div>
    </section>

    <!-- Bottom Return Banner -->
    <div class="classic-bottom-cta">
      <h3>Ready for the Full Experience?</h3>
      <p>Explore the animated 3D cyberpunk scroll journey with interactive runner, rocket launch, and lunar rover.</p>
      <button type="button" class="classic-switch-btn" onclick="window.setViewMode('cinematic')">
        <span>Launch 3D Cinematic Mode</span>
        <span>🚀</span>
      </button>
    </div>
  `;
}

let lenisInstance = null;

window.setViewMode = (mode) => {
  if (mode === 'classic') {
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'classic');
    window.history.replaceState({}, '', url.toString());

    if (lenisInstance) {
      lenisInstance.destroy();
      lenisInstance = null;
      if (typeof window !== 'undefined' && window.__lenis) {
        delete window.__lenis;
      }
    }
    document.getElementById('main-content')?.setAttribute('hidden', '');
    const staticEl = document.getElementById('static-content');
    if (staticEl) {
      renderStaticContent(staticEl);
      window.scrollTo(0, 0);
    }
    if (typeof window.__syncNavModeLabels === 'function') {
      window.__syncNavModeLabels('classic');
    }
  } else if (mode === 'cinematic' || mode === 'original') {
    const url = new URL(window.location.href);
    url.searchParams.delete('view');
    url.searchParams.delete('classic');
    // Fresh reload to clean URL guarantees pristine 3D WebGL context, GSAP, and Lenis setup
    window.location.href = url.pathname + (url.search ? url.search : '') + (url.hash ? url.hash : '');
  }
};

function boot() {
  const isClassic = typeof window !== 'undefined' && (
    window.location.search.includes('classic') ||
    window.location.search.includes('view=classic')
  );
  const isStaticVisible = document.getElementById('static-content')?.hasAttribute('hidden') === false;
  const isReduced = prefersReducedMotion || isClassic || isStaticVisible;

  if (isReduced) {
    // Phase 4: swap to a static layout (Do NOT create Lenis)
    document.getElementById('main-content')?.setAttribute('hidden', '');
    const staticEl = document.getElementById('static-content');
    renderStaticContent(staticEl);
    initNav();
    if (typeof window.__syncNavModeLabels === 'function') {
      window.__syncNavModeLabels('classic');
    }
    hideLoader();
    return;
  }

  // Intercept ScrollTrigger.create so any scrub > 0.5 is changed to 0.4 (forward all args)
  const origSTCreate = ScrollTrigger.create;
  ScrollTrigger.create = function (...args) {
    const vars = args[0];
    if (vars && typeof vars.scrub === 'number' && vars.scrub > 0.5) {
      vars.scrub = 0.4;
    }
    return origSTCreate.apply(this, args);
  };

  // ── Lenis smooth scroll (Single Driver) ──
  // Silkier base lerp (0.055) and controlled wheelMultiplier (0.6) to prevent skipping
  const BASE_LERP = 0.055;
  const BASE_WHEEL_MULTIPLIER = 0.6;
  const MIN_LERP = 0.035;
  const MIN_WHEEL_MULTIPLIER = 0.10;

  const lenis = new Lenis({
    lerp: BASE_LERP,
    smoothWheel: true,
    wheelMultiplier: BASE_WHEEL_MULTIPLIER,
    syncTouch: false,
    autoRaf: false,
  });
  lenisInstance = lenis;

  // Expose window.__lenis only when location.search includes 'debug'
  if (typeof window !== 'undefined' && window.location.search.includes('debug')) {
    window.__lenis = lenis;
  }

  // ── Premium Dynamic Scroll Resistance (Text Reading Slowdown) ──
  // Slows scrolling smoothly and exponentially when readable content is on screen,
  // preventing the user from accidentally skipping past information.
  // Fast blend rate (0.60) engages braking instantly before user can skip past content.
  let currentMultiplier = BASE_WHEEL_MULTIPLIER;
  let currentLerp = BASE_LERP;
  let cachedTextElements = null;

  function getTextElements() {
    if (!cachedTextElements || cachedTextElements.length === 0) {
      cachedTextElements = Array.from(document.querySelectorAll(
        '.space-card, .moon-card, .run-skill-tag, .run-text-block'
      ));
    }
    return cachedTextElements;
  }

  function getActiveTextIntensity() {
    const elements = getTextElements();
    let maxIntensity = 0;
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      if (el.style.display === 'none' || el.style.visibility === 'hidden') continue;
      let op = parseFloat(el.style.opacity);
      if (isNaN(op)) {
        if (el.classList.contains('is-focused')) {
          op = 1;
        } else {
          continue;
        }
      }
      if (op <= 0.02) continue;

      // Unfocused moon cards have a lower weighting
      if (el.classList.contains('moon-card') && !el.classList.contains('is-focused')) {
        op *= 0.35;
      }

      // Runner scene text tags shouldn't heavily brake scroll so the run feels dynamic and fast
      if (el.classList.contains('run-text-block') || el.classList.contains('run-skill-tag')) {
        op *= 0.15;
      }

      if (op > maxIntensity) {
        maxIntensity = op;
      }
    }
    return Math.min(1, Math.max(0, maxIntensity));
  }

  function updateScrollDamping() {
    const intensity = getActiveTextIntensity();

    // Aggressive exponential decay (exp(-2.8 * intensity)):
    // At intensity = 0.0 -> multiplier = 0.60, lerp = 0.055 (silky cruise)
    // At intensity = 0.5 -> multiplier ≈ 0.15 (heavy resistance)
    // At intensity = 1.0 -> multiplier = 0.10, lerp = 0.035 (magnetic reading mode, cannot skip)
    const targetMultiplier = Math.max(
      MIN_WHEEL_MULTIPLIER,
      BASE_WHEEL_MULTIPLIER * Math.exp(-2.8 * intensity)
    );
    const targetLerp = Math.max(
      MIN_LERP,
      BASE_LERP * Math.exp(-0.8 * intensity)
    );

    // Fast engagement (0.60) so braking clamps down immediately when text appears;
    // gentle recovery (0.12) when scrolling away.
    const blendRate = targetMultiplier < currentMultiplier ? 0.60 : 0.12;
    currentMultiplier += (targetMultiplier - currentMultiplier) * blendRate;
    currentLerp += (targetLerp - currentLerp) * blendRate;

    lenis.options.wheelMultiplier = currentMultiplier;
    lenis.options.lerp = currentLerp;
    if (lenis.virtualScroll && lenis.virtualScroll.options) {
      lenis.virtualScroll.options.wheelMultiplier = currentMultiplier;
      lenis.virtualScroll.options.touchMultiplier = currentMultiplier;
    }
  }

  // Clear cached text elements on ScrollTrigger refresh
  ScrollTrigger.addEventListener('refresh', () => {
    cachedTextElements = null;
  });

  // Sync Lenis → ScrollTrigger and drive ONLY via gsap.ticker with dynamic text slowdown
  lenis.on('scroll', (e) => {
    updateScrollDamping();
    ScrollTrigger.update(e);
  });

  gsap.ticker.add((time) => {
    updateScrollDamping();
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // ── Init scenes ──
  initIntro();
  initFlip();

  initRun();

  // ── Skills & Hackathons with Shared Wrapper, Dual-Layer Split, White Cut Line, and Centred Spine ──
  let hackathonsAPI = null;
  if (!prefersReducedMotion) {
    const skillsAPI = initSkills();
    const skillsST = ScrollTrigger.getById('skills-trigger');
    const skillsUpdate = skillsST?.vars?.onUpdate;
    // Kill the individual skills trigger so the shared wrapper manages the pin and progress
    skillsST?.kill();

    hackathonsAPI = initHackathons({ standalone: false });

    const wrapper = document.getElementById('skills-hackathons');
    const skillsSection = document.getElementById('scene-skills');
    const hackathonsSection = document.getElementById('scene-hackathons');
    const cube = document.getElementById('katana-cube');
    const whiteLine = document.getElementById('white-cut-line');

    if (wrapper && skillsSection && hackathonsSection && cube && whiteLine) {
      function clamp(v, min = 0, max = 1) {
        return Math.min(max, Math.max(min, v));
      }

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function easeOutBack(t, c = 1.2) {
        const t1 = t - 1;
        return 1 + (c + 1) * Math.pow(t1, 3) + c * Math.pow(t1, 2);
      }

      function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
      }

      // Query the dual layers created by buildStage in initSkills
      const layerLeft = skillsSection.querySelector('.skills-left');
      const layerRight = skillsSection.querySelector('.skills-right');

      let measuredNode0Pos = null;
      let lastProgress = 0;

      function updateSeam(progress) {
        lastProgress = progress;
        const W = window.innerWidth;
        const H = window.innerHeight;
        const isMobile = W < 700;

        // Keep wrapper overflow visible during the seam so halves are not clipped
        wrapper.style.overflow = 'visible';

        // 1. Skills progress (0 to 0.44 of wrapper)
        const pSkills = clamp(progress / 0.44, 0, 1);
        if (typeof skillsUpdate === 'function') {
          skillsUpdate({ progress: pSkills });
        }

        // ── 2. SKILLS DUAL-LAYER SPLIT (wrapper progress 0.52 to 0.64, easeInOutCubic) ──
        // .skills-left translates by -22vw, .skills-right translates by +22vw.
        // Both fade from opacity 1 to 0 and blur from 0 to 4px over the same range.
        // Layers hidden at display none when wrapper progress >= 0.66, shown below that.
        if (progress < 0.52) {
          skillsSection.style.visibility = 'visible';
          skillsSection.style.pointerEvents = 'auto';
          if (layerLeft) {
            layerLeft.style.display = 'block';
            layerLeft.style.transform = 'translate3d(0, 0, 0)';
            layerLeft.style.opacity = '1';
            layerLeft.style.filter = 'none';
          }
          if (layerRight) {
            layerRight.style.display = 'block';
            layerRight.style.transform = 'translate3d(0, 0, 0)';
            layerRight.style.opacity = '1';
            layerRight.style.filter = 'none';
          }
        } else if (progress < 0.64) {
          skillsSection.style.visibility = 'visible';
          skillsSection.style.pointerEvents = 'none';
          const tSplit = clamp((progress - 0.52) / (0.64 - 0.52), 0, 1);
          const eSplit = easeInOutCubic(tSplit);
          const tx = eSplit * 22; // 22vw
          const op = (1 - eSplit).toFixed(3);
          const blurPx = (4 * eSplit).toFixed(1);

          if (layerLeft) {
            layerLeft.style.display = 'block';
            layerLeft.style.transform = `translate3d(${-tx.toFixed(2)}vw, 0, 0)`;
            layerLeft.style.opacity = op;
            layerLeft.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : 'none';
          }
          if (layerRight) {
            layerRight.style.display = 'block';
            layerRight.style.transform = `translate3d(${tx.toFixed(2)}vw, 0, 0)`;
            layerRight.style.opacity = op;
            layerRight.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : 'none';
          }
        } else if (progress < 0.66) {
          skillsSection.style.visibility = 'visible';
          skillsSection.style.pointerEvents = 'none';
          if (layerLeft) {
            layerLeft.style.display = 'block';
            layerLeft.style.transform = 'translate3d(-22vw, 0, 0)';
            layerLeft.style.opacity = '0';
            layerLeft.style.filter = 'blur(4px)';
          }
          if (layerRight) {
            layerRight.style.display = 'block';
            layerRight.style.transform = 'translate3d(22vw, 0, 0)';
            layerRight.style.opacity = '0';
            layerRight.style.filter = 'blur(4px)';
          }
        } else {
          // Progress >= 0.66: hidden at display none, skills section hidden
          if (layerLeft) layerLeft.style.display = 'none';
          if (layerRight) layerRight.style.display = 'none';
          skillsSection.style.visibility = 'hidden';
          skillsSection.style.pointerEvents = 'none';
        }

        // ── 3. WHITE CUT LINE (Draw 0.50..0.54, Hold 0.54..0.62, Settle 0.62..0.70) ──
        if (progress < 0.50) {
          whiteLine.style.display = 'none';
          whiteLine.style.transform = 'translateX(-50%) scaleY(0)';
        } else if (progress < 0.54) {
          // DRAW (0.50 to 0.54): scaleY 0 to 1, transform-origin top, in step with cube drop
          const tCut = clamp((progress - 0.50) / (0.54 - 0.50), 0, 1);
          const eCut = Math.pow(tCut, 4); // power4.in
          whiteLine.style.display = 'block';
          whiteLine.style.transform = `translateX(-50%) scaleY(${eCut.toFixed(4)})`;
          whiteLine.style.width = '2px';
          whiteLine.style.boxShadow = '0 0 14px #FFFFFF';
          whiteLine.style.opacity = '1';
        } else if (progress < 0.62) {
          // HOLD (0.54 to 0.62): full white, scaleY 1
          whiteLine.style.display = 'block';
          whiteLine.style.transform = 'translateX(-50%) scaleY(1)';
          whiteLine.style.width = '2px';
          whiteLine.style.boxShadow = '0 0 14px #FFFFFF';
          whiteLine.style.opacity = '1';
        } else if (progress < 0.70) {
          // SETTLE (0.62 to 0.70, easeInOutCubic): width 2px to 1px, box-shadow to 0, opacity 1 to 0.6
          const tSettle = clamp((progress - 0.62) / (0.70 - 0.62), 0, 1);
          const eSettle = easeInOutCubic(tSettle);
          const curW = 2 - eSettle; // 2px to 1px
          const curGlow = (14 * (1 - eSettle)).toFixed(1);
          const curOp = (1 - 0.4 * eSettle).toFixed(3);
          const targetShiftX = isMobile ? (0.12 * W - 0.50 * W) * eSettle : 0;

          whiteLine.style.display = 'block';
          whiteLine.style.transform = `translateX(calc(-50% + ${targetShiftX.toFixed(1)}px)) scaleY(1)`;
          whiteLine.style.width = `${curW.toFixed(2)}px`;
          whiteLine.style.boxShadow = curGlow > 0.05 ? `0 0 ${curGlow}px #FFFFFF` : 'none';
          whiteLine.style.opacity = curOp;
        } else {
          // Settled timeline spine (0.70+)
          const shiftX = isMobile ? (0.12 * W - 0.50 * W) : 0;
          whiteLine.style.display = 'block';
          whiteLine.style.transform = `translateX(calc(-50% + ${shiftX.toFixed(1)}px)) scaleY(1)`;
          whiteLine.style.width = '1px';
          whiteLine.style.boxShadow = 'none';
          whiteLine.style.opacity = '0.6';
        }

        // ── 4. CUBE MOTION & LANDING ──
        if (progress < 0.44) {
          cube.style.display = 'none';
        } else if (progress < 0.50) {
          // Anticipation (0.44 to 0.50): fade in from top center, scale 0.4 to 1
          const tAnt = clamp((progress - 0.44) / (0.50 - 0.44), 0, 1);
          const scaleCube = 0.4 + 0.6 * tAnt;
          cube.style.display = 'block';
          cube.style.opacity = tAnt.toFixed(3);
          cube.style.left = '50%';
          cube.style.top = '0px';
          cube.style.transform = `translate(-50%, -50%) scale(${scaleCube.toFixed(3)})`;
        } else if (progress < 0.54) {
          // The Cut (0.50 to 0.54): cube accelerates down (power4.in) and stretches
          const tCut = clamp((progress - 0.50) / (0.54 - 0.50), 0, 1);
          const eCut = Math.pow(tCut, 4); // power4.in
          const cubeY = eCut * H;
          const scaleY = 1 + 1.2 * Math.sin(tCut * Math.PI);

          cube.style.display = 'block';
          cube.style.opacity = '1';
          cube.style.left = '50%';
          cube.style.top = `${cubeY.toFixed(1)}px`;
          cube.style.transform = `translate(-50%, -50%) scaleX(1) scaleY(${scaleY.toFixed(3)})`;
        } else if (progress < 0.66) {
          // Landing move (0.54 to 0.66): cube moves to top node position
          const sRaw = clamp((progress - 0.54) / (0.66 - 0.54), 0, 1);
          const s = easeInOutCubic(sRaw);
          const node0Pos = (hackathonsAPI && typeof hackathonsAPI.getNode0Pos === 'function')
            ? hackathonsAPI.getNode0Pos()
            : { x: isMobile ? 0.12 * W : W * 0.50, y: H * 0.50, inView: true };

          const startCubeX = W * 0.50;
          const startCubeY = H;
          const curCubeX = startCubeX + (node0Pos.x - startCubeX) * s;
          const curCubeY = startCubeY + (node0Pos.y - startCubeY) * s;

          cube.style.display = 'block';
          cube.style.left = `${curCubeX.toFixed(1)}px`;
          cube.style.top = `${curCubeY.toFixed(1)}px`;
          cube.style.transform = 'translate(-50%, -50%) scale(1)';
          cube.style.opacity = (1 - 0.2 * (1 - s)).toFixed(3);
        } else {
          // Progress >= 0.66: measure node on first frame at 0.66
          if (!measuredNode0Pos && hackathonsAPI && typeof hackathonsAPI.getNode0Pos === 'function') {
            measuredNode0Pos = hackathonsAPI.getNode0Pos();
          }
          if (measuredNode0Pos && !measuredNode0Pos.inView) {
            // Fade cube out at current position if node is not in view
            cube.style.opacity = '0';
            cube.style.display = 'none';
          } else {
            // Cube lands on top node at 0.66 and hides
            cube.style.display = 'none';
          }
        }

        // ── 5. HACKATHONS POP-UP (0.54 to 0.66) & TIMELINE PANNING (0.66 to 0.96) ──
        if (progress < 0.54) {
          hackathonsSection.style.opacity = '0';
          hackathonsSection.style.visibility = 'hidden';
          hackathonsSection.style.pointerEvents = 'none';
          hackathonsSection.style.clipPath = 'inset(100% 0 0 0)';
          hackathonsSection.style.webkitClipPath = 'inset(100% 0 0 0)';
          hackathonsSection.style.transform = 'translate3d(0, 60px, 0)';

          if (hackathonsAPI && typeof hackathonsAPI.update === 'function') {
            hackathonsAPI.update(0);
          }
        } else if (progress < 0.66) {
          // POP-UP (0.54 to 0.66):
          // clip-path goes from inset(100% 0 0 0) to inset(0 0 0 0)
          // translateY goes from 60px to 0 with easeOutBack(t, 1.2) (overshoot 1.2)
          const tPop = clamp((progress - 0.54) / (0.66 - 0.54), 0, 1);
          const ePop = easeOutBack(tPop, 1.2);
          const tyHack = (1 - ePop) * 60;
          const clipInset = ((1 - tPop) * 100).toFixed(2);

          hackathonsSection.style.opacity = '1';
          hackathonsSection.style.visibility = 'visible';
          hackathonsSection.style.pointerEvents = tPop > 0.5 ? 'auto' : 'none';
          hackathonsSection.style.clipPath = `inset(${clipInset}% 0 0 0)`;
          hackathonsSection.style.webkitClipPath = `inset(${clipInset}% 0 0 0)`;
          hackathonsSection.style.transform = `translate3d(0, ${tyHack.toFixed(2)}px, 0)`;

          if (hackathonsAPI && typeof hackathonsAPI.update === 'function') {
            hackathonsAPI.update(0);
          }
        } else {
          // Fully popped up (0.66+)
          hackathonsSection.style.clipPath = 'none';
          hackathonsSection.style.webkitClipPath = 'none';
          hackathonsSection.style.transform = 'none';

          // Exit fade out over 0.96 to 1.00 for clean rocket handover
          let opHack = 1.0;
          if (progress >= 0.96) {
            opHack = 1.0 - clamp((progress - 0.96) / (1.00 - 0.96), 0, 1);
          }
          hackathonsSection.style.opacity = opHack.toFixed(3);
          hackathonsSection.style.visibility = opHack > 0.001 ? 'visible' : 'hidden';
          hackathonsSection.style.pointerEvents = opHack > 0.5 ? 'auto' : 'none';

          // PANNING: wrapper progress 0.66 to 0.96 with easeOutQuart
          const tPan = clamp((progress - 0.66) / (0.96 - 0.66), 0, 1);
          const ePan = easeOutQuart(tPan);
          if (hackathonsAPI && typeof hackathonsAPI.update === 'function') {
            hackathonsAPI.update(ePan);
          }
        }
      }

      // Recompute on resize / refresh
      let resizeTimer = null;
      function onWindowResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          measuredNode0Pos = null;
          if (skillsAPI && typeof skillsAPI.recalc === 'function') {
            skillsAPI.recalc();
          }
          if (hackathonsAPI && typeof hackathonsAPI.recalc === 'function') {
            hackathonsAPI.recalc();
          }
          updateSeam(lastProgress);
        }, 150);
      }
      window.addEventListener('resize', onWindowResize);

      const totalVh = (CONFIG.scrollLengths?.skills || 300) + (CONFIG.scrollLengths?.hackathons || 320);

      ScrollTrigger.create({
        id: 'skills-hackathons-trigger',
        trigger: wrapper,
        start: 'top top',
        end: () => `+=${window.innerHeight * (totalVh / 100)}`,
        pin: true,
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          updateSeam(self.progress);
        },
        onRefresh: () => {
          measuredNode0Pos = null;
          if (skillsAPI && typeof skillsAPI.recalc === 'function') {
            skillsAPI.recalc();
          }
          if (hackathonsAPI && typeof hackathonsAPI.recalc === 'function') {
            hackathonsAPI.recalc();
          }
          updateSeam(0);
        },
      });

      // Initial draw
      updateSeam(0);
    }
  } else {
    // Classic / Reduced Motion: no cube, no cut line, no split. Stacked as now.
    initSkills();
    initHackathons({ standalone: true });
  }

  // WebGL capability check (used by rocket and moon scenes)
  const hasWebGL = (() => {
    try {
      const canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  })();

  // Rocket scene: use 3D if WebGL is available and not reduced motion; else fallback
  const use3DRocket = hasWebGL && !prefersReducedMotion;
  let rocketAPI = null;
  if (use3DRocket) {
    rocketAPI = initRocket3D({ reducedMotion: prefersReducedMotion });
  } else {
    initRocket();
  }

  // Transit Cube: connects Hackathons spine to Rocket window across document scroll
  let transitAPI = null;
  if (!prefersReducedMotion && use3DRocket) {
    transitAPI = initTransit({
      reducedMotion: prefersReducedMotion,
      getNode0ScreenYAtProgress: hackathonsAPI?.getNode0ScreenYAtProgress,
      getRocketWindowPosScreen: rocketAPI?.getWindowPosScreen,
      getRocketWindowCube: rocketAPI?.getWindowCube,
    });
  }

  // Space scene: skipped in classic and reduced-motion mode
  if (!prefersReducedMotion) {
    initSpace();
  }

  // Moon scene: use 3D if WebGL is available and not reduced motion; else fallback
  const use3DMoon = hasWebGL && !prefersReducedMotion;
  if (use3DMoon) {
    initMoon3D();
  } else {
    initMoon();
  }

  initTrain();
  initBase();

  initNav(lenis);

  // Double smoothing: ensure all ScrollTriggers with scrub > 0.5 are set to 0.4
  ScrollTrigger.getAll().forEach((st) => {
    if (st.vars && typeof st.vars.scrub === 'number' && st.vars.scrub > 0.5) {
      st.vars.scrub = 0.4;
    }
    if (typeof st.scrub === 'number' && st.scrub > 0.5) {
      st.scrub = 0.4;
    }
  });

  // After window load and after document.fonts.ready, call ScrollTrigger.refresh()
  const refreshOnReady = () => {
    ScrollTrigger.refresh();
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshOnReady);
  }

  if (document.readyState === 'complete') {
    refreshOnReady();
  } else {
    window.addEventListener('load', refreshOnReady, { once: true });
  }

  // On resize, debounce 150ms and then refresh
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
  });

  // ── Hide loader after a short settle ──
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    hideLoader();
  });
}

function hideLoader() {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.classList.add('hide');
    setTimeout(() => { loader.style.display = 'none'; }, 500);
  }
  document.querySelector('.site-nav')?.classList.add('is-visible');
}

// Boot on DOMContentLoaded (fonts already loading via <link>)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
