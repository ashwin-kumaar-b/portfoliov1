// ============================================================
// nav.js — Fixed Site Header & Navigation
// ============================================================

import { CONFIG, NAV } from './config.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let navLenis = null;

export function setNavLenis(instance) {
  navLenis = instance;
}

// ── Nav targets configuration and jump mappings ──
export const NAV_TARGETS = [
  {
    id: 'skills',
    label: 'Skills',
    ariaLabel: 'Skills',
    target: '#scene-skills',
    triggerId: 'skills-hackathons-trigger',
    selector: '#skills-hackathons',
    p: 0.00,
    staticId: 'static-skills',
  },
  {
    id: 'hackathons',
    label: 'Hackathons',
    ariaLabel: 'Hackathons',
    target: '#scene-hackathons',
    triggerId: 'skills-hackathons-trigger',
    selector: '#skills-hackathons',
    p: 0.66,
    staticId: 'static-hackathons',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    ariaLabel: 'Achievements',
    target: '#scene-space',
    triggerId: 'space-trigger',
    selector: '#scene-space',
    p: 0.04,
    staticId: 'static-achievements',
  },
  {
    id: 'projects',
    label: 'Projects',
    ariaLabel: 'Projects',
    target: '#scene-moon',
    triggerId: 'moon3d-trigger',
    selector: '#scene-moon',
    p: 0.20,
    staticId: 'static-projects',
  },
  {
    id: 'contact',
    label: 'Contact',
    ariaLabel: 'Contact',
    target: '#contact',
    selector: '#contact',
    isPinned: false,
    staticId: 'contact',
  },
];

let globalLinkElements = {};

function getNavHeight() {
  if (typeof window !== 'undefined' && window.innerWidth <= 700) {
    return 48;
  }
  return 56;
}

function findScrollTrigger(def) {
  if (!ScrollTrigger.getAll) return null;
  const triggers = ScrollTrigger.getAll();
  return triggers.find((st) => {
    if (def.triggerId && st.vars?.id === def.triggerId) return true;
    if (def.selector) {
      const el = document.querySelector(def.selector);
      if (el && (st.trigger === el || st.vars?.trigger === el)) return true;
    }
    return false;
  }) || null;
}

function hideNavLink(id) {
  const pair = globalLinkElements[id];
  if (pair) {
    if (pair.desktop) pair.desktop.style.display = 'none';
    if (pair.mobile) pair.mobile.style.display = 'none';
  }
}

/**
 * Scroll to target using the unified jump helper.
 * Pinned targets: st.start + p * (st.end - st.start)
 * Non-pinned targets: element top offset by nav height + 12px
 * @param {string|number|object} target
 */
