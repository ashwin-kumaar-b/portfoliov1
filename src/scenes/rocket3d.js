// ============================================================
// rocket3d.js — Scene 5: 3D Rocket Launch Pad (Three.js WebGL)
//               Static rocket on launch pad (standing upright)
//               - All primitives, no external models (height ~14 units)
//               - Body (Cylinder, #d8d8e0), Nose (Cone, #FF2A6D)
//               - 4 fins (#FF2A6D), black stripe ring (#0A0A0A)
//               - Round front window (#FFD400) with pilot cube inside
//               - Pad platform (#0c0c12) with emissive cyan (#05D9E8) edges
//               - Rooftop dark plane, HemisphereLight, DirectionalLight, PointLight
//               - Transparent canvas with CSS gradient background
//               - PerspectiveCamera FOV 50, 25 units out, 6 units above pad
//               - Strict lifecycle (resize, onToggle offscreen pause, disposal)
// ============================================================
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG, preLaunchVh, rocketLaunchVh, rocketTotalLen } from '../config.js';
import { createStars } from '../stars.js';
import { ROCKET_VIEW, ROCKET_SKY } from '../seams.js';
import { createBeat } from '../beats.js';

gsap.registerPlugin(ScrollTrigger);

// ── Tuning Constants (Exposed at top) ──
export const CAMERA_DISTANCE = ROCKET_VIEW.distance;            // Distance from rocket along Z axis
export const CAMERA_HEIGHT_ABOVE_PAD = ROCKET_VIEW.height;     // Height above the pad surface (units)
export const CAMERA_FOV = ROCKET_VIEW.fov;                 // PerspectiveCamera FOV
export const ROCKET_MIDPOINT_Y = ROCKET_VIEW.lookAtY;        // Midpoint of the rocket to look at

// Launch Sequence Tuning Constants
export const ROCKET_RISE_HEIGHT = 140;        // Max rocket vertical rise at p = 1.0 (units)
export const ROCKET_MAX_FLAME_LEN = 6.0;      // Max flame length at p = 0.5 (units)
export const ROCKET_FLASH_PEAK_OPACITY = 0.9; // Peak white flash opacity at p = 0.22
export const ROCKET_MAX_SHAKE_AMP = 0.03;     // Peak launch shake offset in X/Z (units)

/**
 * Builds and returns the standalone rocket model hierarchy.
 * Rocket base sits at local y = 0 (height ~13.5 units: body 9 + nose 4.5).
 * Flame cones are included as children under flameGroup at local y = 0.
 *
 * @returns {THREE.Group} The assembled rocket group with flame cones as children.
 */
export function createRocket() {
  const rocketGroup = new THREE.Group();

  // Ink outline material for cel-shaded borders (side: THREE.BackSide)
  const outlineMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    side: THREE.BackSide,
  });

  // 1. Body: CylinderGeometry radius 0.9, height 9, MeshToonMaterial #f2f2f8
  // Base at y = 0 -> center at y = 4.5 (spans y = 0 to 9)
  const bodyGeo = new THREE.CylinderGeometry(0.9, 0.9, 9, 36);
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xf2f2f8 });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.set(0, 4.5, 0);
  rocketGroup.add(bodyMesh);

  // Body ink outline mesh (geometry scaled 1.05)
  const bodyOutlineGeo = bodyGeo.clone();
  bodyOutlineGeo.scale(1.05, 1.05, 1.05);
  const bodyOutlineMesh = new THREE.Mesh(bodyOutlineGeo, outlineMat);
  bodyOutlineMesh.position.copy(bodyMesh.position);
  rocketGroup.add(bodyOutlineMesh);

  // 2. Nose: ConeGeometry radius 0.9, height 4.5, MeshToonMaterial #FF2A6D with emissive 0.35
  // Base at y = 9 -> center at y = 9 + 2.25 = 11.25 (spans y = 9 to 13.5)
  const noseGeo = new THREE.ConeGeometry(0.9, 4.5, 36);
  const noseMat = new THREE.MeshToonMaterial({
    color: 0xFF2A6D,
    emissive: 0xFF2A6D,
    emissiveIntensity: 0.35,
  });
  const noseMesh = new THREE.Mesh(noseGeo, noseMat);
  noseMesh.position.set(0, 11.25, 0);
  rocketGroup.add(noseMesh);

  // Nose ink outline mesh (geometry scaled 1.05)
  const noseOutlineGeo = noseGeo.clone();
  noseOutlineGeo.scale(1.05, 1.05, 1.05);
  const noseOutlineMesh = new THREE.Mesh(noseOutlineGeo, outlineMat);
  noseOutlineMesh.position.copy(noseMesh.position);
  rocketGroup.add(noseOutlineMesh);

  // 3. 3 Tapered Fins at 120-degree spacing: THREE.Shape (0,0), (0,3), (1.8,0), extruded depth 0.15
  // Attached at base of body (y = 0), slanting outward. Base angles [90°, 210°, 330°]
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0, 3);
  finShape.lineTo(1.8, 0);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.15,
    bevelEnabled: false,
  });
  finGeo.translate(0, 0, -0.075);

  const finMat = new THREE.MeshToonMaterial({
    color: 0xFF2A6D,
    emissive: 0xFF2A6D,
    emissiveIntensity: 0.35,
  });

  const finOutlineGeo = finGeo.clone();
  finOutlineGeo.scale(1.05, 1.05, 1.05);

  const finBaseAngles = [
    Math.PI / 2,
    Math.PI / 2 + (2 * Math.PI) / 3,
    Math.PI / 2 + (4 * Math.PI) / 3,
  ];

  finBaseAngles.forEach((angle) => {
    const finPivot = new THREE.Group();
    finPivot.rotation.y = angle;

    const finMesh = new THREE.Mesh(finGeo, finMat);
    finMesh.position.set(0.88, 0, 0);
    finPivot.add(finMesh);

    const finOutline = new THREE.Mesh(finOutlineGeo, outlineMat);
    finOutline.position.copy(finMesh.position);
    finPivot.add(finOutline);

    rocketGroup.add(finPivot);
  });

  // Rotate the whole rocket 30 degrees around Y so no fin is edge-on to the camera
  rocketGroup.rotation.y = THREE.MathUtils.degToRad(30);

  // 4. Black stripe ring: height 0.5, radius 0.93, color #0A0A0A around middle
  const ringGeo = new THREE.CylinderGeometry(0.93, 0.93, 0.5, 36);
  const ringMat = new THREE.MeshToonMaterial({ color: 0x0A0A0A });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.set(0, 4.5, 0);
  rocketGroup.add(ringMesh);

  // 5. Window: circular window with black ring, dark glass inside, and small yellow cube
  const windowGroup = new THREE.Group();
  windowGroup.position.set(0, 6.2, 0.9);

  const ringTorusGeo = new THREE.TorusGeometry(0.5, 0.08, 16, 36);
  const ringTorusMat = new THREE.MeshBasicMaterial({ color: 0x0A0A0A });
  const ringTorusMesh = new THREE.Mesh(ringTorusGeo, ringTorusMat);
  ringTorusMesh.position.set(0, 0, 0.02);
  windowGroup.add(ringTorusMesh);

  const glassGeo = new THREE.CircleGeometry(0.48, 32);
  const glassMat = new THREE.MeshBasicMaterial({ color: 0x0a1a2a });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.set(0, 0, 0.01);
  windowGroup.add(glassMesh);

  const cubeGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
  const cubeMat = new THREE.MeshStandardMaterial({
    color: 0xFFD400,
    emissive: 0xFFD400,
    emissiveIntensity: 0.0,
    roughness: 0.3,
  });
  const cubeMesh = new THREE.Mesh(cubeGeo, cubeMat);
  cubeMesh.position.set(0, 0, 0.18);
  windowGroup.add(cubeMesh);

  rocketGroup.add(windowGroup);

  // 6. Flame: two downward-pointing cones as children of rocketGroup, at base (y = 0)
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0, 0);

  // Inner flame: yellow #FFD400, MeshBasicMaterial
  const innerFlameGeo = new THREE.ConeGeometry(0.65, 1.0, 24);
  innerFlameGeo.rotateX(Math.PI);
  innerFlameGeo.translate(0, -0.5, 0); // Base at y = 0, tip pointing down to y = -1
  const innerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xFFD400,
    side: THREE.DoubleSide,
  });
  const innerFlameMesh = new THREE.Mesh(innerFlameGeo, innerFlameMat);
  flameGroup.add(innerFlameMesh);

  // Outer flame: larger, magenta #FF2A6D, additive blending, 60% opacity
  const outerFlameGeo = new THREE.ConeGeometry(0.95, 1.0, 24);
  outerFlameGeo.rotateX(Math.PI);
  outerFlameGeo.translate(0, -0.5, 0);
  const outerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xFF2A6D,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outerFlameMesh = new THREE.Mesh(outerFlameGeo, outerFlameMat);
  flameGroup.add(outerFlameMesh);

  // RCS Orbital Thruster Glow (Active after MECO in zero-G orbit)
  const rcsGlowGeo = new THREE.SphereGeometry(0.35, 16, 16);
  const rcsGlowMat = new THREE.MeshBasicMaterial({
    color: 0x05D9E8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
  });
  const rcsGlowMesh = new THREE.Mesh(rcsGlowGeo, rcsGlowMat);
  rcsGlowMesh.position.set(0, -0.15, 0);
  rcsGlowMesh.visible = false;
  flameGroup.add(rcsGlowMesh);

  flameGroup.visible = false;
  rocketGroup.add(flameGroup);

  // Expose child handles for scene control & disposal
  rocketGroup.flameGroup = flameGroup;
  rocketGroup.innerFlameMesh = innerFlameMesh;
  rocketGroup.outerFlameMesh = outerFlameMesh;
  rocketGroup.rcsGlowMesh = rcsGlowMesh;
  rocketGroup.rcsGlowMat = rcsGlowMat;

  rocketGroup.userData = {
    windowCube: cubeMesh,
    flameGroup,
    innerFlameMesh,
    outerFlameMesh,
    rcsGlowMesh,
    rcsGlowMat,
    geometries: [
      bodyGeo, bodyOutlineGeo, noseGeo, noseOutlineGeo,
      finGeo, finOutlineGeo, ringGeo, ringTorusGeo,
      glassGeo, cubeGeo, innerFlameGeo, outerFlameGeo, rcsGlowGeo,
    ],
    materials: [
      bodyMat, noseMat, finMat, outlineMat,
      ringMat, ringTorusMat, glassMat, cubeMat,
      innerFlameMat, outerFlameMat, rcsGlowMat,
    ],
  };

  return rocketGroup;
}

