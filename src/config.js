// ============================================================
// config.js — Central configuration for the entire portfolio
// Adjust scroll lengths, colors, links, and pacing here.
// ============================================================

// Central runner style switch: "humanoid" | "cube" (default "humanoid")
export const RUNNER_STYLE = 'cube';

// City scene mode: "3d" | "2d" (default "3d") — ARCHIVED
// export const CITY_MODE = '3d';

// Bloom post-processing: default true on desktop (>=768px), false on narrow screens
export const BLOOM = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;

// ── Contact configuration ──
export const CONTACT = {
  email: 'ashwinkumaar.bk@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ashwin-kumaar-b-16271932b/',
  github: 'https://github.com/ashwin-kumaar-b',
  resume: '',
  location: 'Chennai, India',
  headline: "Let's build something.",
};

// ── Nav configuration ──
export const NAV = {
  name: 'Ashwin',
  targets: {
    skills: { triggerId: 'skills-hackathons-trigger', selector: '#skills-hackathons', p: 0.00, label: 'Skills' },
    hackathons: { triggerId: 'skills-hackathons-trigger', selector: '#skills-hackathons', p: 0.66, label: 'Hackathons' },
    achievements: { triggerId: 'space-trigger', selector: '#scene-space', p: 0.04, label: 'Achievements' },
    projects: { triggerId: 'moon3d-trigger', selector: '#scene-moon', p: 0.20, label: 'Projects' },
    contact: { selector: '#contact', isPinned: false, label: 'Contact' },
  },
  projectsScene: '#scene-moon',
  projectsP: 0.2,
};

// ── Hold support for scenes (in vh) ──
export const holdVh = { skills: 0, hackathons: 0 };

// ── Pre-launch & launch configuration (in vh) ──
export const preLaunchVh = 60;
export const rocketLaunchVh = 300;
export const rocketTotalLen = preLaunchVh + rocketLaunchVh; // 360

export const CONFIG = {
  // cityMode: CITY_MODE, // ARCHIVED — city scene removed
  bloom: BLOOM,
  contact: CONTACT,
  nav: NAV,
  holdVh: holdVh,
  preLaunchVh,
  rocketLaunchVh,
  // ── Scroll lengths per scene (in vh) ──
  // These control how much vertical scroll distance each pinned scene occupies.
  scrollLengths: {
    intro: 80,      // Fade-out duration
    flip: 150,      // Tile-flip transition
    run: 220,       // Silhouette run (fast & dynamic pace)
    skills: 300,    // Skills & tech stack (DOM 2D scene)
    hackathons: 320, // Hackathons mission briefing
    // city: 350,      // ARCHIVED — Top-down city chase (restore with city scene)
    irisLen: 110,   // Window iris / pane transition (in vh) — retained for reuse
    rocket: rocketTotalLen, // Rocket launch pad & flight (pre-launch 60vh + launch 300vh = 360vh)
    space: 260,     // Deep space achievements
    moon: 280,      // Lunar surface (increased by 40% from 200)
    train: 500,     // Rover project train (horizontal scroll)
    base: 150,      // Lunar base reveal
  },

  // ── Color palette ──
  colors: {
    yellow: '#FFD400',
    black: '#0A0A0A',
    magenta: '#FF2A6D',
    cyan: '#05D9E8',
    white: '#FAFAFA',
    moonLight: '#D0D0D0',
    moonMid: '#888888',
    moonDark: '#3A3A3A',
  },

  // ── Links (replace '#' with real URLs) ──
  links: {
    github: 'https://github.com/ashwin-kumaar-b',
    linkedin: 'https://www.linkedin.com/in/ashwin-kumaar-b-16271932b/',
    email: 'mailto:ashwinkumaar.bk@gmail.com',
    resume: '#',
  },

  // ── Runner config ──
  // RUNNER_STYLE: "humanoid" | "cube" (switching this one value changes the runner style)
  runner: {
    style: RUNNER_STYLE,  // 'humanoid' | 'cube'
    direction: 'right',   // 'right' or 'left'
    cloneColorMode: 'gradient', // 'gradient' | 'black'
  },

  // ── Fonts ──
  fonts: {
    display: "'Orbitron', sans-serif",
    mono: "'Space Mono', monospace",
  },

  // ── Flip grid ──
  flip: {
    colsDesktop: 10,
    rowsDesktop: 6,
    colsMobile: 6,
    rowsMobile: 10,
    breakpoint: 768,  // px — below this use mobile grid
  },
};