export function scrollToTarget(target) {
  const staticContent = document.getElementById('static-content');
  const isStatic = (
    !ScrollTrigger.getAll ||
    ScrollTrigger.getAll().length === 0 ||
    (staticContent && !staticContent.hasAttribute('hidden'))
  );

  let targetKey = '';
  if (typeof target === 'string') {
    const raw = target.toLowerCase().replace('#', '').replace('scene-', '');
    if (raw === 'skill' || raw === 'skills') targetKey = 'skills';
    else if (raw === 'hackathon' || raw === 'hackathons') targetKey = 'hackathons';
    else if (raw === 'achievement' || raw === 'achievements' || raw === 'space') targetKey = 'achievements';
    else if (raw === 'project' || raw === 'projects' || raw === 'moon') targetKey = 'projects';
    else if (raw === 'contact') targetKey = 'contact';
    else if (raw === 'top') targetKey = 'top';
  }

  // ── Static / Classic Mode Navigation ──
  if (isStatic) {
    if (targetKey === 'top' || target === '#top' || target === 0) {
      window.scrollTo(0, 0);
      return;
    }

    const def = NAV_TARGETS.find((item) => item.id === targetKey);
    let targetEl = null;
    if (def && def.staticId) {
      targetEl = document.getElementById(def.staticId);
    } else if (typeof target === 'string') {
      targetEl = document.querySelector(target);
    }

    if (targetEl) {
      const navOffset = getNavHeight() + 12;
      const targetY = targetEl.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo(0, Math.max(0, targetY));
      return;
    }
  }

  // ── 3D / Cinematic Mode Navigation ──
  let y = 0;

  if (target === 0 || target === 'top' || target === '#top' || targetKey === 'top') {
    y = 0;
  } else if (typeof target === 'number') {
    y = target;
  } else {
    const def = NAV_TARGETS.find((item) => (
      item.id === targetKey ||
      item.target === target ||
      (typeof target === 'string' && (target === item.target || target === `#${item.id}` || target === item.id))
    ));

    if (def) {
      if (def.isPinned === false || def.id === 'contact') {
        const contactEl = document.getElementById('contact');
        if (contactEl) {
          const navOffset = getNavHeight() + 12;
          const elTop = contactEl.getBoundingClientRect().top + window.scrollY - navOffset;
          const maxScroll = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight
          ) - window.innerHeight;
          y = Math.min(Math.max(0, elTop), maxScroll);
        } else {
          y = 0;
        }
      } else {
        const st = findScrollTrigger(def);
        if (!st || typeof st.start !== 'number' || typeof st.end !== 'number') {
          console.warn(`[Nav] Missing ScrollTrigger for "${def.label}": triggerId "${def.triggerId}". Link hidden.`);
          hideNavLink(def.id);
          return;
        }
        y = st.start + def.p * (st.end - st.start);
      }
    } else if (target && typeof target === 'object' && (target.triggerId || target.scene)) {
      const st = findScrollTrigger({ triggerId: target.triggerId, selector: target.scene });
      if (st && typeof st.start === 'number' && typeof st.end === 'number') {
        const p = typeof target.p === 'number' ? target.p : 0;
        y = st.start + p * (st.end - st.start);
      } else {
        const el = target.scene ? document.querySelector(target.scene) : null;
        if (el) {
          y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - getNavHeight());
        }
      }
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) {
        y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (getNavHeight() + 12));
      }
    }
  }

  // Jump execution: lenis.scrollTo(y, { immediate: true }) when Lenis exists, otherwise window.scrollTo(0, y)
  const lenis = navLenis || (typeof window !== 'undefined' && (window.__lenis || window.lenis));
  if (lenis && typeof lenis.scrollTo === 'function') {
    lenis.scrollTo(y, { immediate: true });
  } else {
    window.scrollTo(0, y);
  }

  if (typeof ScrollTrigger.update === 'function') {
    ScrollTrigger.update();
  }
}

/**
 * Initializes the persistent navigation header.
 */