/**
 * Builds and returns the launch pad platform with emissive edge strips.
 * Its top surface is at local y = 0.
 *
 * @returns {THREE.Group} The assembled pad group with top surface at y = 0.
 */
export function createPad() {
  const padGroup = new THREE.Group();

  // Launch Pad: visibly thick platform (BoxGeometry 10 x 0.8 x 10, top color #14141c)
  // Top surface at y = 0 -> center at y = -0.4 (spans y = -0.8 to 0)
  const padGeo = new THREE.BoxGeometry(10, 0.8, 10);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x14141c,
    roughness: 0.85,
    metalness: 0.1,
  });
  const padMesh = new THREE.Mesh(padGeo, padMat);
  padMesh.position.set(0, -0.4, 0);
  padGroup.add(padMesh);

  // Emissive cyan (#05D9E8) edge strips at 2x thickness (height 0.08, width 0.28) and emissive intensity 2
  // Relative to top surface at y = 0, edge strips sit at y = +0.02
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x05D9E8,
    emissive: 0x05D9E8,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const edgeGeoNS = new THREE.BoxGeometry(10, 0.08, 0.28);
  const edgeGeoEW = new THREE.BoxGeometry(0.28, 0.08, 10);

  const edgeNorth = new THREE.Mesh(edgeGeoNS, edgeMat);
  edgeNorth.position.set(0, 0.02, -4.86);
  padGroup.add(edgeNorth);

  const edgeSouth = new THREE.Mesh(edgeGeoNS, edgeMat);
  edgeSouth.position.set(0, 0.02, 4.86);
  padGroup.add(edgeSouth);

  const edgeEast = new THREE.Mesh(edgeGeoEW, edgeMat);
  edgeEast.position.set(4.86, 0.02, 0);
  padGroup.add(edgeEast);

  const edgeWest = new THREE.Mesh(edgeGeoEW, edgeMat);
  edgeWest.position.set(-4.86, 0.02, 0);
  padGroup.add(edgeWest);

  padGroup.userData = {
    padMesh,
    edgeNorth,
    edgeSouth,
    edgeEast,
    edgeWest,
    padMat,
    edgeMat,
    geometries: [padGeo, edgeGeoNS, edgeGeoEW],
    materials: [padMat, edgeMat],
  };

  return padGroup;
}

// Module-level cache for rocket window screen position (used by transit cube)
let currentRocketWindowPosScreen = {
  x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500,
  y: typeof window !== 'undefined' ? window.innerHeight * 0.4 : 400,
};

export function getRocketWindowPosScreen() {
  return { ...currentRocketWindowPosScreen };
}