export function initNav(lenisInstance = null) {
  if (lenisInstance) {
    navLenis = lenisInstance;
  }
  // Prevent duplicate insertion
  if (document.querySelector('.site-nav')) {
    return;
  }

  const navConfig = NAV || CONFIG.nav || { name: 'Ashwin' };

  // 1. Build Header Container
  const header = document.createElement('header');
  header.className = 'site-nav';

  // 2. Build Inner Nav
  const nav = document.createElement('nav');
  nav.className = 'site-nav-inner';
  nav.setAttribute('aria-label', 'Main');

  // Left: Yellow square cube + name
  const leftDiv = document.createElement('div');
  leftDiv.className = 'site-nav-left';

  const logoLink = document.createElement('a');
  logoLink.href = '#top';
  logoLink.className = 'site-nav-logo';
  logoLink.setAttribute('aria-label', `${navConfig.name || 'Ashwin'} - Back to top`);

  const cubeSpan = document.createElement('span');
  cubeSpan.className = 'site-nav-cube';
  cubeSpan.setAttribute('aria-hidden', 'true');

  const nameSpan = document.createElement('span');
  nameSpan.className = 'site-nav-name';
  nameSpan.textContent = navConfig.name || 'Ashwin';

  logoLink.appendChild(cubeSpan);
  logoLink.appendChild(nameSpan);
  leftDiv.appendChild(logoLink);
  nav.appendChild(leftDiv);

  // Center Navigation Links: spread across the middle with synced bottom nav line
  const centerDiv = document.createElement('div');
  centerDiv.className = 'site-nav-center';

  const linksWrap = document.createElement('div');
  linksWrap.className = 'site-nav-links-wrap';

  const linksContainer = document.createElement('div');
  linksContainer.className = 'site-nav-links';

  // Synced Nav Line Track under the links
  const lineTrack = document.createElement('div');
  lineTrack.className = 'site-nav-line-track';

  const lineFill = document.createElement('div');
  lineFill.className = 'site-nav-line-fill';

  const lineIndicator = document.createElement('div');
  lineIndicator.className = 'site-nav-line-indicator';

  lineTrack.appendChild(lineFill);
  lineTrack.appendChild(lineIndicator);
  linksWrap.appendChild(linksContainer);
  linksWrap.appendChild(lineTrack);
  centerDiv.appendChild(linksWrap);

  // Right (Desktop): Classic view button
  const rightDiv = document.createElement('div');
  rightDiv.className = 'site-nav-right';

  // Mobile Menu Button (under 960px)
  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.className = 'site-nav-menu-btn';
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-controls', 'site-nav-mobile-overlay');
  menuBtn.setAttribute('aria-label', 'Toggle navigation menu');
  menuBtn.textContent = 'MENU';

  // Mobile Fullscreen Overlay (under 960px)
  const overlay = document.createElement('div');
  overlay.id = 'site-nav-mobile-overlay';
  overlay.className = 'site-nav-overlay';
  overlay.setAttribute('aria-hidden', 'true');

  // Overlay Header with Logo and Close Button
  const overlayHeader = document.createElement('div');
  overlayHeader.className = 'site-nav-overlay-header';

  const overlayLogo = document.createElement('div');
  overlayLogo.className = 'site-nav-overlay-logo';
  overlayLogo.innerHTML = `
    <span class="site-nav-cube" aria-hidden="true"></span>
    <span>${navConfig.name ? navConfig.name.toUpperCase() : 'ASHWIN'}</span>
  `;

  const overlayCloseBtn = document.createElement('button');
  overlayCloseBtn.type = 'button';
  overlayCloseBtn.className = 'site-nav-overlay-close-btn';
  overlayCloseBtn.setAttribute('aria-label', 'Close navigation menu');
  overlayCloseBtn.innerHTML = `
    <span class="site-nav-close-symbol" aria-hidden="true">✕</span>
    <span>CLOSE</span>
  `;

  overlayHeader.appendChild(overlayLogo);
  overlayHeader.appendChild(overlayCloseBtn);
  overlay.appendChild(overlayHeader);

  const overlayContent = document.createElement('div');
  overlayContent.className = 'site-nav-overlay-content';

  // ── Build Navigation Links: Skills, Hackathons, Achievements, Projects, Contact ──
  const linkElements = {};
  globalLinkElements = linkElements;

  NAV_TARGETS.forEach((item) => {
    // Desktop Link: real <a> with aria-label
    const link = document.createElement('a');
    link.href = item.target;
    link.className = 'site-nav-link';
    link.setAttribute('data-nav', item.id);
    link.setAttribute('aria-label', item.ariaLabel || item.label);
    link.textContent = item.label;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTarget(item.id);
    });
    linksContainer.appendChild(link);

    // Mobile Link: real <a> with aria-label
    const mobileLink = document.createElement('a');
    mobileLink.href = item.target;
    mobileLink.className = 'site-nav-overlay-link';
    mobileLink.setAttribute('data-nav', item.id);
    mobileLink.setAttribute('aria-label', item.ariaLabel || item.label);
    mobileLink.textContent = item.label;
    mobileLink.addEventListener('click', (e) => {
      e.preventDefault();
      closeOverlay();
      scrollToTarget(item.id);
    });
    overlayContent.appendChild(mobileLink);

    linkElements[item.id] = { desktop: link, mobile: mobileLink };
  });

  // Classic view button (placed directly after the nav links)
  const classicBtn = document.createElement('button');
  classicBtn.type = 'button';
  classicBtn.className = 'site-nav-btn site-nav-classic';
  classicBtn.textContent = 'Classic view';
  if (typeof window.setViewMode !== 'function') {
    classicBtn.style.display = 'none';
  }
  classicBtn.addEventListener('click', () => {
    const isClassic = document.getElementById('static-content')?.hasAttribute('hidden') === false;
    window.setViewMode?.(isClassic ? 'cinematic' : 'classic');
  });
  rightDiv.appendChild(classicBtn);

  const mobileClassicBtn = document.createElement('button');
  mobileClassicBtn.type = 'button';
  mobileClassicBtn.className = 'site-nav-btn site-nav-classic';
  mobileClassicBtn.textContent = 'Classic view';
  if (typeof window.setViewMode !== 'function') {
    mobileClassicBtn.style.display = 'none';
  }
  mobileClassicBtn.addEventListener('click', () => {
    closeOverlay();
    const isClassic = document.getElementById('static-content')?.hasAttribute('hidden') === false;
    window.setViewMode?.(isClassic ? 'cinematic' : 'classic');
  });
  overlayContent.appendChild(mobileClassicBtn);

  // Bottom exit button in mobile menu
  const bottomExitBtn = document.createElement('button');
  bottomExitBtn.type = 'button';
  bottomExitBtn.className = 'site-nav-overlay-bottom-exit';
  bottomExitBtn.setAttribute('aria-label', 'Close menu');
  bottomExitBtn.innerHTML = `✕ Close Menu`;
  bottomExitBtn.addEventListener('click', closeOverlay);
  overlayContent.appendChild(bottomExitBtn);

  nav.appendChild(centerDiv);
  nav.appendChild(rightDiv);
  nav.appendChild(menuBtn);
  header.appendChild(nav);
  overlay.appendChild(overlayContent);
  header.appendChild(overlay);

  // Prepend header to body as first child
  document.body.prepend(header);

  // ── Overlay Toggle Logic ──
  function openOverlay() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.textContent = 'CLOSE';
    document.body.style.overflow = 'hidden';
    const lenis = navLenis || (typeof window !== 'undefined' && (window.__lenis || window.lenis));
    if (lenis && typeof lenis.stop === 'function') {
      lenis.stop();
    }
    overlayCloseBtn.focus();
  }

  function closeOverlay() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'MENU';
    document.body.style.overflow = '';
    const lenis = navLenis || (typeof window !== 'undefined' && (window.__lenis || window.lenis));
    if (lenis && typeof lenis.start === 'function') {
      lenis.start();
    }
  }

  menuBtn.addEventListener('click', () => {
    const isOpen = overlay.classList.contains('is-open');
    if (isOpen) {
      closeOverlay();
    } else {
      openOverlay();
    }
  });

  overlayCloseBtn.addEventListener('click', closeOverlay);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeOverlay();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeOverlay();
    }
  });

  // Dynamic label sync for classic/3D mode in nav
  function syncNavModeLabels(mode) {
    const isClassic = mode === 'classic' || (document.getElementById('static-content')?.hasAttribute('hidden') === false);
    if (isClassic) {
      classicBtn.textContent = '3D View 🚀';
      classicBtn.setAttribute('title', 'Switch to 3D Cinematic View');
      mobileClassicBtn.textContent = '3D View 🚀';
      mobileClassicBtn.setAttribute('title', 'Switch to 3D Cinematic View');
    } else {
      classicBtn.textContent = 'Classic view';
      classicBtn.setAttribute('title', 'Switch to Static Classic View');
      mobileClassicBtn.textContent = 'Classic view';
      mobileClassicBtn.setAttribute('title', 'Switch to Static Classic View');
    }
  }
  window.__syncNavModeLabels = syncNavModeLabels;
  syncNavModeLabels();

  logoLink.addEventListener('click', (e) => {
    e.preventDefault();
    closeOverlay();
    scrollToTarget(0);
  });

  // ── Active Link State Management ──
  function setElementActive(el, active) {
    if (!el) return;
    if (active) {
      el.setAttribute('aria-current', 'true');
      el.classList.add('is-active');
    } else {
      el.removeAttribute('aria-current');
      el.classList.remove('is-active');
    }
  }

  function updateNavLine(activeKey) {
    if (!linksWrap) return;
    const pair = linkElements[activeKey];
    if (pair && pair.desktop && pair.desktop.style.display !== 'none') {
      const trackRect = linksWrap.getBoundingClientRect();
      const linkRect = pair.desktop.getBoundingClientRect();
      const leftOffset = Math.max(0, linkRect.left - trackRect.left);
      const width = linkRect.width;

      lineIndicator.style.left = `${Math.round(leftOffset)}px`;
      lineIndicator.style.width = `${Math.round(width)}px`;
      lineIndicator.classList.add('is-visible');

      const fillWidth = Math.min(trackRect.width, leftOffset + width);
      lineFill.style.width = `${Math.round(fillWidth)}px`;
    } else {
      lineIndicator.classList.remove('is-visible');
      if (window.scrollY < 120) {
        lineFill.style.width = '0px';
      }
    }
  }

  function setNavSectionActive(activeKey) {
    NAV_TARGETS.forEach((item) => {
      const isActive = item.id === activeKey;
      const pair = linkElements[item.id];
      if (pair) {
        setElementActive(pair.desktop, isActive);
        setElementActive(pair.mobile, isActive);
      }
    });
    updateNavLine(activeKey);
  }

  // Check triggers availability and hide link if trigger is missing
  function verifyTriggers() {
    const isStatic = (
      !ScrollTrigger.getAll ||
      ScrollTrigger.getAll().length === 0 ||
      (document.getElementById('static-content')?.hasAttribute('hidden') === false)
    );
    if (isStatic) return;

    NAV_TARGETS.forEach((def) => {
      if (def.triggerId) {
        const st = findScrollTrigger(def);
        if (!st) {
          console.warn(`[Nav] Missing ScrollTrigger for "${def.label}": triggerId "${def.triggerId}". Link hidden.`);
          hideNavLink(def.id);
        } else if (linkElements[def.id]) {
          if (linkElements[def.id].desktop) linkElements[def.id].desktop.style.display = '';
          if (linkElements[def.id].mobile) linkElements[def.id].mobile.style.display = '';
        }
      }
    });
  }

  function updateActiveLinks() {
    const staticContent = document.getElementById('static-content');
    const isStatic = (
      !ScrollTrigger.getAll ||
      ScrollTrigger.getAll().length === 0 ||
      (staticContent && !staticContent.hasAttribute('hidden'))
    );

    let activeKey = null;

    if (isStatic) {
      const staticSecs = [
        { id: 'skills', el: document.getElementById('static-skills') },
        { id: 'hackathons', el: document.getElementById('static-hackathons') },
        { id: 'projects', el: document.getElementById('static-projects') },
        { id: 'achievements', el: document.getElementById('static-achievements') },
        { id: 'contact', el: document.getElementById('contact') },
      ];
      for (const item of staticSecs) {
        if (item.el) {
          const r = item.el.getBoundingClientRect();
          if (r.top <= window.innerHeight * 0.45 && r.bottom >= 60) {
            activeKey = item.id;
            break;
          }
        }
      }
    } else {
      const scrollY = window.scrollY;
      const contactEl = document.getElementById('contact');
      const docH = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const maxScroll = docH - window.innerHeight;
      const isAtBottom = maxScroll > 0 && scrollY >= maxScroll - 60;

      const skillsHackST = findScrollTrigger({ triggerId: 'skills-hackathons-trigger' });
      const spaceST = findScrollTrigger({ triggerId: 'space-trigger' });
      const moonST = findScrollTrigger({ triggerId: 'moon3d-trigger' });
      const rocketST = findScrollTrigger({ triggerId: 'rocket3d-trigger' });

      const isContactInView = contactEl && (contactEl.getBoundingClientRect().top <= window.innerHeight * 0.65);

      if (isAtBottom || (isContactInView && (!moonST || scrollY >= moonST.end - 50))) {
        activeKey = 'contact';
      } else if (moonST && scrollY >= moonST.start - 10 && scrollY < moonST.end) {
        activeKey = 'projects';
      } else if (spaceST && scrollY >= spaceST.start - 10 && scrollY < (moonST ? moonST.start : spaceST.end)) {
        activeKey = 'achievements';
      } else if (skillsHackST && scrollY >= skillsHackST.start && scrollY < skillsHackST.end) {
        // Seam boundary: Skills cards & cut until 0.54; Hackathons fully composed from 0.54
        const seamSplit = skillsHackST.start + 0.54 * (skillsHackST.end - skillsHackST.start);
        if (scrollY < seamSplit) {
          activeKey = 'skills';
        } else {
          activeKey = 'hackathons';
        }
      } else if (skillsHackST && rocketST && scrollY >= skillsHackST.end && scrollY < (spaceST ? spaceST.start : rocketST.end)) {
        // Rocket launch bridge: maintain Hackathons active until space
        activeKey = 'hackathons';
      }
    }

    setNavSectionActive(activeKey);
  }

  // ── Scroll & Resize Listener ──
  let progressRaf = null;

  function onScrollOrResize() {
    if (!progressRaf) {
      progressRaf = requestAnimationFrame(() => {
        progressRaf = null;
        updateActiveLinks();
      });
    }
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', () => {
    verifyTriggers();
    onScrollOrResize();
  }, { passive: true });

  if (lenisInstance && typeof lenisInstance.on === 'function') {
    lenisInstance.on('scroll', onScrollOrResize);
  }

  ScrollTrigger.addEventListener('refresh', () => {
    verifyTriggers();
    onScrollOrResize();
  });
  ScrollTrigger.addEventListener('scrollEnd', onScrollOrResize);

  verifyTriggers();
  updateActiveLinks();

  // ── Fade In After Loader Dismiss ──
  const loader = document.getElementById('loader');
  if (!loader || loader.classList.contains('hide') || loader.style.display === 'none') {
    header.classList.add('is-visible');
  } else {
    const obs = new MutationObserver(() => {
      if (loader.classList.contains('hide') || loader.style.display === 'none') {
        header.classList.add('is-visible');
        verifyTriggers();
        obs.disconnect();
      }
    });
    obs.observe(loader, { attributes: true, attributeFilter: ['class', 'style'] });
    setTimeout(() => {
      header.classList.add('is-visible');
      verifyTriggers();
      obs.disconnect();
    }, 1200);
  }

  if (typeof window.setViewMode !== 'function') {
    const checkViewMode = setInterval(() => {
      if (typeof window.setViewMode === 'function') {
        classicBtn.style.display = '';
        mobileClassicBtn.style.display = '';
        clearInterval(checkViewMode);
      }
    }, 500);
  }
}