export function initRocket3D(options = {}) {
  const section = document.getElementById('scene-rocket');
  if (!section) return;

  // Kill existing trigger if re-initialized
  ScrollTrigger.getById('rocket3d-trigger')?.kill();

  // Reset section and set black start (#000000 at c = 0)
  section.innerHTML = '';
  section.style.setProperty('--horizon', ROCKET_SKY.defaultHorizon || '58%');
  section.style.background = '#000000';
  section.style.position = 'relative';
  section.style.overflow = 'hidden';

  // ── Sky Gradient Layer (Behind canvas at z-index 0, fades in over pLaunch 0 to 0.1) ──
  const skyGradientLayer = document.createElement('div');
  skyGradientLayer.className = 'rocket-sky-gradient-layer';
  skyGradientLayer.style.position = 'absolute';
  skyGradientLayer.style.inset = '0';
  skyGradientLayer.style.width = '100%';
  skyGradientLayer.style.height = '100%';
  skyGradientLayer.style.background = ROCKET_SKY.gradient;
  skyGradientLayer.style.opacity = '0';
  skyGradientLayer.style.pointerEvents = 'none';
  skyGradientLayer.style.zIndex = '0';
  section.appendChild(skyGradientLayer);

  // Fixed full-screen sky-to-black div: layered above CSS gradient background, below canvas
  const skyBlackOverlay = document.createElement('div');
  skyBlackOverlay.style.position = 'absolute';
  skyBlackOverlay.style.inset = '0';
  skyBlackOverlay.style.width = '100%';
  skyBlackOverlay.style.height = '100%';
  skyBlackOverlay.style.backgroundColor = '#000000';
  skyBlackOverlay.style.opacity = '0';
  skyBlackOverlay.style.pointerEvents = 'none';
  skyBlackOverlay.style.zIndex = '1';
  skyBlackOverlay.style.display = 'none';
  section.appendChild(skyBlackOverlay);

  // Full-screen black fade overlay: hides pad & rocket during black start, fades in over c 0.20 to 0.26
  const blackStartOverlay = document.createElement('div');
  blackStartOverlay.className = 'rocket-black-fade-overlay';
  blackStartOverlay.style.position = 'absolute';
  blackStartOverlay.style.inset = '0';
  blackStartOverlay.style.width = '100%';
  blackStartOverlay.style.height = '100%';
  blackStartOverlay.style.backgroundColor = '#000000';
  blackStartOverlay.style.pointerEvents = 'none';
  blackStartOverlay.style.zIndex = '1';
  blackStartOverlay.style.opacity = '1';
  blackStartOverlay.style.display = 'block';
  section.appendChild(blackStartOverlay);

  // Full-screen white flash overlay (fades in and out during ignition)
  const flashOverlay = document.createElement('div');
  flashOverlay.style.position = 'absolute';
  flashOverlay.style.inset = '0';
  flashOverlay.style.width = '100%';
  flashOverlay.style.height = '100%';
  flashOverlay.style.backgroundColor = '#ffffff';
  flashOverlay.style.opacity = '0';
  flashOverlay.style.pointerEvents = 'none';
  flashOverlay.style.zIndex = '30';
  flashOverlay.style.display = 'none';
  section.appendChild(flashOverlay);

  // ── Arrival Ring Flash (at 8vh impact) ──
  const arrivalRingEl = document.createElement('div');
  arrivalRingEl.className = 'rocket-arrival-ring';
  arrivalRingEl.style.position = 'absolute';
  arrivalRingEl.style.width = '24px';
  arrivalRingEl.style.height = '24px';
  arrivalRingEl.style.border = '2.5px solid #ffffff';
  arrivalRingEl.style.borderRadius = '50%';
  arrivalRingEl.style.boxShadow = '0 0 16px rgba(255, 255, 255, 0.9)';
  arrivalRingEl.style.transform = 'translate(-50%, -50%) scale(1)';
  arrivalRingEl.style.pointerEvents = 'none';
  arrivalRingEl.style.zIndex = '25';
  arrivalRingEl.style.opacity = '0';
  arrivalRingEl.style.display = 'none';
  section.appendChild(arrivalRingEl);

  let devLogged30vh = false;


  const width = window.innerWidth;
  const height = window.innerHeight;

  // ── 1. Three.js Scene Setup (Transparent canvas & Fog) ──
  const scene = new THREE.Scene();
  scene.background = null; // Transparent: container background shows through
  scene.fog = new THREE.FogExp2(ROCKET_SKY.fogColor, ROCKET_SKY.fogDensity);

  // ── 2. Camera Setup (FOV 50, ~25 units out, 6 units above pad) ──
  const padTopY = 0.6;
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 800);
  camera.position.set(0, padTopY + CAMERA_HEIGHT_ABOVE_PAD, CAMERA_DISTANCE);
  camera.lookAt(0, ROCKET_MIDPOINT_Y, 0);

  // ── 3. WebGL Renderer Setup (alpha: true) ──
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.style.position = 'absolute';
  renderer.domElement.style.inset = '0';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.zIndex = '2';
  section.appendChild(renderer.domElement);

  // ── 4. Lighting Setup ──
  // HemisphereLight (sky 0x2a3355, ground 0x08080c, intensity 0.8)
  const hemiLight = new THREE.HemisphereLight(0x2a3355, 0x08080c, 0.8);
  scene.add(hemiLight);

  // DirectionalLight from upper-left (0x7f8cff, intensity 1.2)
  const dirLight = new THREE.DirectionalLight(0x7f8cff, 1.2);
  dirLight.position.set(-16, 26, 16);
  scene.add(dirLight);

  // Magenta PointLight (#FF2A6D, low intensity) near the pad
  const padPointLight = new THREE.PointLight(0xFF2A6D, 0.85, 16, 2.0);
  padPointLight.position.set(-4.5, 1.8, 4.5);
  scene.add(padPointLight);

  // ── 5. Ground Surface, GridHelper & Launch Pad ──
  // Ground plane (size 6000x6000, color #0a0a12) at Y = 0
  const roofGeo = new THREE.PlaneGeometry(6000, 6000);
  roofGeo.rotateX(-Math.PI / 2);
  const roofMat = new THREE.MeshStandardMaterial({
    color: ROCKET_SKY.groundColor,
    roughness: 0.95,
  });
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  scene.add(roofMesh);

  // GridHelper (size 1200, divisions 240, 5-unit cells, center line #FF2A6D, grid #05D9E8)
  const gridHelper = new THREE.GridHelper(1200, 240, 0xFF2A6D, 0x05D9E8);
  gridHelper.material.opacity = 0.12;
  gridHelper.material.transparent = true;
  gridHelper.position.set(0, 0.01, 0); // Sitting just above the ground plane
  scene.add(gridHelper);

  // Launch Pad (built via createPad, top surface at local y = 0, placed at y = 0.8)
  const padGroup = createPad();
  padGroup.position.set(0, 0.8, 0);
  scene.add(padGroup);
  const { padMesh, edgeNorth, edgeSouth, edgeEast, edgeWest, padMat, edgeMat } = padGroup.userData;

  // ── 6. Rocket Hierarchy (built via createRocket(), with base at local y = 0) ──
  const rocketGroup = createRocket();
  const { flameGroup, innerFlameMesh, outerFlameMesh, rcsGlowMesh, rcsGlowMat } = rocketGroup.userData;
  scene.add(rocketGroup);

  // Shockwave: flat RingGeometry lying on the pad (Y = 0.82), cyan #05D9E8
  const shockwaveGeo = new THREE.RingGeometry(1.2, 1.5, 48);
  shockwaveGeo.rotateX(-Math.PI / 2);
  const shockwaveMat = new THREE.MeshBasicMaterial({
    color: 0x05D9E8,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shockwaveMesh = new THREE.Mesh(shockwaveGeo, shockwaveMat);
  shockwaveMesh.position.set(0, 0.82, 0);
  shockwaveMesh.visible = false;
  scene.add(shockwaveMesh);

  // Helper: seeded PRNG
  function seededRandom(seed) {
    let s = seed;
    return function() {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  // Rocket vertical rise height function (begins at launch zero, pLaunch = 0)
  function getRocketRiseY(pLaunch) {
    if (pLaunch <= 0) return 0;
    return ROCKET_RISE_HEIGHT * Math.pow(pLaunch, 2.2);
  }

  // ── 6. GROUND BANK SMOKE (pre-launch 8vh to 58vh): 200 puffs, 3 vents & dust bed ──
  function createSmokeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const cx = 64;
    const cy = 64;

    // Draw procedural cloud texture with noisy, billowy edges
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.35)');
    grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Overlay soft noise lobes for organic cloud edge
    const lobes = 10;
    const lobeRng = seededRandom(777);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2;
      const r = 24 + 14 * lobeRng();
      const lx = cx + Math.cos(a) * r;
      const ly = cy + Math.sin(a) * r;
      const subGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, 28);
      subGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
      subGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.12)');
      subGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = subGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
  }

  const SMOKE_COUNT = 200;
  const smokePositions = new Float32Array(SMOKE_COUNT * 3);
  const smokeColors = new Float32Array(SMOKE_COUNT * 3);
  for (let i = 0; i < SMOKE_COUNT; i++) {
    smokePositions[i * 3 + 1] = -9999;
  }
  const smokeGeo = new THREE.BufferGeometry();
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3));
  smokeGeo.setAttribute('color', new THREE.BufferAttribute(smokeColors, 3));

  const smokeTexture = createSmokeTexture();
  const smokeMat = new THREE.PointsMaterial({
    color: 0xffffff,
    map: smokeTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    depthTest: false,
    sizeAttenuation: true,
    size: 4.5,
    fog: false,
    blending: THREE.NormalBlending,
  });
  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  scene.add(smokePoints);

  // Ground Anchor: compute pad's surface height at the launch point (padTopY = 0.8)
  const padSurfaceY = padGroup.position.y; // 0.8

  // Three vents on a radius-4 circle, sitting at the pad surface height
  const ventAngles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  const vents = ventAngles.map((a) => ({
    x: Math.cos(a) * 4.0,
    z: Math.sin(a) * 4.0,
    y: padSurfaceY,
  }));

  const smokeRng = seededRandom(1969);
  const smokeData = [];
  for (let i = 0; i < SMOKE_COUNT; i++) {
    // Births spread evenly across 8 to 58vh (span 50vh)
    const birthVh = 8.0 + (i / SMOKE_COUNT) * (58.0 - 8.0);
    const lifetimeVh = 14.0;

    let spawnX = 0;
    let spawnZ = 0;
    const isVent = i < 120; // 120 puffs from 3 vents, 80 puffs from dust bed within radius 9
    if (isVent) {
      const v = vents[i % 3];
      spawnX = v.x + (smokeRng() - 0.5) * 0.8;
      spawnZ = v.z + (smokeRng() - 0.5) * 0.8;
    } else {
      const rBed = Math.sqrt(smokeRng()) * 9.0; // dust bed within radius 9
      const aBed = smokeRng() * Math.PI * 2;
      spawnX = Math.cos(aBed) * rBed;
      spawnZ = Math.sin(aBed) * rBed;
    }

    const baseSize = 3.6 + smokeRng() * 2.2;
    const peakAlpha = isVent ? (0.65 + smokeRng() * 0.25) : (0.45 + smokeRng() * 0.30);
    const verticalRate = 0.8 + smokeRng() * 1.3; // vertical rise within clamp
    const spreadSpeed = 0.5 + smokeRng() * 0.4;
    const phase = smokeRng() * Math.PI * 2;

    smokeData.push({
      birthVh,
      lifetimeVh,
      spawnX,
      spawnZ,
      baseSize,
      peakAlpha,
      verticalRate,
      spreadSpeed,
      phase,
    });
  }

  // Helper: smoothstep for dissolving and curves
  function smoothstep(min, max, x) {
    const t = Math.max(0, Math.min(1, (x - min) / (max - min)));
    return t * t * (3 - 2 * t);
  }

  // ── 6b. HOT CORE: 20 small additive sprites at engine base (pLaunch 0 to 0.25) ──
  const HOT_CORE_COUNT = 20;
  const hotCoreGroup = new THREE.Group();
  hotCoreGroup.name = 'hotCore';
  hotCoreGroup.visible = false;
  scene.add(hotCoreGroup);

  const coreRng = seededRandom(2027);
  const hotCoreData = [];
  const hotCoreSprites = [];

  for (let i = 0; i < HOT_CORE_COUNT; i++) {
    const r = coreRng() * 1.1; // tight cluster within 1.1 units of engine base
    const theta = coreRng() * Math.PI * 2;
    const offsetX = Math.cos(theta) * r;
    const offsetZ = Math.sin(theta) * r;
    const offsetY = -0.15 - coreRng() * 0.85; // directly under the nozzle
    const baseSize = 2.0 + coreRng() * 2.0; // size 2 to 4
    const phase = coreRng() * Math.PI * 2;

    const coreMat = new THREE.SpriteMaterial({
      map: smokeTexture,
      color: 0xffd27a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      fog: false,
    });
    const coreSprite = new THREE.Sprite(coreMat);
    coreSprite.scale.set(baseSize, baseSize, 1.0);
    hotCoreGroup.add(coreSprite);

    hotCoreSprites.push(coreSprite);
    hotCoreData.push({
      offsetX,
      offsetZ,
      offsetY,
      baseSize,
      phase,
    });
  }

  // Exhaust Particles: pool of 150 particles (THREE.Points, small round sprites, orange-white)
  const PARTICLE_COUNT = 150;
  const PARTICLE_LIFETIME = 0.12;

  const rng = seededRandom(2026);
  const particlesData = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const birth = 0.02 + rng() * 0.65; // Birth progress in pLaunch [0.02, 0.67]
    const angle = rng() * Math.PI * 2;
    const spread = 0.4 + rng() * 1.4;
    const driftX = Math.cos(angle) * spread;
    const driftY = -0.6 - rng() * 1.6; // Downward drift vector
    const driftZ = Math.sin(angle) * spread;

    // Orange-white color mix
    const colorMix = rng();
    const baseR = 1.0;
    const baseG = 0.45 + 0.55 * colorMix;
    const baseB = 0.1 + 0.9 * colorMix;

    particlesData.push({
      birth,
      lifetime: PARTICLE_LIFETIME,
      driftX,
      driftY,
      driftZ,
      birthRocketY: 0.6 + getRocketRiseY(birth),
      baseR,
      baseG,
      baseB,
    });
  }

  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  const particleColors = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3 + 1] = -9999;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  // Small round sprite texture generator
  function createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 210, 140, 0.85)');
    grad.addColorStop(0.65, 'rgba(255, 120, 30, 0.4)');
    grad.addColorStop(1, 'rgba(255, 50, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  const particleTexture = createParticleTexture();
  const particleMat = new THREE.PointsMaterial({
    size: 2.2,
    map: particleTexture,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particlePoints = new THREE.Points(particleGeo, particleMat);
  scene.add(particlePoints);

  // ── Atmospheric Ascent Speed Streaks (Mach lines during atmospheric climb) ──
  const STREAK_COUNT = 60;
  const streakPositions = new Float32Array(STREAK_COUNT * 2 * 3);
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
  const streakMat = new THREE.LineBasicMaterial({
    color: 0x05D9E8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const streakLines = new THREE.LineSegments(streakGeo, streakMat);
  streakLines.visible = false;
  scene.add(streakLines);

  const streakData = [];
  const streakRng = seededRandom(999);
  for (let i = 0; i < STREAK_COUNT; i++) {
    const sAngle = streakRng() * Math.PI * 2;
    const sRad = 4.0 + streakRng() * 12.0;
    streakData.push({
      relX: Math.cos(sAngle) * sRad,
      relZ: Math.sin(sAngle) * sRad,
      offsetY: streakRng() * 60,
      len: 4.0 + streakRng() * 8.0,
      speed: 160 + streakRng() * 120,
    });
  }

  // ── Stars (1500 white points on a sphere of radius 300 via createStars) ──
  const starPoints = createStars();
  starPoints.material.opacity = 0.0;
  const starGroup = new THREE.Group();
  starGroup.add(starPoints);
  starGroup.visible = false;
  scene.add(starGroup);

  // ── Orbital Ice Crystals / Space Dust (Floating near rocket in zero-g) ──
  const DUST_COUNT = 45;
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustRng = seededRandom(555);
  const dustData = [];
  for (let i = 0; i < DUST_COUNT; i++) {
    const dAngle = dustRng() * Math.PI * 2;
    const dRad = 1.5 + dustRng() * 5.5;
    dustData.push({
      baseX: Math.cos(dAngle) * dRad,
      baseY: (dustRng() - 0.5) * 14.0,
      baseZ: Math.sin(dAngle) * dRad,
      driftSpd: 0.6 + dustRng() * 1.4,
    });
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xaae5ff,
    size: 1.8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.visible = false;
  scene.add(dustPoints);

  // Horizon projection vector helpers
  const camDir = new THREE.Vector3();
  const horizonPoint = new THREE.Vector3();

  // ── Window Screen Projection helper for Cube Smash ──
  const windowPosScreen = { x: width * 0.5, y: height * 0.4 };

  function recomputeWindowScreenPos() {
    if (!rocketGroup?.userData?.windowCube) return;

    const tempRocketPos = rocketGroup.position.clone();
    const tempRocketRot = rocketGroup.rotation.clone();
    const tempCamPos = camera.position.clone();
    const tempCamFov = camera.fov;

    rocketGroup.position.set(0, 0.6, 0);
    rocketGroup.rotation.set(0, THREE.MathUtils.degToRad(30), 0);
    rocketGroup.updateMatrixWorld(true);

    const initialDist = ROCKET_VIEW.distance + 6;
    camera.position.set(0, padTopY + CAMERA_HEIGHT_ABOVE_PAD, initialDist);
    camera.fov = 50;
    camera.updateProjectionMatrix();
    camera.lookAt(0, ROCKET_MIDPOINT_Y, 0);
    camera.updateMatrixWorld(true);

    const worldPos = new THREE.Vector3();
    rocketGroup.userData.windowCube.getWorldPosition(worldPos);
    worldPos.project(camera);

    const w = window.innerWidth;
    const h = window.innerHeight;
    windowPosScreen.x = (worldPos.x * 0.5 + 0.5) * w;
    windowPosScreen.y = (-(worldPos.y * 0.5) + 0.5) * h;
    currentRocketWindowPosScreen = { ...windowPosScreen };

    camera.position.copy(tempCamPos);
    camera.fov = tempCamFov;
    camera.updateProjectionMatrix();
    rocketGroup.position.copy(tempRocketPos);
    rocketGroup.rotation.copy(tempRocketRot);
  }

  recomputeWindowScreenPos();
  section.userData = rocketGroup.userData;
  section.getWindowPosScreen = () => ({ ...windowPosScreen });

  let smokeDebugLogged = false;

  // ── Real-Time Beats for Rocket Ignition Flash & Pad Fade-In ──
  // 1. Flash beat, fires at ignition (pLaunch > 0): full-screen white overlay fades to 0.9 and back to 0 over 0.5s
  const flashBeat = createBeat({
    build(tl) {
      tl.fromTo(flashOverlay,
        { opacity: 0, display: 'block' },
        { opacity: 0.9, duration: 0.15, ease: 'power2.out' },
        0
      );
      tl.to(flashOverlay, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => { flashOverlay.style.display = 'none'; },
        onReverseComplete: () => { flashOverlay.style.display = 'none'; },
      }, 0.15);
    },
  });

  // 2. Pad fade-in beat, on when pLaunch >= 0: the pad fades from 0 to 1 over 0.6s
  const padState = { opacity: 0 };
  const padBeat = createBeat({
    build(tl) {
      tl.fromTo(padState,
        { opacity: 0 },
        { opacity: 1.0, duration: 0.6, ease: 'power1.out' },
        0
      );
    },
  });

  // ── 8. Render Function (Launch Sequence derived purely from progress p) ──
  function renderScene(p = 0) {
    // 1. Progress remapping:
    // preLaunchVh = 60, rocketLaunchVh = 300, total = 360
    // progress in vh = p * total
    // pLaunch = clamp((pVh - preLaunchVh) / rocketLaunchVh, 0, 1)
    const total = preLaunchVh + rocketLaunchVh; // 360
    const pVh = p * total;
    const pLaunch = clamp((pVh - preLaunchVh) / rocketLaunchVh, 0, 1);

    const isReduced = options.reducedMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // ── 1. BLACK BACKGROUND & FADE (0 to 16vh) ──
    // Timeline: Black: 0 to 8vh. Transit cube hits at 8vh. Rocket & pad fade in: 8 to 16vh.
    let blackFade = 0;
    if (isReduced) {
      blackFade = 0;
    } else if (pVh < 8) {
      blackFade = 1.0;
    } else if (pVh <= 16) {
      blackFade = 1.0 - (pVh - 8) / 8.0;
    } else {
      blackFade = 0;
    }
    blackStartOverlay.style.opacity = blackFade.toFixed(3);
    blackStartOverlay.style.display = blackFade > 0.001 ? 'block' : 'none';

    // ── 2. SKY GRADIENT: Fades in over 16 to 40vh ──
    // Screen stays black until cube's arrival (0 to 8vh), rocket/pad fade in (8 to 16vh),
    // sky horizon fades in over 16 to 40vh
    let skyFade = 0;
    if (isReduced) {
      skyFade = 1.0;
    } else if (pVh < 16) {
      skyFade = 0;
    } else if (pVh <= 40) {
      skyFade = (pVh - 16) / (40 - 16);
    } else {
      skyFade = 1.0;
    }
    skyGradientLayer.style.opacity = skyFade.toFixed(3);
    skyGradientLayer.style.display = skyFade > 0.001 ? 'block' : 'none';

    // ── 3. WINDOW CUBE & ARRIVAL FLASH (8vh) ──
    // At 8vh, transit cube impact flash lights rocket's window (windowCube.material.emissiveIntensity = 1.5)
    // and flashes a white ring at its screen position
    const windowCube = rocketGroup?.userData?.windowCube;
    if (windowCube) {
      windowCube.visible = isReduced ? true : (pVh >= 8 && pLaunch < 1.0);
      if (windowCube.material) {
        if (isReduced) {
          windowCube.material.emissiveIntensity = 1.0;
        } else if (pVh < 8) {
          windowCube.material.emissiveIntensity = 0;
        } else if (pVh <= 16) {
          const tDecay = (pVh - 8) / (16 - 8);
          windowCube.material.emissiveIntensity = 1.5 - 0.5 * tDecay;
        } else {
          windowCube.material.emissiveIntensity = 1.0;
        }
      }
      windowCube.position.set(0, 0, 0.18);
    }

    recomputeWindowScreenPos();
    if (!isReduced && pVh >= 8 && pVh <= 12) {
      const tRing = (pVh - 8) / 4.0;
      const ringScale = 1.0 + 2.5 * tRing;
      const ringOpacity = 1.0 - tRing;
      arrivalRingEl.style.display = 'block';
      arrivalRingEl.style.left = `${windowPosScreen.x}px`;
      arrivalRingEl.style.top = `${windowPosScreen.y}px`;
      arrivalRingEl.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      arrivalRingEl.style.opacity = ringOpacity.toFixed(3);
    } else {
      arrivalRingEl.style.display = 'none';
      arrivalRingEl.style.opacity = '0';
    }

    // ── 4. ROCKET RISE & SHAKE (using pLaunch) ──
    let shakeAmp = 0;
    if (pLaunch > 0) {
      if (pLaunch < 0.15) {
        shakeAmp = ROCKET_MAX_SHAKE_AMP;
      } else if (pLaunch < 0.88) {
        shakeAmp = ROCKET_MAX_SHAKE_AMP * 0.4;
      } else {
        shakeAmp = 0;
      }
    }
    const shakeX = pLaunch > 0 ? Math.sin(pLaunch * 400) * shakeAmp : 0;
    const shakeZ = pLaunch > 0 ? Math.cos(pLaunch * 400) * shakeAmp : 0;
    let riseY = getRocketRiseY(pLaunch);
    if (pLaunch > 0.88) {
      const pTail = (pLaunch - 0.88) / 0.12;
      riseY += 60.0 * (pTail * pTail);
    }

    rocketGroup.position.set(shakeX, 0.6 + riseY, shakeZ);
    // Rocket visible from 16vh onward in launch position (fading in 8 to 16vh)
    rocketGroup.visible = isReduced ? true : (pVh >= 8 && pLaunch < 1.0);

    const rocketFade = isReduced ? 1.0 : (pVh < 8 ? 0 : clamp((pVh - 8) / (16 - 8), 0, 1));
    rocketGroup.userData.materials?.forEach((m) => {
      m.transparent = rocketFade < 1.0;
      m.opacity = rocketFade;
    });

    // ── 5. GROUND BANK SMOKE: Unified Part A Cloud through pre-launch and launch ──
    const isSmokeActive = !isReduced && pVh >= 8 && pLaunch < 0.80;
    smokePoints.visible = isSmokeActive;

    if (isSmokeActive) {
      // Puffs grow from 0.3 to 1.0 of full size over first 20vh (8 to 28vh)
      const bankGrowth = pLaunch <= 0 ? (0.3 + 0.7 * clamp((pVh - 8.0) / 20.0, 0, 1)) : 1.0;
      // Spread factor: bank widens from 18.2 units across at start to about 34 units across at pLaunch 0.45
      const spreadT = clamp(pLaunch / 0.45, 0, 1);
      const spreadFactor = 1.0 + (34.0 / 18.200 - 1.0) * spreadT;
      smokeMat.size = 5.0 * bankGrowth * (1.0 + 0.35 * spreadT);

      // Intensity goes from pre-launch level (0.6) to 1 over pLaunch 0 to 0.1 with no cut
      const bankIntensity = pLaunch <= 0 ? 0.6 : (0.6 + 0.4 * clamp(pLaunch / 0.10, 0, 1));

      // Flame intensity for flame lighting on smoke bank
      let flameIntensity = clamp(pLaunch / 0.10, 0, 1);
      if (pLaunch >= 0.88) {
        flameIntensity *= Math.max(0, 1.0 - (pLaunch - 0.88) / 0.12);
      }

      // Dissolve: puffs fade with opacity multiplied by (1 - smoothstep(0.45, 0.80, pLaunch))
      let dissolveFactor = 1.0;
      if (pLaunch >= 0.80) {
        dissolveFactor = 0.0;
      } else if (pLaunch > 0.45) {
        dissolveFactor = 1.0 - smoothstep(0.45, 0.80, pLaunch);
      }

      // Climb: for pLaunch 0 to 0.2, bank stays anchored to pad. From 0.2, rises with exhaust at half rocket's speed
      const riseY02 = getRocketRiseY(0.2);
      const exhaustRise = pLaunch <= 0.2 ? 0 : (riseY - riseY02) * 0.5;

      const sPos = smokeGeo.attributes.position.array;
      const sCol = smokeGeo.attributes.color.array;

      for (let i = 0; i < SMOKE_COUNT; i++) {
        const sd = smokeData[i];

        let isAlive = false;
        let ageVh = 0;
        let tAge = 0;

        if (pLaunch <= 0) {
          ageVh = pVh - sd.birthVh;
          if (ageVh >= 0 && ageVh <= sd.lifetimeVh) {
            isAlive = true;
            tAge = ageVh / sd.lifetimeVh;
          }
        } else {
          // Launch phase: existing cloud from pre-launch continues into launch
          if (sd.birthVh >= (58.0 - sd.lifetimeVh)) {
            isAlive = dissolveFactor > 0.001;
            ageVh = 58.0 - sd.birthVh;
            tAge = ageVh / sd.lifetimeVh;
          }
        }

        if (isAlive) {
          // Sideways spread with x speed proportional to distance from center
          const rCenter = Math.hypot(sd.spawnX, sd.spawnZ);
          const xSpeed = (0.2 + 0.15 * rCenter) * sd.spreadSpeed * 0.08;
          const sideDirX = rCenter > 0.001 ? (sd.spawnX / rCenter) : 1;
          const sideDirZ = rCenter > 0.001 ? (sd.spawnZ / rCenter) : 0;
          const baseX = sd.spawnX + sideDirX * xSpeed * ageVh + Math.sin(ageVh * 1.5 + sd.phase) * 0.4;
          const baseZ = sd.spawnZ + sideDirZ * xSpeed * ageVh + Math.cos(ageVh * 1.5 + sd.phase) * 0.4;

          const curX = baseX * spreadFactor;
          const curZ = baseZ * spreadFactor;

          // Vertical clamp: 0 to 2.5 units above pad surface (0.8 <= y <= 3.3) in pre-launch
          // In launch from 0.2, puffs rise with exhaust at half rocket's speed
          const yOffset = sd.verticalRate * tAge + Math.abs(Math.sin((pLaunch <= 0 ? pVh : 58.0) * 0.25 + sd.phase)) * 0.35;
          const clampedOffset = clamp(yOffset, 0, 2.5);
          const baseY = padSurfaceY + clampedOffset;
          const curY = baseY + exhaustRise;

          sPos[i * 3]     = curX;
          sPos[i * 3 + 1] = curY;
          sPos[i * 3 + 2] = curZ;

          // Colour: neutral grey (#a8a8b4 at centre to #6e6e7a at edges)
          const curDist = Math.hypot(curX, curZ);
          const currentBankHalfWidth = 9.1 * spreadFactor;
          const edgeT = clamp(curDist / currentBankHalfWidth, 0, 1);

          const greyR = 0.6588 + (0.4314 - 0.6588) * edgeT;
          const greyG = 0.6588 + (0.4314 - 0.6588) * edgeT;
          const greyB = 0.7059 + (0.4784 - 0.7059) * edgeT;

          // Warm flame lighting: #ff6a3d at centre, #ff2a6d at edges
          const warmR = 1.0;
          const warmG = 0.4157 + (0.1647 - 0.4157) * edgeT;
          const warmB = 0.2392 + (0.4275 - 0.2392) * edgeT;

          // Warmth follows flame intensity, strongest near base; puffs > 6 units from base stay mostly grey
          const engineBaseY = 0.6 + riseY;
          const distFromBase = Math.hypot(curX - shakeX, curY - engineBaseY, curZ - shakeZ);
          const distFactor = Math.max(0, 1.0 - distFromBase / 6.0);
          const glowAmount = flameIntensity * distFactor;

          const puffR = greyR + (warmR - greyR) * glowAmount;
          const puffG = greyG + (warmG - greyG) * glowAmount;
          const puffB = greyB + (warmB - greyB) * glowAmount;

          const fadeIn = Math.min(1.0, ageVh / 2.0);
          const fadeOut = (pLaunch <= 0 && pVh <= 58) ? Math.max(0.0, (sd.lifetimeVh - ageVh) / 2.5) : 1.0;
          const alpha = sd.peakAlpha * Math.min(fadeIn, fadeOut) * bankIntensity * dissolveFactor;

          sCol[i * 3]     = puffR * alpha;
          sCol[i * 3 + 1] = puffG * alpha;
          sCol[i * 3 + 2] = puffB * alpha;
        } else {
          sPos[i * 3 + 1] = -9999;
          sCol[i * 3]     = 0;
          sCol[i * 3 + 1] = 0;
          sCol[i * 3 + 2] = 0;
        }
      }
      smokeGeo.attributes.position.needsUpdate = true;
      smokeGeo.attributes.color.needsUpdate = true;

      // DEV CHECK: At 30vh, log lowest and highest smoke puff y (lowest >= 0.8, highest <= 3.3)
      if (Math.abs(pVh - 30.0) <= 0.25 && !devLogged30vh) {
        let lowestY = Infinity;
        let highestY = -Infinity;
        let liveCount = 0;
        for (let i = 0; i < SMOKE_COUNT; i++) {
          const sd = smokeData[i];
          const ageVh = pVh - sd.birthVh;
          if (ageVh >= 0 && ageVh <= sd.lifetimeVh) {
            const tAge = ageVh / sd.lifetimeVh;
            const yOffset = sd.verticalRate * tAge + Math.abs(Math.sin(pVh * 0.25 + sd.phase)) * 0.35;
            const clampedOffset = clamp(yOffset, 0, 2.5);
            const curY = padSurfaceY + clampedOffset;
            if (curY < lowestY) lowestY = curY;
            if (curY > highestY) highestY = curY;
            liveCount++;
          }
        }
        console.log(`[rocket3d smoke 30vh dev-check] Lowest y: ${lowestY.toFixed(3)}, Highest y: ${highestY.toFixed(3)} (pad surface: ${padSurfaceY.toFixed(3)}, max: ${(padSurfaceY + 2.5).toFixed(3)}, active: ${liveCount}/${SMOKE_COUNT})`);
        devLogged30vh = true;
      } else if (pVh < 28 || pVh > 32) {
        devLogged30vh = false;
      }
    }

    // ── 6. CAMERA DOLLY (pre-launch) & CAMERA FOLLOW (pLaunch > 0) ──
    const baseCamY = padTopY + CAMERA_HEIGHT_ABOVE_PAD; // 6.6
    let camY = baseCamY;
    let targetY = padSurfaceY; // 0.8
    let camShakeX = 0;
    let camShakeY = 0;

    if (pLaunch > 0) {
      // Launch phase: camera follow starts at pLaunch 0 (not 0.30), with the same lag
      const pFollow = Math.min(0.88, pLaunch);
      const lagBlend = Math.min(1.0, pLaunch / 0.15);
      const followRiseY = getRocketRiseY(pFollow);
      camY = baseCamY + followRiseY - (lagBlend * 4.0);

      // Blend the look-at from pad height (padSurfaceY = 0.8) to follow point over pLaunch 0 to 0.15, so there is no jump
      const followTargetY = ROCKET_MIDPOINT_Y + followRiseY + (lagBlend * 3.0);
      const lookAtBlend = clamp(pLaunch / 0.15, 0, 1);
      targetY = padSurfaceY + (followTargetY - padSurfaceY) * lookAtBlend;

      const fovAt088 = 50 + (78 - 50) * 0.88;
      if (pLaunch <= 0.88) {
        camera.fov = 50 + (78 - 50) * pLaunch;
      } else {
        const tTail = Math.min(1.0, (pLaunch - 0.88) / 0.12);
        const easeTail = tTail * tTail * (3 - 2 * tTail);
        camera.fov = fovAt088 + (60 - fovAt088) * easeTail;
      }
      camera.updateProjectionMatrix();

      // Small camera shake during launch
      if (pLaunch >= 0.05 && pLaunch <= 0.70) {
        const shakeEnv = Math.sin(((pLaunch - 0.05) / 0.65) * Math.PI);
        camShakeX = Math.sin(pLaunch * 600) * 0.05 * shakeEnv;
        camShakeY = Math.cos(pLaunch * 600) * 0.03 * shakeEnv;
      }

      camera.position.set(camShakeX, camY + camShakeY, CAMERA_DISTANCE);
      camera.lookAt(0, targetY, 0);
    } else {
      // Pre-launch phase: CAMERA DOLLY (8vh to 58vh)
      // Distance goes from ROCKET_VIEW.distance + 6 down to ROCKET_VIEW.distance, ease-out
      let camDistance = ROCKET_VIEW.distance + 6;
      if (isReduced) {
        camDistance = ROCKET_VIEW.distance;
      } else if (pVh < 8) {
        camDistance = ROCKET_VIEW.distance + 6;
      } else if (pVh <= 58) {
        const tDolly = (pVh - 8) / (58 - 8);
        const eDolly = 1.0 - Math.pow(1.0 - tDolly, 2); // ease-out
        camDistance = (ROCKET_VIEW.distance + 6) - 6 * eDolly;
      } else {
        camDistance = ROCKET_VIEW.distance;
      }
      camera.position.set(0, baseCamY, camDistance);
      camera.lookAt(0, targetY, 0);
      camera.fov = 50;
      camera.updateProjectionMatrix();
    }

    // Gravity turn
    let pitchRad = 0;
    if (pLaunch > 0.15) {
      const tPitch = Math.min(1.0, (pLaunch - 0.15) / 0.65);
      pitchRad = Math.sin(tPitch * Math.PI * 0.5) * THREE.MathUtils.degToRad(24);
    }
    rocketGroup.rotation.z = -pitchRad;
    rocketGroup.rotation.y = THREE.MathUtils.degToRad(30);

    // Horizon calculation
    camera.getWorldDirection(camDir);
    camDir.y = 0;
    camDir.normalize();
    horizonPoint.copy(camera.position).addScaledVector(camDir, 10000);
    horizonPoint.y = 0;
    horizonPoint.project(camera);
    let horizonPct = ((1 - horizonPoint.y) / 2) * 100;
    horizonPct = Math.max(-20, Math.min(120, horizonPct));
    section.style.setProperty('--horizon', horizonPct.toFixed(2) + '%');

    // Ground tracking
    roofMesh.position.x = camera.position.x;
    roofMesh.position.z = camera.position.z;
    roofMesh.position.y = 0;
    gridHelper.position.x = Math.round(camera.position.x / 5) * 5;
    gridHelper.position.z = Math.round(camera.position.z / 5) * 5;
    gridHelper.position.y = 0.01;
    starGroup.position.copy(camera.position);

    // ── 7. FLAME AND FLASH (belong to pLaunch, start at zero) ──
    if (pLaunch <= 0) {
      flameGroup.visible = false;
      rcsGlowMesh.visible = false;
    } else if (pLaunch >= 0.88) {
      const flameFade = Math.max(0, 1.0 - (pLaunch - 0.88) / 0.12);
      innerFlameMesh.scale.set(0.001, 0.001, 0.001);
      outerFlameMesh.scale.set(0.001, 0.001, 0.001);
      if (flameFade > 0.001) {
        rcsGlowMesh.visible = true;
        rcsGlowMat.opacity = (0.85 + 0.15 * Math.sin(pLaunch * 80)) * flameFade;
        flameGroup.visible = true;
      } else {
        rcsGlowMesh.visible = false;
        flameGroup.visible = false;
      }
    } else {
      rcsGlowMesh.visible = false;
      flameGroup.visible = true;
      // Flame cones appear at pLaunch 0 with length ramping from 0 to full over pLaunch 0 to 0.1, flickering as before
      const tFlameRamp = clamp(pLaunch / 0.10, 0, 1);
      const flicker = 1.0 + 0.10 * Math.sin(pLaunch * 900);
      const currentLen = Math.max(0.01, ROCKET_MAX_FLAME_LEN * tFlameRamp * flicker);
      innerFlameMesh.scale.set(1.0, currentLen, 1.0);
      outerFlameMesh.scale.set(1.2, currentLen * 1.15, 1.2);
    }

    // Flash beat: fires at ignition (pLaunch > 0)
    flashBeat.set(pLaunch > 0);

    // Shockwave ring
    if (pLaunch > 0 && pLaunch <= 0.25) {
      shockwaveMesh.visible = true;
      const tShock = pLaunch / 0.25;
      const shockScale = 1.0 + 8.0 * tShock;
      const shockOpacity = 0.9 * (1.0 - tShock);
      shockwaveMesh.scale.set(shockScale, 1.0, shockScale);
      shockwaveMat.opacity = shockOpacity;
    } else {
      shockwaveMesh.visible = false;
    }

    // Speed Streaks
    if (pLaunch >= 0.15 && pLaunch <= 0.70) {
      let streakFade = 0;
      if (pLaunch < 0.30) {
        streakFade = (pLaunch - 0.15) / 0.15;
      } else if (pLaunch < 0.55) {
        streakFade = 1.0;
      } else {
        streakFade = (0.70 - pLaunch) / 0.15;
      }
      streakMat.opacity = streakFade * 0.75;
      streakLines.visible = true;
      const sArr = streakGeo.attributes.position.array;
      for (let i = 0; i < STREAK_COUNT; i++) {
        const sd = streakData[i];
        const yMid = ((sd.offsetY - pLaunch * sd.speed) % 70) + riseY;
        sArr[i * 6]     = sd.relX;
        sArr[i * 6 + 1] = yMid + sd.len * 0.5;
        sArr[i * 6 + 2] = sd.relZ;
        sArr[i * 6 + 3] = sd.relX;
        sArr[i * 6 + 4] = yMid - sd.len * 0.5;
        sArr[i * 6 + 5] = sd.relZ;
      }
      streakGeo.attributes.position.needsUpdate = true;
    } else {
      streakLines.visible = false;
    }

    // Sky to black (in space)
    let skyOpacity = 0;
    if (pLaunch >= 0.40) {
      skyOpacity = Math.min(1.0, (pLaunch - 0.40) / (0.85 - 0.40));
    }
    skyBlackOverlay.style.opacity = skyOpacity.toFixed(3);
    skyBlackOverlay.style.display = skyOpacity > 0 ? 'block' : 'none';

    // Stars
    if (pLaunch >= 0.50) {
      const starOpacity = Math.min(1.0, (pLaunch - 0.50) / (0.85 - 0.50));
      starPoints.material.opacity = starOpacity;
      starGroup.visible = true;
    } else {
      starPoints.material.opacity = 0;
      starGroup.visible = false;
    }

    // Ground and grid fade: rocket & pad fade in 8 to 16vh, then ground fade takes over after pLaunch >= 0.20
    padBeat.set(pLaunch > 0);
    const preLaunchPadFade = isReduced ? 1.0 : (pVh < 8 ? 0 : clamp((pVh - 8) / (16 - 8), 0, 1));
    let groundFade = 1.0;
    if (pLaunch >= 0.20) {
      groundFade = Math.max(0, 1.0 - (pLaunch - 0.20) / (0.60 - 0.20));
    }
    const padAlpha = isReduced ? 1.0 : (preLaunchPadFade * groundFade);
    const showGroundElements = isReduced ? true : (pVh >= 8 && pLaunch < 0.85);
    gridHelper.material.opacity = 0.12 * padAlpha;
    gridHelper.visible = padAlpha > 0.001 && showGroundElements;
    scene.fog.density = 0.006 * padAlpha;
    roofMat.opacity = padAlpha;
    roofMat.transparent = true;
    roofMesh.visible = showGroundElements;
    padGroup.visible = showGroundElements;
    padMat.opacity = padAlpha;
    padMat.transparent = true;
    padMesh.visible = showGroundElements;
    edgeMat.opacity = padAlpha;
    edgeMat.transparent = true;
    edgeNorth.visible = showGroundElements;
    edgeSouth.visible = showGroundElements;
    edgeEast.visible = showGroundElements;
    edgeWest.visible = showGroundElements;

    // Exhaust particles
    const posArr = particleGeo.attributes.position.array;
    const colArr = particleGeo.attributes.color.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const pData = particlesData[i];
      const age = pLaunch - pData.birth;
      if (pLaunch > 0 && age >= 0 && age <= pData.lifetime && pLaunch < 0.88) {
        const tLife = age / pData.lifetime;
        const fade = 1.0 - tLife;
        posArr[i * 3]     = pData.driftX * age * 40;
        posArr[i * 3 + 1] = pData.birthRocketY + pData.driftY * age * 40;
        posArr[i * 3 + 2] = pData.driftZ * age * 40;
        colArr[i * 3]     = pData.baseR * fade;
        colArr[i * 3 + 1] = pData.baseG * fade;
        colArr[i * 3 + 2] = pData.baseB * fade;
      } else {
        posArr[i * 3 + 1] = -9999;
        colArr[i * 3]     = 0;
        colArr[i * 3 + 1] = 0;
        colArr[i * 3 + 2] = 0;
      }
    }
    particleGeo.attributes.position.needsUpdate = true;
    particleGeo.attributes.color.needsUpdate = true;

    // Space dust
    if (pLaunch >= 0.60 && pLaunch < 1.0) {
      let dustFade = Math.min(1.0, (pLaunch - 0.60) / 0.15);
      if (pLaunch >= 0.88) {
        dustFade *= Math.max(0, 1.0 - (pLaunch - 0.88) / 0.10);
      }
      if (dustFade > 0.001) {
        dustMat.opacity = dustFade * 0.85;
        dustPoints.visible = true;
        const dArr = dustGeo.attributes.position.array;
        for (let i = 0; i < DUST_COUNT; i++) {
          const dd = dustData[i];
          dArr[i * 3]     = dd.baseX + Math.sin(pLaunch * 20 * dd.driftSpd) * 0.8;
          dArr[i * 3 + 1] = riseY + dd.baseY + Math.cos(pLaunch * 15 * dd.driftSpd) * 0.8;
          dArr[i * 3 + 2] = dd.baseZ + Math.sin(pLaunch * 18 * dd.driftSpd) * 0.8;
        }
        dustGeo.attributes.position.needsUpdate = true;
      } else {
        dustPoints.visible = false;
      }
    } else {
      dustPoints.visible = false;
    }

    // ── 9. HOT CORE: 20 additive sprites (#ffd27a, size 2 to 4) at engine base, visible from pLaunch 0 to 0.25 ──
    if (!isReduced && pLaunch > 0 && pLaunch <= 0.25) {
      hotCoreGroup.visible = true;
      const coreFade = 1.0 - pLaunch / 0.25;
      const engineY = 0.6 + riseY;
      for (let i = 0; i < HOT_CORE_COUNT; i++) {
        const cd = hotCoreData[i];
        const cs = hotCoreSprites[i];
        const coreFlicker = 0.85 + 0.15 * Math.sin(pLaunch * 800 + cd.phase);
        const coreAlpha = coreFade * coreFlicker * 0.9;
        cs.material.opacity = coreAlpha;
        const coreX = shakeX + cd.offsetX + Math.sin(pLaunch * 300 + cd.phase) * 0.1;
        const coreY = engineY + cd.offsetY;
        const coreZ = shakeZ + cd.offsetZ + Math.cos(pLaunch * 300 + cd.phase) * 0.1;
        cs.position.set(coreX, coreY, coreZ);
        const curCoreSize = cd.baseSize * (0.8 + 0.4 * (1.0 - coreFade));
        cs.scale.set(curCoreSize, curCoreSize, 1.0);
        cs.visible = true;
      }
    } else {
      hotCoreGroup.visible = false;
    }

    renderer.render(scene, camera);
  }

  // ── 9. Window Resize Handler ──
  let lastProgress = 0;
  function onWindowResize() {
    const newW = window.innerWidth;
    const newH = window.innerHeight;
    camera.aspect = newW / newH;
    camera.updateProjectionMatrix();
    renderer.setSize(newW, newH);
    recomputeWindowScreenPos();
    renderScene(lastProgress);
  }
  window.addEventListener('resize', onWindowResize);

  // ── 10. ScrollTrigger Setup (Tracking scroll progress p) ──
  let isSceneActive = true;

  const rocketLen = CONFIG.scrollLengths?.rocket || rocketTotalLen || 344;

  function clamp(val, min = 0, max = 1) {
    return Math.min(max, Math.max(min, val));
  }

  ScrollTrigger.create({
    id: 'rocket3d-trigger',
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * rocketLen / 100}`,
    pin: true,
    scrub: 0.5,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      isSceneActive = self.isActive;
      if (isSceneActive) {
        const pRocket = self.progress;
        lastProgress = pRocket;
        renderScene(pRocket);
      }
    },
    onUpdate: (self) => {
      const pRocket = self.progress;
      lastProgress = pRocket;
      if (isSceneActive) {
        renderScene(pRocket);
      }
    },
    onRefresh: () => {
      renderScene(lastProgress);
    },
  });

  // Initial draw
  renderScene(0);

  // ── 11. Disposal Helper ──
  return function disposeRocket3D() {
    window.removeEventListener('resize', onWindowResize);
    ScrollTrigger.getById('rocket3d-trigger')?.kill();

    flashBeat.tl.kill();
    padBeat.tl.kill();

    if (skyGradientLayer && skyGradientLayer.parentNode) {
      skyGradientLayer.parentNode.removeChild(skyGradientLayer);
    }
    if (skyBlackOverlay && skyBlackOverlay.parentNode) {
      skyBlackOverlay.parentNode.removeChild(skyBlackOverlay);
    }
    if (blackStartOverlay && blackStartOverlay.parentNode) {
      blackStartOverlay.parentNode.removeChild(blackStartOverlay);
    }
    if (flashOverlay && flashOverlay.parentNode) {
      flashOverlay.parentNode.removeChild(flashOverlay);
    }
    if (arrivalRingEl && arrivalRingEl.parentNode) {
      arrivalRingEl.parentNode.removeChild(arrivalRingEl);
    }


    // Dispose all geometries
    [
      roofGeo, gridHelper?.geometry,
      shockwaveGeo, particleGeo, streakGeo, starPoints?.geometry, dustGeo, smokeGeo,
      ...(padGroup?.userData?.geometries || []),
      ...(rocketGroup?.userData?.geometries || []),
    ].forEach((g) => g?.dispose());

    // Dispose all materials
    [
      roofMat, gridHelper?.material,
      shockwaveMat, particleMat, streakMat, starPoints?.material, dustMat, smokeMat,
      ...(padGroup?.userData?.materials || []),
      ...(rocketGroup?.userData?.materials || []),
    ].forEach((m) => m?.dispose());

    particleTexture?.dispose();
    smokeTexture?.dispose();

    hotCoreSprites.forEach((s) => s.material?.dispose());
    if (hotCoreGroup && hotCoreGroup.parent) {
      hotCoreGroup.parent.remove(hotCoreGroup);
    }

    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  };

  disposeRocket3D.dispose = disposeRocket3D;
  disposeRocket3D.getWindowPosScreen = () => ({ ...windowPosScreen });
  disposeRocket3D.getWindowCube = () => rocketGroup?.userData?.windowCube;

  return disposeRocket3D;
}
