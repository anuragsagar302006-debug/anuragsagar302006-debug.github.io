import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BackSide,
  Box3,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  DoubleSide,
  EllipseCurve,
  Float32BufferAttribute,
  FogExp2,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  MOUSE,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  Quaternion,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Timer,
  TorusGeometry,
  TOUCH,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clampPointToRadius, planSafeRoute, segmentIsClear } from './navigation.js';
import './style.css';

const planets = [
  {
    id: 'mercury', name: 'Mercury', category: 'THE BUILDER', subtitle: 'A little about me',
    description: 'I’m Anurag Sagar, an AI Automation Developer building practical systems and digital experiences that help businesses work smarter.',
    facts: ['B.Tech student in Artificial Intelligence & Machine Learning', 'AI/ML professional program — IIT Patna × Masai', 'Focused on real-world automation, intelligent agents, and 3D web experiences'],
    link: 'https://www.linkedin.com/in/anurag-sagar-83408538a', linkText: 'CONNECT ON LINKEDIN',
    note: 'PROFILE / ORIGIN', snippet: 'AI DEVELOPER · IIT PATNA × MASAI', color: '#a3a29b', radius: 0.28, orbit: 9, period: 0.241, eccentricity: 0.206, axialTilt: 0.03, rotationDays: 58.6, kind: 'rocky',
  },
  {
    id: 'venus', name: 'Venus', category: 'WHAT I BUILD', subtitle: 'Services',
    description: 'Thoughtful, custom-built digital systems designed to remove repetitive work, start better conversations, and convert attention into growth.',
    facts: ['AI automation — WhatsApp, email, forms, and internal workflows', 'Custom AI agents, smart assistants, and knowledge-based responses', 'Conversion-focused 3D websites, portfolios, and landing pages', 'Social media systems for content, engagement, and lead generation'],
    link: 'https://www.fiverr.com/s/2KjXGdV', linkText: 'EXPLORE SERVICES',
    note: 'AUTOMATION / WEB / SOCIAL', snippet: 'AI · WHATSAPP · 3D WEBSITES', color: '#e8d39e', radius: 0.39, orbit: 12.1, period: 0.615, eccentricity: 0.007, axialTilt: 177.4, rotationDays: 243, kind: 'cloud',
  },
  {
    id: 'earth', name: 'Earth', category: 'SELECTED WORK', subtitle: 'Projects & proof',
    description: 'Systems built for real workflows, plus selected examples of the outcomes and digital experiences I aim to create.',
    facts: ['WhatsApp AI agent: answers queries, retrieves information from documents, captures leads, and triggers purpose-based emails', 'BloomTech story: the existing portfolio reports a 60% ROI increase and 45% improvement in personalization', 'Trendify story: the existing portfolio reports 40% higher engagement and 30% more repeat purchases', 'Performance dashboards and tracking to surface useful, real-time insights'],
    link: 'https://www.fiverr.com/s/2KjXGdV', linkText: 'DISCUSS A PROJECT',
    note: 'CASE STUDIES / INSIGHTS', snippet: 'WHATSAPP AI AGENT · PROJECTS', color: '#287fca', radius: 0.43, orbit: 15, period: 1, eccentricity: 0.017, axialTilt: 23.4, rotationDays: 0.997, kind: 'earth',
    moons: [{ name: 'Moon', radius: 0.11, orbit: 0.78, color: '#c4c6c7', tilt: 0.12 }],
  },
  {
    id: 'mars', name: 'Mars', category: 'HOW IT WORKS', subtitle: 'The process',
    description: 'A clear path from understanding the problem to delivering something useful — with the details shaped around your business.',
    facts: ['01 — Discover your business goals, audience, and existing workflows', '02 — Map the right automation, growth strategy, or experience before building', '03 — Build, connect, test, and deliver a solution around your tools', 'Delivery estimates from the existing portfolio: 1–3 days for automation; 2–5 days for websites'],
    link: 'mailto:anuragsagar302006@gmail.com?subject=Let%E2%80%99s%20plan%20a%20project', linkText: 'START A CONVERSATION',
    note: 'DISCOVER / DESIGN / DELIVER', snippet: 'A CLEAR, PRACTICAL PROCESS', color: '#c95b36', radius: 0.34, orbit: 18.2, period: 1.881, eccentricity: 0.093, axialTilt: 25.2, rotationDays: 1.026, kind: 'rocky',
    moons: [
      { name: 'Phobos', radius: 0.07, orbit: 0.63, color: '#93877b', tilt: 0.08 },
      { name: 'Deimos', radius: 0.05, orbit: 0.88, color: '#b0a393', tilt: -0.13 },
    ],
  },
  {
    id: 'jupiter', name: 'Jupiter', category: 'WHY THESE SYSTEMS', subtitle: 'Built for impact',
    description: 'Useful systems should save time and make the next step easier — not add another complicated tool to your day.',
    facts: ['Business-first workflows: reply, qualify leads, send emails, and keep moving', 'Social systems turn content and DMs into real conversations', 'Custom agents answer questions using your business information', 'Clear setup, practical handoff, and solutions tailored to your stack'],
    link: 'mailto:anuragsagar302006@gmail.com?subject=Build%20a%20smarter%20system', linkText: 'BUILD SOMETHING SMARTER',
    note: 'LESS MANUAL WORK / MORE MOMENTUM', snippet: 'BUSINESS-FIRST SYSTEMS', color: '#d8b183', radius: 1.15, orbit: 23.5, period: 11.862, eccentricity: 0.049, axialTilt: 3.1, rotationDays: 0.414, kind: 'gas',
    moons: [
      { name: 'Io', radius: 0.12, orbit: 1.52, color: '#e5c968', tilt: 0.06 },
      { name: 'Europa', radius: 0.1, orbit: 1.92, color: '#cbbd9e', tilt: -0.08 },
      { name: 'Ganymede', radius: 0.16, orbit: 2.37, color: '#a99c87', tilt: 0.11 },
      { name: 'Callisto', radius: 0.14, orbit: 2.88, color: '#80776c', tilt: -0.04 },
    ],
  },
  {
    id: 'saturn', name: 'Saturn', category: 'FOUNDER LAUNCH PRICING', subtitle: 'Ways to work together',
    description: 'Starting prices and inclusions shown on the existing portfolio. Final scope and third-party platform costs should be confirmed for each project.',
    facts: ['AI automation — $105: WhatsApp AI chatbot, RAG-based responses, lead capture, email automation, and CRM/database integration', '3D website — $55: interactive site, portfolio or landing page, optional Spline elements, mobile-ready and SEO-conscious', 'Social media management — $130/month: two platforms, engagement, manual comment and DM handling, and a basic content calendar', 'The existing portfolio notes $10 every three months for APIs / n8n workspace on the automation offer'],
    link: 'mailto:anuragsagar302006@gmail.com?subject=Pricing%20and%20project%20scope', linkText: 'ASK ABOUT PRICING',
    note: 'SCOPE / TIMELINE / COST', snippet: '$105 AI · $55 WEB · $130/MO', color: '#dfcf99', radius: 0.73, orbit: 30, period: 29.457, eccentricity: 0.057, axialTilt: 26.7, rotationDays: 0.444, kind: 'gas', rings: true,
    moons: [
      { name: 'Enceladus', radius: 0.08, orbit: 1.18, color: '#e8e4d8', tilt: 0.14 },
      { name: 'Titan', radius: 0.14, orbit: 2.2, color: '#d3a365', tilt: -0.07 },
    ],
  },
  {
    id: 'uranus', name: 'Uranus', category: 'TOOLS & QUESTIONS', subtitle: 'A few useful details',
    description: 'From existing tools to timelines, here are the practical details people ask about before getting started.',
    facts: ['Integrations are planned around the tools and workflows you already use', 'No technical knowledge required — setup and delivery are handled end-to-end', 'Timelines vary by project; the existing portfolio lists 1–3 days for automation and 2–5 days for 3D websites', 'For social media management, the existing portfolio describes ongoing monthly support'],
    link: 'https://www.linkedin.com/in/anurag-sagar-83408538a?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app', linkText: 'ASK A QUESTION',
    note: 'INTEGRATIONS / FAQ', snippet: 'TOOLS · TIMELINES · FAQs', color: '#7bcbd1', radius: 0.66, orbit: 36.5, period: 84.017, eccentricity: 0.046, axialTilt: 97.8, rotationDays: 0.718, kind: 'ice',
    moons: [
      { name: 'Titania', radius: 0.09, orbit: 1.1, color: '#b5c5bf', tilt: 0.09 },
      { name: 'Oberon', radius: 0.08, orbit: 1.5, color: '#8fa29c', tilt: -0.1 },
    ],
  },
  {
    id: 'neptune', name: 'Neptune', category: 'YOUR NEXT MOVE', subtitle: 'Let’s build it together',
    description: 'Have a workflow to improve, a business to grow, or an idea for a distinctive web experience? Tell me what you’re working on.',
    facts: ['AI automation for repetitive tasks and business operations', '3D websites and portfolios that feel memorable and work beautifully', 'Social media systems built to grow attention into engagement', 'Based in India · Available for conversations about new projects'],
    link: 'mailto:anuragsagar302006@gmail.com', linkText: 'EMAIL ANURAG',
    note: 'ANURAGSAGAR302006@GMAIL.COM', snippet: 'HAVE A PROJECT IN MIND?', color: '#3155c5', radius: 0.64, orbit: 44, period: 164.8, eccentricity: 0.009, axialTilt: 28.3, rotationDays: 0.671, kind: 'ice',
    moons: [{ name: 'Triton', radius: 0.11, orbit: 1.45, color: '#d5c8bb', tilt: -0.22 }],
  },
];

const manualFlightBoundaryRadius = Math.max(...planets.map(planet => (
  planet.orbit + Math.max(
    planet.radius * (planet.rings ? 2.18 : 1),
    ...(planet.moons ?? []).map(moon => moon.orbit + moon.radius),
  )
))) + 4;

const canvas = document.querySelector('#solar-canvas');
const labelsRoot = document.querySelector('#planet-labels');
const dockRoot = document.querySelector('#planet-dock');
const panel = document.querySelector('#planet-panel');
const speedControl = document.querySelector('#speed-control');
const speedValue = document.querySelector('#speed-value');
const pauseButton = document.querySelector('#pause-button');
const pilotModeButton = document.querySelector('#pilot-mode-button');
const manualControls = document.querySelector('#manual-flight-controls');
const manualSpeedReadout = document.querySelector('#manual-speed-readout');
const manualSpeedMeterFill = document.querySelector('#manual-speed-meter-fill');
const manualRangeReadout = document.querySelector('#manual-range-readout');
const manualBoostButton = document.querySelector('#manual-boost');
const main = document.querySelector('main');
const cockpitUi = document.querySelector('#cockpit-ui');
const flightCameraToggle = document.querySelector('#flight-camera-toggle');
const cockpitDestination = document.querySelector('#cockpit-destination');
const cockpitApproach = document.querySelector('#cockpit-approach');
const cockpitIdentProgress = document.querySelector('.cockpit-flight-track');
const flightSystemLabel = document.querySelector('#flight-system-label');
const flightVectorReadout = document.querySelector('#flight-vector-readout');
const driveStatusReadout = document.querySelector('#drive-status-readout');
const flightControlReadout = document.querySelector('#flight-control-readout');
const planetApproachFlare = document.querySelector('#planet-approach-flare');
const sceneTransition = document.querySelector('#scene-transition');
const labelElements = new Map();
const dockElements = new Map();
const planetMeshes = new Map();
const planetGroups = new Map();
const planetAssetPaths = {
  venus: '/assets/planet-models/venus.glb',
  earth: '/assets/planet-models/earth.glb',
  jupiter: '/assets/planet-models/jupiter.glb',
  saturn: '/assets/planet-models/saturn.glb',
  neptune: '/assets/planet-models/neptune.glb',
};
const planetModelLoads = new Map();
const loadedPlanetModels = new Set();
const moonMeshes = [];
const moonOrbits = [];
const planetSpins = [];
const raycaster = new Raycaster();
const pointer = new Vector2();
const timer = new Timer();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scene = new Scene();
scene.background = new Color('#05070c');
scene.fog = new FogExp2('#05070c', 0.0042);

function getOverviewCameraDistance() {
  return window.innerWidth < 760 ? 200 : 120;
}

const camera = new PerspectiveCamera(window.innerWidth < 760 ? 54 : 42, window.innerWidth / window.innerHeight, 0.1, 450);
camera.position.set(0, 0, getOverviewCameraDistance());
const cockpitShipPosition = new Vector3();
const cockpitShipQuaternion = new Quaternion();
const cockpitEyeOffset = new Vector3();
const cockpitForward = new Vector3();
const cockpitUp = new Vector3();
const cockpitLookTarget = new Vector3();
const exteriorShipPosition = new Vector3();
const exteriorShipQuaternion = new Quaternion();
const exteriorForward = new Vector3();
const exteriorRight = new Vector3();
const exteriorCameraGoal = new Vector3();
const exteriorLookTarget = new Vector3();
const exteriorPlanetPosition = new Vector3();
const exteriorOutward = new Vector3();
const arrivalCameraOffsetDirection = new Vector3();
const exteriorUp = new Vector3(0, 0, 1);
const holdTargetPosition = new Vector3();
const holdShipPosition = new Vector3();
const holdDirection = new Vector3();
const flightTargetShift = new Vector3();
const cameraClearanceCenter = new Vector3();
const cameraClearanceDirection = new Vector3();
const manualSteeringInput = new Vector2();
const manualThrustInput = new Vector2();
const manualVelocity = new Vector3();
const manualForward = new Vector3();
const manualProposedPosition = new Vector3();
const manualBoundaryNormal = new Vector3();

const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.enablePan = true;
controls.screenSpacePanning = true;
controls.minDistance = 3.4;
controls.maxDistance = 260;
controls.minPolarAngle = 0.01;
controls.maxPolarAngle = Math.PI - 0.01;
controls.minAzimuthAngle = -Infinity;
controls.maxAzimuthAngle = Infinity;
controls.rotateSpeed = 0.62;
controls.panSpeed = 0.8;
controls.zoomSpeed = 0.85;
controls.mouseButtons.LEFT = MOUSE.PAN;
controls.mouseButtons.MIDDLE = MOUSE.DOLLY;
controls.mouseButtons.RIGHT = MOUSE.ROTATE;
controls.touches.ONE = TOUCH.PAN;
controls.touches.TWO = TOUCH.DOLLY_PAN;

scene.add(new AmbientLight(0x8795bf, 1.6));
const sunLight = new PointLight(0xffd49b, 190, 100, 1.15);

const system = new Group();
system.position.x = window.innerWidth > 1300 ? 7 : window.innerWidth > 760 ? 4 : 0;
system.position.y = window.innerWidth < 760 ? -5.5 : 0;
scene.add(system);
controls.target.copy(system.position);
camera.position.set(
  system.position.x,
  system.position.y,
  system.position.z + getOverviewCameraDistance(),
);
camera.lookAt(system.position);
sunLight.position.copy(system.position);
scene.add(sunLight);

const sunRadius = 5.8;
const overviewShipPosition = new Vector3(0, -8.5, 8);
const sun = new Mesh(
  new SphereGeometry(sunRadius, 32, 24),
  new MeshBasicMaterial({ color: 0xffd58f, colorWrite: false, toneMapped: false, depthWrite: false }),
);
sun.position.set(0, 0, 0);
sun.userData.kind = 'sun';
system.add(sun);
let sunVisual = null;

const corona = new Mesh(
  new SphereGeometry(sunRadius * 1.12, 48, 32),
  new MeshBasicMaterial({ color: 0xf2a958, transparent: true, opacity: 0.13, side: BackSide, blending: AdditiveBlending, depthWrite: false }),
);
system.add(corona);

const sunGlowCanvas = document.createElement('canvas');
sunGlowCanvas.width = sunGlowCanvas.height = 256;
const glowContext = sunGlowCanvas.getContext('2d');
const glowGradient = glowContext.createRadialGradient(128, 128, 4, 128, 128, 126);
glowGradient.addColorStop(0, 'rgba(255, 202, 119, .55)');
glowGradient.addColorStop(0.24, 'rgba(236, 155, 74, .19)');
glowGradient.addColorStop(1, 'rgba(236, 155, 74, 0)');
glowContext.fillStyle = glowGradient;
glowContext.fillRect(0, 0, 256, 256);
const sunGlow = new Sprite(new SpriteMaterial({ map: new CanvasTexture(sunGlowCanvas), transparent: true, blending: AdditiveBlending, depthWrite: false }));
sunGlow.scale.set(10.5, 10.5, 1);
system.add(sunGlow);

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function hashNoise(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x, y, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = MathUtils.lerp(hashNoise(x0, y0, seed), hashNoise(x0 + 1, y0, seed), sx);
  const b = MathUtils.lerp(hashNoise(x0, y0 + 1, seed), hashNoise(x0 + 1, y0 + 1, seed), sx);
  return MathUtils.lerp(a, b, sy);
}

function makeSurfaceTexture(planet, seed) {
  const width = 1024, height = 512;
  const palettes = {
    mercury: ['#555550', '#92918c', '#b7b3aa', '#d0c8b7'],
    venus: ['#a78e63', '#ddc58c', '#f2e3b2', '#fff4d8'],
    earth: ['#10345d', '#287fca', '#4d9a64', '#f3f4e9'],
    mars: ['#612c1e', '#b85032', '#dc8050', '#f2b17f'],
    jupiter: ['#70412c', '#c78653', '#e1b581', '#f3ddbf'],
    saturn: ['#a69568', '#d8c784', '#f1e5b3', '#fff4d2'],
    uranus: ['#327d91', '#73b8c2', '#a4d5d4', '#d7efea'],
    neptune: ['#172963', '#2e53b7', '#4d79df', '#afc6f4'],
  };
  const [shadow, base, highlight, cloud] = palettes[planet.id].map(color => new Color(color));
  const land = new Color('#447547');
  const pixels = new Uint8ClampedArray(width * height * 4);
  const color = new Color();
  const storm = new Color('#ad513c');
  const toSrgb = value => value <= 0.0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;

  for (let y = 0; y < height; y++) {
    const latitude = Math.abs(y / height - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width, v = y / height;
      const broad = valueNoise(u * 7, v * 5, seed);
      const detail = valueNoise(u * 24, v * 17, seed + 2);
      const fine = valueNoise(u * 58, v * 39, seed + 5);
      const terrain = broad * 0.66 + detail * 0.25 + fine * 0.09;

      if (planet.kind === 'gas') {
        const band = Math.sin((v * 26 + broad * 0.42 + detail * 0.12) * Math.PI);
        color.copy(band > 0.35 ? highlight : band < -0.4 ? shadow : base);
        color.lerp(cloud, Math.max(0, fine - 0.75) * 0.36);
        if (planet.id === 'jupiter' && Math.hypot((u - 0.69) * 1.6, (v - 0.58) * 3.4) < 0.085) color.lerp(storm, 0.76);
      } else if (planet.kind === 'earth') {
        if (terrain > 0.54) color.copy(terrain > 0.72 ? highlight : land);
        else color.copy(shadow).lerp(base, terrain * 0.42);
        if (latitude > 0.82) color.lerp(cloud, Math.min(0.92, (latitude - 0.82) * 5));
        if (fine > 0.79) color.lerp(cloud, Math.min(0.55, (fine - 0.79) * 2.1));
      } else if (planet.kind === 'ice') {
        const band = Math.sin((v * 18 + broad * 0.35) * Math.PI);
        color.copy(band > 0.3 ? highlight : band < -0.42 ? shadow : base);
        color.lerp(cloud, Math.max(0, fine - 0.77) * 0.28 + latitude * 0.08);
      } else if (planet.kind === 'cloud') {
        const band = Math.sin((v * 17 + broad * 0.7 + detail * 0.2) * Math.PI);
        color.copy(band > 0.08 ? highlight : base);
        color.lerp(cloud, Math.max(0, fine - 0.67) * 0.24);
      } else {
        color.copy(terrain > 0.57 ? highlight : terrain < 0.35 ? shadow : base);
        color.lerp(base, detail * 0.16);
      }

      const index = (y * width + x) * 4;
      pixels[index] = Math.round(toSrgb(color.r) * 255);
      pixels[index + 1] = Math.round(toSrgb(color.g) * 255);
      pixels[index + 2] = Math.round(toSrgb(color.b) * 255);
      pixels[index + 3] = 255;
    }
  }

  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  const context = surface.getContext('2d');
  context.putImageData(new ImageData(pixels, width, height), 0, 0);

  if (planet.kind === 'rocky') {
    const random = seededRandom(seed + 31);
    for (let index = 0; index < 180; index++) {
      const x = random() * width;
      const y = random() * height;
      const radius = 1.5 + random() * 5.5;
      const crater = context.createRadialGradient(x - radius * 0.2, y - radius * 0.2, radius * 0.1, x, y, radius);
      crater.addColorStop(0, 'rgba(24, 22, 20, .04)');
      crater.addColorStop(0.66, 'rgba(34, 28, 23, .12)');
      crater.addColorStop(0.82, 'rgba(34, 28, 23, .38)');
      crater.addColorStop(0.91, 'rgba(255, 222, 186, .24)');
      crater.addColorStop(1, 'rgba(30, 25, 22, 0)');
      context.fillStyle = crater;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  const texture = new CanvasTexture(surface);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function makeCloudTexture(seed, coverage) {
  const width = 512, height = 256;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width, v = y / height;
      const cloudMass = valueNoise(u * 8, v * 6, seed) * 0.72 + valueNoise(u * 22, v * 17, seed + 5) * 0.28;
      const alpha = Math.round(MathUtils.clamp((cloudMass - coverage) * 4.2, 0, 0.8) * 255);
      const index = (y * width + x) * 4;
      pixels[index] = pixels[index + 1] = pixels[index + 2] = 255;
      pixels[index + 3] = alpha;
    }
  }
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  surface.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
  const texture = new CanvasTexture(surface);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

const pointSpriteCanvas = document.createElement('canvas');
pointSpriteCanvas.width = pointSpriteCanvas.height = 32;
const pointSpriteContext = pointSpriteCanvas.getContext('2d');
const pointSpriteGradient = pointSpriteContext.createRadialGradient(16, 16, 0, 16, 16, 16);
pointSpriteGradient.addColorStop(0, 'rgba(255,255,255,1)');
pointSpriteGradient.addColorStop(0.24, 'rgba(255,255,255,.82)');
pointSpriteGradient.addColorStop(0.62, 'rgba(255,255,255,.18)');
pointSpriteGradient.addColorStop(1, 'rgba(255,255,255,0)');
pointSpriteContext.fillStyle = pointSpriteGradient;
pointSpriteContext.fillRect(0, 0, 32, 32);
const pointSpriteTexture = new CanvasTexture(pointSpriteCanvas);

function addStars() {
  const random = seededRandom(42);
  const layers = [
    { size: 0.075, opacity: 0.62, positions: [], colors: [] },
    { size: 0.13, opacity: 0.74, positions: [], colors: [] },
    { size: 0.22, opacity: 0.88, positions: [], colors: [] },
  ];
  for (let index = 0; index < 4800; index++) {
    const radius = 75 + random() * 145;
    const angle = random() * Math.PI * 2;
    const vertical = random() * 2 - 1;
    const planarRadius = Math.sqrt(1 - vertical * vertical) * radius;
    const layer = layers[random() > 0.986 ? 2 : random() > 0.76 ? 1 : 0];
    layer.positions.push(Math.cos(angle) * planarRadius, vertical * radius, Math.sin(angle) * planarRadius);
    const warmth = random();
    const color = new Color(warmth > 0.87 ? '#f0c99a' : warmth > 0.52 ? '#aabbdc' : '#dfe4ee');
    layer.colors.push(color.r, color.g, color.b);
  }
  layers.forEach(({ size, opacity, positions, colors }) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    const material = new PointsMaterial({
      map: pointSpriteTexture,
      alphaTest: 0.035,
      size,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    scene.add(new Points(geometry, material));
  });
}

function addNebulae() {
  const clouds = [
    { position: [-38, 21, -34], scale: [50, 34], color: '#889edb' },
    { position: [34, 24, -58], scale: [56, 38], color: '#c47cbd' },
    { position: [-24, -25, -62], scale: [46, 32], color: '#7cceca' },
  ];
  clouds.forEach(({ position, scale, color }) => {
    const cloud = new Sprite(new SpriteMaterial({
      map: sunGlow.material.map,
      color,
      transparent: true,
      opacity: 0.2,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }));
    cloud.position.set(...position);
    cloud.scale.set(scale[0], scale[1], 1);
    cloud.renderOrder = -1;
    scene.add(cloud);
  });
}

function addOrbit(radius, eccentricity, index) {
  const curve = new EllipseCurve(0, 0, radius, radius * (1 - eccentricity * 0.36), 0, Math.PI * 2, false, 0);
  const points = curve.getPoints(240).map(point => new Vector3(point.x, point.y, -0.08));
  const geometry = new BufferGeometry().setFromPoints(points);
  const material = new LineBasicMaterial({ color: index === 2 ? 0x8797a8 : 0x727d91, transparent: true, opacity: index === 2 ? 0.28 : 0.17 });
  const orbit = new LineLoop(geometry, material);
  system.add(orbit);
  return orbit;
}

function addMoons(planet, group) {
  (planet.moons ?? []).forEach((moon, index) => {
    const orbitGroup = new Group();
    orbitGroup.rotation.x = moon.tilt;
    orbitGroup.rotation.y = moon.tilt * 0.35;

    const orbitPoints = [];
    for (let point = 0; point < 96; point++) {
      const angle = point / 96 * Math.PI * 2;
      orbitPoints.push(new Vector3(Math.cos(angle) * moon.orbit, Math.sin(angle) * moon.orbit * 0.94, 0));
    }
    const orbitGeometry = new BufferGeometry().setFromPoints(orbitPoints);
    const orbitLine = new LineLoop(
      orbitGeometry,
      new LineBasicMaterial({ color: moon.color, transparent: true, opacity: 0.22, depthWrite: false }),
    );
    orbitGroup.add(orbitLine);

    const mesh = new Mesh(
      new SphereGeometry(moon.radius, 32, 24),
      new MeshStandardMaterial({
        color: moon.color,
        roughness: 0.96,
        emissive: moon.color,
        emissiveIntensity: 0.08,
      }),
    );
    mesh.userData.planetId = planet.id;
    mesh.userData.moonName = moon.name;
    orbitGroup.add(mesh);
    group.add(orbitGroup);
    moonMeshes.push(mesh);
    const moonOrbit = {
      mesh,
      radius: moon.orbit,
      angle: index * 1.7 + planet.orbit,
      speed: 0.012 / Math.pow(moon.orbit, 1.5),
    };
    mesh.position.set(Math.cos(moonOrbit.angle) * moonOrbit.radius, Math.sin(moonOrbit.angle) * moonOrbit.radius, 0);
    moonOrbits.push(moonOrbit);
  });
}

function createProceduralPlanetSurface(planet, index) {
  const material = new MeshStandardMaterial({
    map: makeSurfaceTexture(planet, index + 10),
    roughness: planet.kind === 'gas' ? 0.94 : 0.83,
    metalness: 0,
    emissive: new Color(planet.color),
    emissiveIntensity: 0.1,
  });
  const mesh = new Mesh(new SphereGeometry(planet.radius, 128, 96), material);
  mesh.rotation.x = MathUtils.degToRad(planet.axialTilt);
  mesh.userData.planetId = planet.id;
  if (planet.kind === 'earth' || planet.kind === 'cloud') {
    const clouds = new Mesh(
      new SphereGeometry(planet.radius * 1.012, 96, 64),
      new MeshStandardMaterial({
        map: makeCloudTexture(index + 73, planet.kind === 'earth' ? 0.57 : 0.46),
        color: '#ffffff',
        transparent: true,
        opacity: planet.kind === 'earth' ? 0.48 : 0.72,
        depthWrite: false,
        roughness: 1,
      }),
    );
    mesh.add(clouds);
  }
  return mesh;
}

function createPlanetPickTarget(planet) {
  const mesh = new Mesh(
    new SphereGeometry(planet.radius, 24, 16),
    new MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  );
  mesh.rotation.x = MathUtils.degToRad(planet.axialTilt);
  mesh.userData.planetId = planet.id;
  return mesh;
}

function addPlanet(planet, index) {
  const group = new Group();
  const mesh = planetAssetPaths[planet.id]
    ? createPlanetPickTarget(planet)
    : createProceduralPlanetSurface(planet, index);
  group.add(mesh);
  planetSpins.push({ mesh, rotationTarget: mesh, rotationDays: planet.rotationDays });

  if (planet.rings && !planetAssetPaths[planet.id]) {
    const ring = new Mesh(
      new RingGeometry(planet.radius * 1.32, planet.radius * 2.18, 192),
      new MeshBasicMaterial({ color: '#e5d6ad', side: DoubleSide, transparent: true, opacity: 0.58, depthWrite: false }),
    );
    ring.rotation.x = 0.29;
    ring.rotation.y = -0.12;
    ring.userData.proceduralRing = true;
    group.add(ring);
    const ringInner = new Mesh(
      new RingGeometry(planet.radius * 1.22, planet.radius * 1.34, 192),
      new MeshBasicMaterial({ color: '#a18c5a', side: DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }),
    );
    ringInner.rotation.copy(ring.rotation);
    ringInner.userData.proceduralRing = true;
    group.add(ringInner);
  }

  const atmosphere = new Mesh(
    new SphereGeometry(planet.radius * 1.035, 96, 64),
    new MeshBasicMaterial({ color: planet.color, transparent: true, opacity: 0.09, side: BackSide, blending: AdditiveBlending, depthWrite: false }),
  );
  group.add(atmosphere);
  addMoons(planet, group);
  system.add(group);
  planetMeshes.set(planet.id, mesh);
  planetGroups.set(planet.id, group);
  addOrbit(planet.orbit, planet.eccentricity, index);
}

addStars();
addNebulae();
planets.forEach(addPlanet);

let gltfLoaderPromise;
function getGltfLoader() {
  if (!gltfLoaderPromise) {
    gltfLoaderPromise = import('three/addons/loaders/GLTFLoader.js')
      .then(({ GLTFLoader }) => new GLTFLoader());
  }
  return gltfLoaderPromise;
}

function disposeObjectTree(root) {
  root.traverse(object => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        for (const key of ['map', 'alphaMap', 'aoMap', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap']) {
          material[key]?.dispose();
        }
        material.dispose();
      }
    }
  });
}

async function loadPlanetModelAsset(planetId, path) {
  const planet = planets.find(item => item.id === planetId);
  const loader = await getGltfLoader();
  const gltf = await loader.loadAsync(path);
  const model = gltf.scene;
  model.rotation.x = Math.PI / 2;
  model.updateMatrixWorld(true);

  const meshes = [];
  model.traverse(object => {
    if (!object.isMesh) return;
    object.geometry.computeBoundingBox();
    const bounds = new Box3().setFromObject(object);
    const size = bounds.getSize(new Vector3());
    const dimensions = [size.x, size.y, size.z].sort((a, b) => a - b);
    if (dimensions[0] > 0 && dimensions[2] / dimensions[0] < 1.65) {
      meshes.push({ object, bounds, volume: size.x * size.y * size.z });
    }
  });
  const body = meshes.sort((a, b) => b.volume - a.volume)[0];
  if (!body) throw new Error(`No spherical surface mesh found in ${path}.`);

  const bodySize = body.bounds.getSize(new Vector3());
  const bodyRadius = Math.max(bodySize.x, bodySize.y, bodySize.z) * 0.5;
  model.position.sub(body.bounds.getCenter(new Vector3()));
  model.scale.setScalar(planet.radius / bodyRadius);
  model.updateMatrixWorld(true);
  const ringMeshes = [];
  model.traverse(object => {
    if (!object.isMesh || object === body.object) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    if (object.name.toLowerCase().includes('ring') || materials.some(material => material?.name.toLowerCase().includes('ring'))) {
      ringMeshes.push(object);
    }
  });

  const visual = new Group();
  visual.userData.planetId = planetId;
  visual.rotation.x = MathUtils.degToRad(planet.axialTilt);
  const spinTarget = new Group();
  spinTarget.userData.planetId = planetId;
  spinTarget.add(model);
  visual.add(spinTarget);
  const group = planetGroups.get(planetId);
  const previousMesh = planetMeshes.get(planetId);
  const previousSpin = planetSpins.find(item => item.mesh === previousMesh);
  group.remove(previousMesh);
  disposeObjectTree(previousMesh);
  group.children.filter(child => child.userData.proceduralRing).forEach(ring => {
    group.remove(ring);
    disposeObjectTree(ring);
  });
  group.add(visual);
  if (ringMeshes.length) {
    const ringVisual = new Group();
    ringVisual.rotation.x = MathUtils.degToRad(planet.axialTilt);
    group.add(ringVisual);
    group.updateMatrixWorld(true);
    ringMeshes.forEach(ring => ringVisual.attach(ring));
  }

  body.object.userData.planetId = planetId;
  body.object.castShadow = false;
  body.object.receiveShadow = false;
  body.object.traverse(child => {
    if (!child.isMesh) return;
    child.castShadow = false;
    child.receiveShadow = false;
    for (const material of Array.isArray(child.material) ? child.material : [child.material]) {
      if (material.map) material.map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    }
  });
  planetMeshes.set(planetId, body.object);
  if (previousSpin) {
    previousSpin.mesh = visual;
    previousSpin.rotationTarget = spinTarget;
  }
}

function loadPlanetModel(planetId, path) {
  if (loadedPlanetModels.has(planetId)) return Promise.resolve();
  if (planetModelLoads.has(planetId)) return planetModelLoads.get(planetId);
  const load = loadPlanetModelAsset(planetId, path)
    .then(() => loadedPlanetModels.add(planetId))
    .catch(error => {
      console.error(`Failed to load the ${planetId} GLB model; the planet remains selectable but is not rendered.`, error);
    })
    .finally(() => planetModelLoads.delete(planetId));
  planetModelLoads.set(planetId, load);
  return load;
}

function loadPlanetModels() {
  Object.entries(planetAssetPaths).forEach(([planetId, path]) => {
    void loadPlanetModel(planetId, path);
  });
}

let sunAssetPromise;
function loadSunAsset() {
  if (!sunAssetPromise) {
    sunAssetPromise = getGltfLoader()
      .then(loader => loader.loadAsync('/assets/sun-and-flares.runtime.glb'))
      .then(gltf => {
        const model = gltf.scene;
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);
        const meshes = [];
        model.traverse(object => {
          if (object.isMesh) meshes.push(object);
        });
        const surface = meshes.find(mesh =>
          (Array.isArray(mesh.material) ? mesh.material : [mesh.material])
            .some(material => material.name.toLowerCase().includes('sun_inner')),
        );
        if (!surface) throw new Error('The Sun model has no sun_inner surface mesh.');
        const bounds = new Box3().setFromObject(surface);
        const size = bounds.getSize(new Vector3());
        const radius = Math.max(size.x, size.y, size.z) * 0.5;
        model.position.sub(bounds.getCenter(new Vector3()));
        model.scale.setScalar(sunRadius / radius);
        model.traverse(object => {
          if (object.isMesh) {
            object.userData.kind = 'sun';
            object.castShadow = false;
            object.receiveShadow = false;
          }
        });
        system.add(model);
        sunVisual = model;
        sun.geometry.dispose();
        sun.geometry = new SphereGeometry(sunRadius, 16, 12);
        return model;
      });
  }
  return sunAssetPromise;
}

function createSpaceship() {
  const ship = new Group();
  ship.userData.collisionRadius = 0.19;
  ship.userData.dimensions = new Vector3(0.0525, 0.365, 0.055);
  ship.userData.flames = [];
  for (const side of [-1, 1]) {
    const flame = new Sprite(new SpriteMaterial({
      map: sunGlow.material.map,
      color: side < 0 ? '#ff915a' : '#9beeff',
      transparent: true,
      opacity: 0.68,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }));
    flame.position.set(side * 0.0125, -0.2125, 0);
    flame.scale.set(0.0625, 0.225, 1);
    ship.add(flame);
    ship.userData.flames.push(flame);
  }
  const engineLight = new PointLight(0x64dcff, 0.55, 1.5, 2);
  engineLight.position.set(0, -0.1875, 0);
  ship.add(engineLight);
  ship.userData.engineLight = engineLight;
  ship.position.copy(overviewShipPosition);
  system.add(ship);
  return ship;
}

const ship = createSpaceship();
let spaceshipAssetPromise;
function loadSpaceshipAsset() {
  if (!spaceshipAssetPromise) {
    spaceshipAssetPromise = getGltfLoader()
      .then(loader => loader.loadAsync('/assets/spaceship.runtime.glb'))
      .then(gltf => {
        const model = gltf.scene;
        const modelScale = 0.025;
        model.rotation.x = Math.PI / 2;
        model.updateMatrixWorld(true);
        const bounds = new Box3().setFromObject(model);
        const size = bounds.getSize(new Vector3());
        const center = bounds.getCenter(new Vector3());
        model.scale.setScalar(modelScale);
        model.position.copy(center).multiplyScalar(-modelScale);
        model.traverse(object => {
          if (object.isMesh) {
            object.castShadow = false;
            object.receiveShadow = false;
          }
        });
        ship.add(model);
        ship.userData.dimensions = size.multiplyScalar(modelScale);
        ship.userData.collisionRadius = ship.userData.dimensions.length() * 0.5;
        return model;
      });
  }
  return spaceshipAssetPromise;
}

let cockpitAssetPromise;
let cockpitAssetRoot = null;
function createCockpit() {
  const cockpit = new Group();
  const approachRings = [];
  for (let index = 0; index < 3; index++) {
    const ring = new Mesh(
      new TorusGeometry(0.34 + index * 0.1, 0.0025, 6, 72),
      new MeshBasicMaterial({ color: index === 1 ? '#f2c27e' : '#83eaff', transparent: true, opacity: 0, blending: AdditiveBlending, depthTest: false, depthWrite: false }),
    );
    ring.position.z = -1.12 - index * 0.015;
    ring.renderOrder = 26;
    ring.visible = false;
    cockpit.add(ring);
    approachRings.push(ring);
  }
  cockpit.userData.approachRings = approachRings;
  cockpit.visible = false;
  camera.add(cockpit);
  scene.add(camera);
  return cockpit;
}

const cockpitRig = createCockpit();

function loadCockpitAsset() {
  if (!cockpitAssetPromise) {
    cockpitAssetPromise = loadSpaceshipAsset()
      .then(sourceModel => {
        const model = sourceModel.clone(true);
        const cockpitMaterials = [
          'detail_black', 'redbutton', 'canopy', 'cockpit', 'base_grey',
          'console', 'detail_shinymetal', 'detail_whiteplastic',
          'largeredlight', 'redlight_small', 'scope', 'screen', 'glass',
        ];
        const cockpitBounds = new Box3();
        model.scale.setScalar(0.7);
        model.position.set(0, 0, 0);
        model.updateMatrixWorld(true);
        model.traverse(object => {
          if (!object.isMesh) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          const isCockpitPart = materials.some(material =>
            cockpitMaterials.some(name => material?.name.toLowerCase().includes(name)),
          );
          object.visible = isCockpitPart;
          if (isCockpitPart) {
            object.castShadow = false;
            object.receiveShadow = false;
            cockpitBounds.expandByObject(object);
          }
        });
        if (cockpitBounds.isEmpty()) throw new Error('The downloaded spacecraft has no cockpit interior meshes.');
        const cockpitCenter = cockpitBounds.getCenter(new Vector3())
          .applyQuaternion(model.quaternion.clone().invert())
          .divideScalar(model.scale.x);
        model.position.sub(cockpitCenter);
        model.updateMatrixWorld(true);
        const view = new Group();
        view.rotation.x = -Math.PI / 2;
        view.position.x = window.innerWidth < 760 ? 0.28 : 0;
        view.add(model);
        cockpitAssetRoot = view;
        cockpitRig.add(view);
        return view;
      })
      .catch(error => {
        console.error('Failed to prepare the downloaded spacecraft cockpit.', error);
        return null;
      });
  }
  return cockpitAssetPromise;
}

function buildPlanetNavigation() {
  planets.forEach((planet, index) => {
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'planet-label';
    label.style.setProperty('--planet-color', planet.color);
    const heading = document.createElement('span');
    heading.className = 'planet-label-heading';
    const indexText = document.createElement('span');
    indexText.className = 'planet-label-index';
    indexText.textContent = String(index + 1).padStart(2, '0');
    const name = document.createElement('span');
    name.className = 'planet-label-name';
    name.textContent = planet.name.toUpperCase();
    heading.append(indexText, name);
    const snippet = document.createElement('span');
    snippet.className = 'planet-label-snippet';
    snippet.textContent = planet.snippet;
    label.append(heading, snippet);
    label.setAttribute('aria-label', `Fly to ${planet.name} in the cockpit: ${planet.subtitle}`);
    label.addEventListener('click', () => selectPlanet(planet.id, true, true));
    labelsRoot.append(label);
    labelElements.set(planet.id, label);

    const dockButton = document.createElement('button');
    dockButton.type = 'button';
    dockButton.style.setProperty('--planet-color', planet.color);
    dockButton.innerHTML = `<span aria-hidden="true"></span>${planet.name.toUpperCase()}`;
    dockButton.setAttribute('aria-label', `Fly to ${planet.name} and open ${planet.subtitle}`);
    dockButton.addEventListener('click', () => selectPlanet(planet.id, true, true));
    dockButton.dataset.index = String(index + 1);
    dockRoot.append(dockButton);
    dockElements.set(planet.id, dockButton);
  });
}

buildPlanetNavigation();

let simulationSpeed = Number(speedControl.value);
let simulationTime = 0;
let simulationPaused = reducedMotion;
let selectedId = null;
let hoveredPlanetId = null;
let focusAnimation = null;
let shipFlight = null;
let orbitalHold = null;
let returnTransition = null;
let flightRequestId = 0;
let cockpitMode = false;
let manualPilotMode = false;
let manualPilotLoading = false;
let manualPilotRequestId = 0;
let manualNavigationScenery = null;
let manualCollisionNotice = false;
let manualBoundaryNotice = false;
let manualBoostActive = false;
let exteriorCameraOverride = false;
let journeyCameraState = 'overview';
let journeySequence = 0;
let arrivalCameraPhase = 0;
let planetApproachTimer;
let toastTimer;
let isDragging = false;
let downPoint = null;
let labelBounds = labelsRoot.getBoundingClientRect();
let labelAvoidRects = [];
const flightProgress = document.querySelector('#flight-progress');
const manualKeys = new Set();
const manualKeyCodes = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight']);

function updateFlightCameraToggle() {
  flightCameraToggle.textContent = exteriorCameraOverride ? 'AUTO CAMERA' : 'EXTERIOR VIEW';
  flightCameraToggle.setAttribute(
    'aria-label',
    exteriorCameraOverride ? 'Use automatic flight camera' : 'Keep the exterior spacecraft camera during flight',
  );
  flightCameraToggle.setAttribute('aria-pressed', String(exteriorCameraOverride));
}

updateFlightCameraToggle();

function updatePilotModeButton() {
  pilotModeButton.disabled = manualPilotLoading;
  pilotModeButton.textContent = manualPilotLoading ? 'LOADING SHIP' : manualPilotMode ? 'EXIT PILOT' : 'PILOT SHIP';
  pilotModeButton.setAttribute('aria-label', manualPilotLoading
    ? 'Loading the spaceship'
    : manualPilotMode ? 'Exit manual spaceship pilot mode' : 'Enter manual spaceship pilot mode');
  pilotModeButton.setAttribute('aria-pressed', String(manualPilotMode));
}

function cancelManualPilotLoad() {
  if (!manualPilotLoading) return;
  manualPilotLoading = false;
  manualPilotRequestId += 1;
  updatePilotModeButton();
}

updatePilotModeButton();

function bindVirtualStick(id, axes) {
  const stick = document.querySelector(`#${id}`);
  const knob = stick.querySelector('.stick-knob');
  let activePointerId = null;

  const reset = () => {
    activePointerId = null;
    axes.set(0, 0);
    knob.style.transform = 'translate(-50%, -50%)';
    stick.classList.remove('is-active');
  };

  const update = event => {
    const bounds = stick.getBoundingClientRect();
    const travel = Math.max(1, (Math.min(bounds.width, bounds.height) - knob.offsetWidth) / 2 - 5);
    let x = (event.clientX - (bounds.left + bounds.width / 2)) / travel;
    let y = (event.clientY - (bounds.top + bounds.height / 2)) / travel;
    const magnitude = Math.hypot(x, y);
    if (magnitude > 1) {
      x /= magnitude;
      y /= magnitude;
    }
    axes.set(x, y);
    knob.style.transform = `translate(calc(-50% + ${x * travel}px), calc(-50% + ${y * travel}px))`;
  };

  stick.addEventListener('pointerdown', event => {
    event.preventDefault();
    activePointerId = event.pointerId;
    stick.setPointerCapture(event.pointerId);
    stick.classList.add('is-active');
    update(event);
  });
  stick.addEventListener('pointermove', event => {
    if (activePointerId === event.pointerId) update(event);
  });
  const release = event => {
    if (activePointerId !== event.pointerId) return;
    reset();
  };
  stick.addEventListener('pointerup', release);
  stick.addEventListener('pointercancel', release);
  stick.addEventListener('lostpointercapture', reset);
  return reset;
}

const resetSteeringStick = bindVirtualStick('steering-stick', manualSteeringInput);
const resetThrustStick = bindVirtualStick('thrust-stick', manualThrustInput);

function resetManualControls() {
  manualSteeringInput.set(0, 0);
  manualThrustInput.set(0, 0);
  manualVelocity.set(0, 0, 0);
  manualKeys.clear();
  manualBoundaryNotice = false;
  setManualBoost(false);
  resetSteeringStick();
  resetThrustStick();
}

function setManualBoost(active) {
  manualBoostActive = active;
  manualBoostButton.setAttribute('aria-pressed', String(active));
  manualBoostButton.textContent = active ? 'BOOST ACTIVE' : 'BOOST';
}

controls.addEventListener('start', () => {
  focusAnimation = null;
});
flightCameraToggle.addEventListener('click', () => {
  exteriorCameraOverride = !exteriorCameraOverride;
  updateFlightCameraToggle();
});
pilotModeButton.addEventListener('click', () => {
  if (manualPilotMode) returnToSystemView();
  else void enterManualPilotMode();
});
manualBoostButton.addEventListener('click', () => setManualBoost(!manualBoostActive));
document.querySelector('#manual-brake').addEventListener('click', () => manualVelocity.set(0, 0, 0));
canvas.addEventListener('contextmenu', event => event.preventDefault());

function refreshLabelBounds() {
  labelBounds = labelsRoot.getBoundingClientRect();
  labelAvoidRects = ['.identity-rail', '.control-dock']
    .map(selector => document.querySelector(selector).getBoundingClientRect());
}

refreshLabelBounds();

function setHoveredPlanet(id) {
  if (hoveredPlanetId === id) return;
  if (hoveredPlanetId) {
    labelElements.get(hoveredPlanetId).classList.remove('is-hovered');
    dockElements.get(hoveredPlanetId).classList.remove('is-hovered');
    setPlanetEmissive(planetMeshes.get(hoveredPlanetId), 0.1);
  }
  hoveredPlanetId = id;
  if (hoveredPlanetId) {
    labelElements.get(hoveredPlanetId).classList.add('is-hovered');
    dockElements.get(hoveredPlanetId).classList.add('is-hovered');
    setPlanetEmissive(planetMeshes.get(hoveredPlanetId), 0.34);
  }
}

function setPlanetEmissive(mesh, intensity) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  materials.forEach(material => {
    if ('emissiveIntensity' in material) material.emissiveIntensity = intensity;
  });
}

function removeFlightScenery(scenery) {
  if (!scenery) return;
  if (scenery.nova) {
    system.remove(scenery.nova);
    scenery.nova.traverse(object => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) object.material.dispose();
    });
  }
  if (scenery.dust) {
    system.remove(scenery.dust);
    scenery.dust.geometry.dispose();
    scenery.dust.material.dispose();
  }
}

function createFlightScenery(curve, planet) {
  const random = seededRandom(planets.indexOf(planet) * 317 + 91 + journeySequence * 104729);
  const dustPositions = [];
  const dustColors = [];
  for (let index = 0; index < 54; index++) {
    const progress = 0.12 + random() * 0.72;
    const position = curve.getPoint(progress);
    const tangent = curve.getTangent(progress).normalize();
    const normal = new Vector3(-tangent.y, tangent.x, 0).normalize();
    position.addScaledVector(normal, (random() - 0.5) * 5.2);
    position.z += (random() - 0.5) * 2.4;
    dustPositions.push(position.x, position.y, position.z);
    const tint = new Color(random() > 0.78 ? '#e2b481' : '#9eb6c5');
    dustColors.push(tint.r, tint.g, tint.b);
  }
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute('position', new Float32BufferAttribute(dustPositions, 3));
  dustGeometry.setAttribute('color', new Float32BufferAttribute(dustColors, 3));
  const dustMaterial = new PointsMaterial({
    map: pointSpriteTexture,
    alphaTest: 0.025,
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const dust = new Points(dustGeometry, dustMaterial);
  system.add(dust);

  const novaProgress = 0.48 + random() * 0.12;
  const novaTangent = curve.getTangent(novaProgress).normalize();
  const novaNormal = new Vector3(-novaTangent.y, novaTangent.x, 0).normalize();
  const nova = new Group();
  nova.position.copy(curve.getPoint(novaProgress)).addScaledVector(novaNormal, 5.0);
  nova.position.z += 1.1;

  const glow = new Sprite(new SpriteMaterial({
    map: sunGlow.material.map,
    color: planet.color,
    transparent: true,
    opacity: 0.88,
    blending: AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  }));
  glow.scale.set(4.8, 4.8, 1);
  nova.add(glow);

  const core = new Mesh(
    new SphereGeometry(0.28, 24, 16),
    new MeshBasicMaterial({ color: '#fff2d6', toneMapped: false }),
  );
  nova.add(core);
  const ring = new Mesh(
    new TorusGeometry(0.82, 0.012, 8, 64),
    new MeshBasicMaterial({ color: planet.color, transparent: true, opacity: 0.76, blending: AdditiveBlending, depthWrite: false }),
  );
  ring.rotation.set(0.38, 0.55, 0.2);
  nova.add(ring);
  nova.add(new PointLight(new Color(planet.color), 24, 15, 2));
  system.add(nova);

  return { nova, glow, dust };
}

function getNavigationObstacles(scenery = null) {
  const obstacles = scenery?.navigationObstacles ?? [
    { kind: 'sun', center: new Vector3(), radius: sunRadius * 1.12 },
    ...planets.map(planet => ({
      kind: 'planet',
      planetId: planet.id,
      center: new Vector3(),
      radius: planet.radius * (planet.rings ? 2.18 : 1),
    })),
    ...moonMeshes.map(moon => ({
      kind: 'moon',
      moon,
      center: new Vector3(),
      radius: moon.geometry.parameters.radius,
    })),
  ];
  if (scenery && !scenery.navigationObstacles) scenery.navigationObstacles = obstacles;
  obstacles.forEach(obstacle => {
    if (obstacle.kind === 'planet') {
      obstacle.center.copy(planetGroups.get(obstacle.planetId).position);
    } else if (obstacle.kind === 'moon') {
      obstacle.center.copy(obstacle.moon.position)
        .add(obstacle.moon.parent.position)
        .add(planetGroups.get(obstacle.moon.userData.planetId).position);
    }
  });
  return obstacles;
}

function clearPlanetApproachEffect() {
  window.clearTimeout(planetApproachTimer);
  planetApproachFlare.style.opacity = '0';
  document.body.classList.remove('planet-approach');
  cockpitRig.userData.approachRings.forEach(ring => {
    ring.visible = false;
    ring.material.opacity = 0;
  });
  planetApproachTimer = window.setTimeout(() => {
    if (!document.body.classList.contains('planet-approach')) planetApproachFlare.hidden = true;
  }, 250);
}

const arrivalLimits = {
  maxPlanetDiameterFraction: 0.55,
  moonClearance: 0.65,
  ringClearance: 0.65,
};

function getOrbitalHoldDistance(planet) {
  const visibleRadius = planet.radius * (planet.rings ? 2.18 : 1);
  const framingDistance = visibleRadius / (
    Math.tan(MathUtils.degToRad(camera.fov / 2)) * arrivalLimits.maxPlanetDiameterFraction
  );
  const moonDistance = planet.moons?.length
    ? Math.max(...planet.moons.map(moon => moon.orbit + moon.radius)) + arrivalLimits.moonClearance
    : 0;
  const ringDistance = planet.rings
    ? visibleRadius + arrivalLimits.ringClearance
    : 0;
  return Math.max(framingDistance, moonDistance, ringDistance, planet.radius + 0.7);
}

function beginPlanetApproach(flight, now) {
  const planet = planets.find(item => item.id === flight.planetId);
  window.clearTimeout(planetApproachTimer);
  const target = planetGroups.get(planet.id).position.clone();
  const outward = target.lengthSq() > 0.001 ? target.clone().normalize() : new Vector3(1, 0, 0);
  arrivalCameraPhase = 0;
  const stopDistance = getOrbitalHoldDistance(planet);
  const stopPosition = target.clone().addScaledVector(outward, stopDistance);
  const approachStart = ship.position.clone();

  const approachCurve = planSafeRoute(
    approachStart,
    stopPosition,
    getNavigationObstacles(flight.scenery),
    ship.userData.collisionRadius,
    journeySequence + 811,
  );
  if (!approachCurve) {
    flight.phase = 'hold';
    flight.curve = null;
    cockpitApproach.textContent = 'CLEARANCE HOLD / SAFE ROUTE UNAVAILABLE';
    showToast('Final approach is blocked. The ship is holding at a safe distance.');
    journeyCameraState = 'arrival';
    cockpitRig.visible = false;
    updateExteriorCamera(0, true, true);
    return;
  }

  flight.phase = 'approach';
  flight.curve = approachCurve;
  flight.destination = stopPosition.clone();
  flight.targetStart = target.clone();
  flight.targetOffset = stopPosition.clone().sub(target);
  flight.started = now;
  flight.duration = MathUtils.clamp(approachCurve.getLength() / 2.2, 1.8, 3.8) * 1000;
  journeyCameraState = 'arrival';
  cockpitRig.visible = false;
  flightProgress.style.width = '0%';
  cockpitIdentProgress.setAttribute('aria-valuenow', '0');
  cockpitDestination.textContent = `${planet.name.toUpperCase()} / FINAL APPROACH`;
  cockpitApproach.textContent = 'BRAKING / STATION KEEPING';
  planetApproachFlare.style.setProperty('--approach-color', planet.color);
  planetApproachFlare.style.opacity = '0';
  planetApproachFlare.hidden = false;
  document.body.classList.add('planet-approach');
  cockpitRig.userData.approachRings.forEach(ring => {
    ring.visible = true;
    ring.scale.setScalar(0.18);
  });
}

function updateCockpitCamera(delta = 0, snap = false) {
  ship.getWorldPosition(cockpitShipPosition);
  ship.getWorldQuaternion(cockpitShipQuaternion);
  cockpitEyeOffset.set(0, ship.userData.dimensions.y * 0.08, ship.userData.dimensions.z * 0.12)
    .applyQuaternion(cockpitShipQuaternion);
  cockpitForward.set(0, 1, 0).applyQuaternion(cockpitShipQuaternion);
  cockpitUp.set(0, 0, 1).applyQuaternion(cockpitShipQuaternion).normalize();
  cockpitShipPosition.add(cockpitEyeOffset);
  if (snap) {
    camera.position.copy(cockpitShipPosition);
    camera.up.copy(cockpitUp);
  } else {
    const positionAlpha = 1 - Math.exp(-delta * 9);
    const orientationAlpha = 1 - Math.exp(-delta * 7);
    camera.position.lerp(cockpitShipPosition, positionAlpha);
    camera.up.lerp(cockpitUp, orientationAlpha).normalize();
  }
  camera.lookAt(cockpitLookTarget.copy(camera.position).add(cockpitForward));
}

function updateExteriorCamera(delta = 0, snap = false, arrival = false) {
  ship.getWorldPosition(exteriorShipPosition);
  ship.getWorldQuaternion(exteriorShipQuaternion);
  exteriorForward.set(0, 1, 0).applyQuaternion(exteriorShipQuaternion).normalize();
  exteriorRight.set(1, 0, 0).applyQuaternion(exteriorShipQuaternion).normalize();
  camera.up.set(0, 0, 1);

  if (arrival && selectedId) {
    const planet = planets.find(item => item.id === selectedId);
    planetGroups.get(selectedId).getWorldPosition(exteriorPlanetPosition);
    exteriorOutward.copy(exteriorShipPosition).sub(exteriorPlanetPosition).normalize();
    if (!snap) arrivalCameraPhase += delta * 0.18;
    exteriorRight.addScaledVector(exteriorOutward, -exteriorRight.dot(exteriorOutward));
    if (exteriorRight.lengthSq() < 1e-6) exteriorRight.crossVectors(exteriorUp, exteriorOutward);
    exteriorRight.normalize();
    const horizontalHalfFov = Math.atan(Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    const maxOrbitAngle = Math.min(MathUtils.degToRad(10), horizontalHalfFov * 0.55);
    const orbitAngle = Math.cos(arrivalCameraPhase) * maxOrbitAngle;
    arrivalCameraOffsetDirection.copy(exteriorOutward)
      .multiplyScalar(Math.cos(orbitAngle))
      .addScaledVector(exteriorRight, Math.sin(orbitAngle))
      .normalize();
    exteriorCameraGoal.copy(exteriorShipPosition)
      .addScaledVector(arrivalCameraOffsetDirection, 4.2)
      .addScaledVector(exteriorUp, 0.65 + Math.cos(arrivalCameraPhase * 0.7) * 0.25);
    exteriorLookTarget.copy(exteriorPlanetPosition)
      .addScaledVector(exteriorOutward, planet.radius * 0.12);
  } else {
    exteriorCameraGoal.copy(exteriorShipPosition)
      .addScaledVector(exteriorForward, -2.8)
      .addScaledVector(exteriorRight, 1.2)
      .addScaledVector(exteriorUp, 0.9);
    exteriorLookTarget.copy(exteriorShipPosition).addScaledVector(exteriorForward, 0.7);
  }

  keepCameraOutsideBodies(exteriorCameraGoal);
  if (snap) camera.position.copy(exteriorCameraGoal);
  else camera.position.lerp(exteriorCameraGoal, 1 - Math.exp(-delta * (arrival ? 2.8 : 4.2)));
  keepCameraOutsideBodies(camera.position);
  camera.lookAt(exteriorLookTarget);
}

function displaceCameraOutsideBody(position, center, radius) {
  if (position.distanceToSquared(center) >= radius * radius) return;
  cameraClearanceDirection.copy(position).sub(center);
  if (cameraClearanceDirection.lengthSq() < 1e-6) cameraClearanceDirection.set(0, 0, 1);
  position.copy(center).addScaledVector(cameraClearanceDirection.normalize(), radius);
}

function keepCameraOutsideBodies(position) {
  system.getWorldPosition(cameraClearanceCenter);
  displaceCameraOutsideBody(position, cameraClearanceCenter, sunRadius * 1.16);
  for (const planet of planets) {
    const group = planetGroups.get(planet.id);
    if (!group) continue;
    group.getWorldPosition(cameraClearanceCenter);
    displaceCameraOutsideBody(position, cameraClearanceCenter, planet.radius * (planet.rings ? 2.18 : 1) + 0.4);
  }
  for (const moon of moonMeshes) {
    moon.getWorldPosition(cameraClearanceCenter);
    displaceCameraOutsideBody(position, cameraClearanceCenter, moon.geometry.parameters.radius + 0.2);
  }
}

async function enterManualPilotMode() {
  if (returnTransition || manualPilotMode || manualPilotLoading) return;
  const requestId = ++manualPilotRequestId;
  manualPilotLoading = true;
  updatePilotModeButton();
  try {
    await loadSpaceshipAsset();
  } catch (error) {
    if (requestId !== manualPilotRequestId) return;
    console.error('Failed to load the spacecraft for manual flight.', error);
    manualPilotLoading = false;
    updatePilotModeButton();
    showToast('The spacecraft could not be loaded. Please reload and try again.');
    return;
  }
  if (requestId !== manualPilotRequestId) return;
  manualPilotLoading = false;
  updatePilotModeButton();
  if (returnTransition || manualPilotMode) return;

  cancelShipFlight();
  hidePanel();
  selectedId = null;
  orbitalHold = null;
  resetManualControls();
  manualNavigationScenery = {};
  manualCollisionNotice = false;
  manualPilotMode = true;
  cockpitMode = true;
  journeyCameraState = 'exterior';
  controls.enabled = false;
  ship.visible = true;
  cockpitRig.visible = false;
  cockpitUi.hidden = false;
  manualControls.hidden = false;
  flightCameraToggle.hidden = true;
  cockpitIdentProgress.setAttribute('aria-valuenow', '0');
  flightProgress.style.width = '0%';
  cockpitDestination.textContent = 'MANUAL PILOT / FREE FLIGHT';
  cockpitApproach.textContent = 'DUAL STICKS / READY';
  flightVectorReadout.textContent = 'MANUAL VECTOR';
  flightSystemLabel.textContent = 'FLIGHT VECTOR';
  driveStatusReadout.textContent = 'DRIVE / ACTIVE';
  flightControlReadout.textContent = 'DUAL STICKS / LIVE';
  manualSpeedReadout.textContent = 'SPEED 0.0';
  document.body.classList.add('cockpit-mode', 'manual-pilot-active');
  main.classList.add('cockpit-active', 'manual-pilot-active');
  dockRoot.setAttribute('aria-label', 'Autopilot destinations: select a planet for automatic flight');
  updatePilotModeButton();
  updateExteriorCamera(0, true);
}

function updateManualPilot(delta) {
  const steeringX = MathUtils.clamp(
    manualSteeringInput.x + Number(manualKeys.has('ArrowRight')) - Number(manualKeys.has('ArrowLeft')),
    -1,
    1,
  );
  const steeringY = MathUtils.clamp(
    manualSteeringInput.y + Number(manualKeys.has('ArrowDown')) - Number(manualKeys.has('ArrowUp')),
    -1,
    1,
  );
  const thrustX = MathUtils.clamp(
    manualThrustInput.x + Number(manualKeys.has('KeyE')) - Number(manualKeys.has('KeyQ')),
    -1,
    1,
  );
  const thrustY = MathUtils.clamp(
    manualThrustInput.y + Number(manualKeys.has('KeyS')) - Number(manualKeys.has('KeyW')),
    -1,
    1,
  );

  ship.rotation.z = MathUtils.euclideanModulo(ship.rotation.z - steeringX * delta * 1.05, Math.PI * 2);
  ship.rotation.x = MathUtils.clamp(ship.rotation.x - steeringY * delta * 0.9, -Math.PI * 0.48, Math.PI * 0.48);
  ship.rotation.y = MathUtils.damp(ship.rotation.y, -thrustX * 0.42, 3.2, delta);
  manualForward.set(0, 1, 0).applyQuaternion(ship.quaternion).normalize();
  const boosting = manualBoostActive || manualKeys.has('ShiftLeft') || manualKeys.has('ShiftRight');
  const maxSpeed = boosting ? 20 : 12;
  manualVelocity.addScaledVector(manualForward, -thrustY * (boosting ? 9 : 6) * delta);
  manualVelocity.multiplyScalar(Math.exp(-0.38 * delta));
  manualVelocity.clampLength(0, maxSpeed);
  manualProposedPosition.copy(ship.position).addScaledVector(manualVelocity, delta);
  const reachedSystemEdge = clampPointToRadius(manualProposedPosition, manualFlightBoundaryRadius);

  const obstacles = getNavigationObstacles(manualNavigationScenery);
  if (segmentIsClear(ship.position, manualProposedPosition, obstacles, ship.userData.collisionRadius)) {
    ship.position.copy(manualProposedPosition);
    manualCollisionNotice = false;
    if (reachedSystemEdge) {
      manualBoundaryNormal.copy(ship.position).normalize();
      const outwardSpeed = manualVelocity.dot(manualBoundaryNormal);
      if (outwardSpeed > 0) manualVelocity.addScaledVector(manualBoundaryNormal, -outwardSpeed);
      cockpitApproach.textContent = 'SYSTEM EDGE / TURN BACK';
      if (!manualBoundaryNotice) showToast('Solar-system edge reached. Manual flight stays inside the planetary system.');
      manualBoundaryNotice = true;
    } else {
      if (ship.position.length() < manualFlightBoundaryRadius - 0.5) manualBoundaryNotice = false;
      cockpitApproach.textContent = 'CLEAR / IN SYSTEM';
    }
  } else {
    manualVelocity.multiplyScalar(0.15);
    cockpitApproach.textContent = 'OBSTACLE / STEER TO CLEAR';
    if (!manualCollisionNotice) showToast('Obstacle detected. Steer around it to continue.');
    manualCollisionNotice = true;
  }

  const speed = manualVelocity.length();
  manualSpeedReadout.textContent = `SPEED ${speed.toFixed(1)}`;
  manualSpeedMeterFill.style.width = `${MathUtils.clamp(speed / 20, 0, 1) * 100}%`;
  manualRangeReadout.textContent = `SYSTEM RANGE ${Math.round(ship.position.length() / manualFlightBoundaryRadius * 100)}%`;
  updateExteriorCamera(delta);
}

function enterCockpitMode(planet) {
  cancelManualPilotLoad();
  manualPilotMode = false;
  manualControls.hidden = true;
  document.body.classList.remove('manual-pilot-active');
  main.classList.remove('manual-pilot-active');
  flightCameraToggle.hidden = false;
  dockRoot.setAttribute('aria-label', 'Select a portfolio planet');
  cockpitMode = true;
  exteriorCameraOverride = true;
  updateFlightCameraToggle();
  updatePilotModeButton();
  journeyCameraState = 'exterior';
  controls.enabled = false;
  cockpitRig.visible = false;
  cockpitUi.hidden = false;
  document.body.classList.add('cockpit-mode');
  main.classList.add('cockpit-active');
  cockpitDestination.textContent = `${planet.name.toUpperCase()} / FLIGHT DECK`;
  cockpitApproach.textContent = 'ROUTE PLOTTED';
  flightVectorReadout.textContent = 'VECTOR LOCKED';
  flightSystemLabel.textContent = 'FLIGHT SYSTEMS';
  driveStatusReadout.textContent = 'DRIVE / NOMINAL';
  flightControlReadout.textContent = 'MANUAL CONTROL / STANDBY';
  updateExteriorCamera(0, true);
}

function exitCockpitMode(planetId = null) {
  if (!cockpitMode) return;
  cockpitMode = false;
  manualPilotMode = false;
  manualControls.hidden = true;
  flightCameraToggle.hidden = false;
  document.body.classList.remove('manual-pilot-active');
  main.classList.remove('manual-pilot-active');
  dockRoot.setAttribute('aria-label', 'Select a portfolio planet');
  manualNavigationScenery = null;
  resetManualControls();
  flightVectorReadout.textContent = 'VECTOR LOCKED';
  flightSystemLabel.textContent = 'FLIGHT SYSTEMS';
  driveStatusReadout.textContent = 'DRIVE / NOMINAL';
  flightControlReadout.textContent = 'MANUAL CONTROL / STANDBY';
  updatePilotModeButton();
  exteriorCameraOverride = false;
  updateFlightCameraToggle();
  journeyCameraState = 'overview';
  cockpitRig.visible = false;
  cockpitUi.hidden = true;
  document.body.classList.remove('cockpit-mode');
  main.classList.remove('cockpit-active');
  ship.visible = true;
  controls.enabled = true;
  camera.up.set(0, 1, 0);

  const target = planetId
    ? planetGroups.get(planetId).getWorldPosition(new Vector3())
    : system.getWorldPosition(new Vector3());
  const planet = planets.find(item => item.id === planetId);
  const distance = planet ? Math.max(planet.radius * 15, 11) : getOverviewCameraDistance();
  controls.target.copy(target);
  camera.position.copy(target).add(new Vector3(0, 0, distance));
  camera.lookAt(target);
  controls.update();
}

function cancelShipFlight() {
  flightRequestId += 1;
  if (shipFlight) {
    removeFlightScenery(shipFlight.scenery);
  }
  shipFlight = null;
  returnTransition = null;
  sceneTransition.hidden = true;
  clearPlanetApproachEffect();
  exitCockpitMode();
}

async function beginShipFlight(planetId) {
  const requestId = ++flightRequestId;
  let cockpitAsset;
  try {
    const assets = await Promise.all([loadCockpitAsset(), loadSpaceshipAsset()]);
    cockpitAsset = assets[0];
  } catch (error) {
    console.error('Failed to load the spacecraft required for this journey.', error);
    selectedId = null;
    showToast('The spacecraft could not be loaded. Please reload and try again.');
    return;
  }
  if (requestId !== flightRequestId) return;
  if (!cockpitAsset) {
    selectedId = null;
    showToast('The cockpit could not be loaded. Please reload and try again.');
    return;
  }
  const planet = planets.find(item => item.id === planetId);
  if (!planet) return;
  journeySequence += 1;
  orbitalHold = null;
  const start = ship.position.clone();
  const destination = planetGroups.get(planetId).position.clone();
  const outward = destination.lengthSq() > 0.001 ? destination.clone().normalize() : new Vector3(1, 0, 0);
  const cruiseMargin = Math.max(2.4, planet.radius * 1.65);
  const end = destination.clone().addScaledVector(outward, getOrbitalHoldDistance(planet) + cruiseMargin);
  end.z = 0;
  const route = end.clone().sub(start);
  const bend = new Vector3(-route.y, route.x, 0).normalize();
  const control = start.clone().lerp(end, 0.5).add(bend.multiplyScalar(Math.min(4.5, route.length() * 0.12)));
  control.z += Math.min(1.8, route.length() * 0.055);
  const directCurve = new QuadraticBezierCurve3(start, control, end);
  const scenery = createFlightScenery(directCurve, planet);
  const curve = planSafeRoute(
    start,
    end,
    getNavigationObstacles(scenery),
    ship.userData.collisionRadius,
    planets.indexOf(planet) * 317 + journeySequence * 104729,
  );
  if (!curve) {
    removeFlightScenery(scenery);
    selectedId = null;
    showToast('No collision-free route is available. The ship is holding position.');
    return;
  }
  shipFlight = {
    planetId,
    curve,
    destination: end.clone(),
    scenery,
    phase: 'cruise',
    started: performance.now(),
    duration: MathUtils.clamp(curve.getLength() / 4.5, 4, 7.5) * 1000,
  };
  flightProgress.style.width = '0%';
  cockpitIdentProgress.setAttribute('aria-valuenow', '0');
  enterCockpitMode(planet);
  const initialDirection = curve.getTangent(0).normalize();
  ship.rotation.set(
    Math.atan2(initialDirection.z, Math.hypot(initialDirection.x, initialDirection.y)),
    0,
    Math.atan2(initialDirection.y, initialDirection.x) - Math.PI / 2,
  );
  updateExteriorCamera(0, true);
}

function updateOrbitalHold(delta) {
  const planetGroup = planetGroups.get(orbitalHold.planetId);
  holdTargetPosition.copy(planetGroup.position);
  holdShipPosition.copy(holdTargetPosition).add(orbitalHold.offset);
  const damping = 1 - Math.exp(-delta * 4.5);
  ship.position.copy(holdShipPosition);
  holdDirection.copy(holdTargetPosition).sub(ship.position).normalize();
  const targetPitch = Math.atan2(holdDirection.z, Math.hypot(holdDirection.x, holdDirection.y));
  const targetYaw = Math.atan2(holdDirection.y, holdDirection.x) - Math.PI / 2;
  const pitchDelta = Math.atan2(Math.sin(targetPitch - ship.rotation.x), Math.cos(targetPitch - ship.rotation.x));
  const yawDelta = Math.atan2(Math.sin(targetYaw - ship.rotation.z), Math.cos(targetYaw - ship.rotation.z));
  ship.rotation.x += pitchDelta * damping;
  ship.rotation.z += yawDelta * damping;
  ship.rotation.y = MathUtils.damp(ship.rotation.y, 0, 3, delta);
  journeyCameraState = 'arrival';
  cockpitRig.visible = false;
  updateExteriorCamera(delta, false, true);
}

function enterClearanceHold(flight, message) {
  flight.phase = 'hold';
  flight.curve = null;
  cockpitApproach.textContent = 'CLEARANCE HOLD / SAFE ROUTE UNAVAILABLE';
  journeyCameraState = 'arrival';
  arrivalCameraPhase = 0;
  cockpitRig.visible = false;
  updateExteriorCamera(0, true, true);
  showToast(message);
}

function updateShipFlight(now, delta) {
  if (shipFlight) {
    const flight = shipFlight;
    if (flight.phase === 'hold') {
      updateExteriorCamera(delta, false, true);
      return;
    }

    let progress = Math.min(1, (now - flight.started) / flight.duration);
    let eased = MathUtils.smoothstep(progress, 0, 1);
    let position = flight.curve.getPoint(eased);
    if (flight.phase === 'approach') {
      const targetPosition = planetGroups.get(flight.planetId).position;
      flight.destination.copy(targetPosition).add(flight.targetOffset);
      flightTargetShift.copy(targetPosition).sub(flight.targetStart);
      position.addScaledVector(flightTargetShift, eased);
    }
    if (!segmentIsClear(
      ship.position,
      position,
      getNavigationObstacles(flight.scenery),
      ship.userData.collisionRadius,
    )) {
      const remainingDuration = Math.max(1000, flight.duration * (1 - progress));
      const rerouted = planSafeRoute(
        ship.position.clone(),
        flight.destination,
        getNavigationObstacles(flight.scenery),
        ship.userData.collisionRadius,
        journeySequence + Math.floor(progress * 1000),
      );
      if (!rerouted) {
        enterClearanceHold(flight, 'Obstacle detected. The ship is holding until a safe route is available.');
        return;
      }
      flight.curve = rerouted;
      if (flight.phase === 'approach') {
        flight.targetStart.copy(planetGroups.get(flight.planetId).position);
      }
      flight.started = now;
      flight.duration = remainingDuration;
      progress = 0;
      eased = 0;
      position = flight.curve.getPoint(eased);
    }

    const direction = flight.curve.getTangent(eased).normalize();
    const lookAhead = flight.curve.getTangent(Math.min(1, eased + 0.035)).normalize();
    const turn = Math.atan2(direction.x * lookAhead.y - direction.y * lookAhead.x, direction.dot(lookAhead));
    const bankTarget = MathUtils.clamp(turn * 8, -0.36, 0.36);
    flight.bank = (flight.bank ?? 0) + (bankTarget - (flight.bank ?? 0)) * (1 - Math.exp(-delta * 3.2));
    ship.position.copy(position);
    ship.rotation.set(
      Math.atan2(direction.z, Math.hypot(direction.x, direction.y)),
      flight.bank,
      Math.atan2(direction.y, direction.x) - Math.PI / 2,
    );
    if (flight.phase === 'approach' || progress > 0.72) {
      journeyCameraState = 'arrival';
      cockpitRig.visible = false;
      updateExteriorCamera(delta, false, true);
    } else if (!exteriorCameraOverride && progress > 0.28 && progress < 0.66) {
      journeyCameraState = 'cockpit';
      cockpitRig.visible = true;
      updateCockpitCamera(delta);
    } else {
      journeyCameraState = 'exterior';
      cockpitRig.visible = false;
      updateExteriorCamera(delta);
    }
    flightProgress.style.width = `${Math.round(progress * 100)}%`;
    cockpitIdentProgress.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    const novaProximity = Math.max(0, 1 - Math.abs(progress - 0.54) / 0.25);
    flight.scenery.glow.material.opacity = 0.3 + novaProximity * 0.6;
    flight.scenery.glow.scale.setScalar(3.4 + novaProximity * 2.8);
    flight.scenery.dust.rotation.z += delta * 0.012;

    if (flight.phase === 'approach') {
      const approachFade = MathUtils.clamp((progress - 0.34) / 0.66, 0, 1);
      planetApproachFlare.style.opacity = String(approachFade * 0.42);
      cockpitApproach.textContent = 'BRAKING / HOLD POSITION';
      cockpitRig.userData.approachRings.forEach((ring, index) => {
        ring.scale.setScalar(0.18 + progress * (2.1 + index * 0.22));
        ring.material.opacity = 0.7 * (1 - progress);
      });
    } else {
      cockpitApproach.textContent = progress > 0.4 && progress < 0.68
        ? 'STELLAR EVENT / PASSING'
        : progress < 0.78 ? 'CRUISE / EN ROUTE' : 'APPROACH / SHIELDS READY';
    }

    if (progress === 1) {
      if (flight.phase === 'cruise') {
        beginPlanetApproach(flight, now);
      } else {
        const { planetId, scenery } = flight;
        shipFlight = null;
        removeFlightScenery(scenery);
        clearPlanetApproachEffect();
        const planet = planets.find(item => item.id === planetId);
        holdTargetPosition.copy(planetGroups.get(planetId).position);
        orbitalHold = {
          planetId,
          offset: ship.position.clone().sub(holdTargetPosition),
        };
        updateOrbitalHold(delta);
        selectedId = planetId;
        cockpitDestination.textContent = `${planet.name.toUpperCase()} / ORBITAL HOLD`;
        cockpitApproach.textContent = 'STATION KEEPING / BRAKES SET';
        openPanel(planet);
      }
    }
  } else if (orbitalHold && cockpitMode) {
    updateOrbitalHold(delta);
  }

}

function updateReturnTransition(now, delta) {
  if (!returnTransition) return;
  const transition = returnTransition;
  const progress = Math.min(1, (now - transition.started) / transition.duration);
  const departureProgress = Math.min(1, progress * 2);
  const eased = MathUtils.smoothstep(departureProgress, 0, 1);

  ship.position.copy(transition.curve.getPoint(eased));
  const direction = transition.curve.getTangent(eased).normalize();
  const lookAhead = transition.curve.getTangent(Math.min(1, eased + 0.035)).normalize();
  const turn = Math.atan2(direction.x * lookAhead.y - direction.y * lookAhead.x, direction.dot(lookAhead));
  const bankTarget = MathUtils.clamp(turn * 8, -0.36, 0.36);
  transition.bank = (transition.bank ?? 0) + (bankTarget - (transition.bank ?? 0)) * (1 - Math.exp(-delta * 3.2));
  ship.rotation.set(
    Math.atan2(direction.z, Math.hypot(direction.x, direction.y)),
    transition.bank,
    Math.atan2(direction.y, direction.x) - Math.PI / 2,
  );
  if (!transition.switched) {
    updateExteriorCamera(delta);
    cockpitDestination.textContent = 'SOLAR SYSTEM / DEPARTING';
    cockpitApproach.textContent = 'RETURN VECTOR / CLEAR';
  }

  if (!transition.switched && progress >= 0.5) {
    transition.switched = true;
    selectedId = null;
    exitCockpitMode();
    planets.forEach(planet => {
      dockElements.get(planet.id).classList.remove('is-selected');
      labelElements.get(planet.id).classList.remove('is-selected');
    });
  }

  const opacity = progress < 0.5
    ? 0.94 * MathUtils.smoothstep(progress, 0, 0.5)
    : 0.94 * (1 - MathUtils.smoothstep(progress, 0.5, 1));
  sceneTransition.hidden = false;
  sceneTransition.style.opacity = String(opacity);

  if (progress === 1) {
    returnTransition = null;
    sceneTransition.hidden = true;
    sceneTransition.style.opacity = '0';
    focusAnimation = null;
  }
}

function orbitalPosition(planet, time) {
  const meanMotion = 0.0216 / planet.period;
  const meanAnomaly = ((planet.phase ?? 0) + time * meanMotion) % (Math.PI * 2);
  let eccentricAnomaly = meanAnomaly;
  for (let iteration = 0; iteration < 5; iteration++) {
    eccentricAnomaly -= (eccentricAnomaly - planet.eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) / (1 - planet.eccentricity * Math.cos(eccentricAnomaly));
  }
  const x = planet.orbit * (Math.cos(eccentricAnomaly) - planet.eccentricity);
  const y = planet.orbit * Math.sqrt(1 - planet.eccentricity ** 2) * Math.sin(eccentricAnomaly);
  return new Vector3(x, y * 0.94, 0);
}

planets.forEach((planet, index) => { planet.phase = index * 0.79 + 0.12; });

function updatePlanetPositions(time) {
  planets.forEach(planet => {
    const position = orbitalPosition(planet, time);
    planetGroups.get(planet.id).position.copy(position);
    if (selectedId === planet.id && focusAnimation?.finished) {
      controls.target.copy(planetGroups.get(planet.id).getWorldPosition(new Vector3()));
    }
  });
}

function updateMoonPositions(delta) {
  if (simulationPaused) return;
  const elapsed = delta * simulationSpeed;
  moonOrbits.forEach(moon => {
    moon.angle += elapsed * moon.speed;
    moon.mesh.position.set(Math.cos(moon.angle) * moon.radius, Math.sin(moon.angle) * moon.radius, 0);
  });
}

function updatePlanetRotation(delta) {
  if (simulationPaused) return;
  const scaledDelta = delta * simulationSpeed;
  planetSpins.forEach(({ mesh, rotationTarget = mesh, rotationDays }) => {
    rotationTarget.rotateY(scaledDelta * 0.012 / rotationDays);
    const targetScale = hoveredPlanetId === mesh.userData.planetId ? 1.09 : 1;
    mesh.scale.setScalar(MathUtils.damp(mesh.scale.x, targetScale, 7, delta));
  });
}

function updateShipFlames(now) {
  const pulse = 0.88 + Math.sin(now * (shipFlight ? 0.035 : 0.016)) * (shipFlight ? 0.24 : 0.1);
  ship.userData.flames.forEach((flame, index) => {
    flame.scale.y = pulse + (index % 2) * 0.08;
    flame.material.opacity = shipFlight ? 0.95 : 0.72;
  });
  ship.userData.engineLight.intensity = shipFlight ? 0.8 : 0.45;
}

function updateLabels() {
  const viewport = new Vector2(window.innerWidth, window.innerHeight);
  const occupiedRects = [];
  planets.forEach(planet => {
    const label = labelElements.get(planet.id);
    const position = planetGroups.get(planet.id).getWorldPosition(new Vector3());
    position.project(camera);
    const screenX = (position.x * 0.5 + 0.5) * viewport.x;
    const screenY = (-position.y * 0.5 + 0.5) * viewport.y;
    const cameraDistance = camera.position.distanceTo(planetGroups.get(planet.id).getWorldPosition(new Vector3()));
    const projectedRadius = planet.radius * viewport.y / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * cameraDistance);
    const width = label.offsetWidth;
    const height = label.offsetHeight;
    const anchorY = screenY - projectedRadius - 10;
    const candidates = [
      [0, 0], [0, -height - 8],
      [width * 0.72, -height * 0.2], [-width * 0.72, -height * 0.2],
      [width * 0.85, -height - 8], [-width * 0.85, -height - 8],
      [0, -height * 2 - 16], [width * 1.15, -height * 0.7], [-width * 1.15, -height * 0.7],
    ];
    let placement = null;
    const visible = position.z < 1
      && screenX > width / 2 + 8
      && screenX < viewport.x - width / 2 - 8
      && screenY > labelBounds.top + height + 20
      && screenY < viewport.y - 115;

    if (visible) {
      for (const [offsetX, offsetY] of candidates) {
        const centerX = screenX + offsetX;
        const bottom = anchorY + offsetY;
        const rect = { left: centerX - width / 2, right: centerX + width / 2, top: bottom - height, bottom };
        const inBounds = rect.left > 8 && rect.right < viewport.x - 8 && rect.top > labelBounds.top + 10 && rect.bottom < viewport.y - 8;
        const overlaps = [...occupiedRects, ...labelAvoidRects].some(other =>
          rect.left < other.right + 7 && rect.right + 7 > other.left && rect.top < other.bottom + 7 && rect.bottom + 7 > other.top,
        );
        if (inBounds && !overlaps) {
          placement = { centerX, bottom };
          occupiedRects.push(rect);
          break;
        }
      }
      if (!placement) {
        const centerX = MathUtils.clamp(screenX, width / 2 + 8, viewport.x - width / 2 - 8);
        const bottom = MathUtils.clamp(anchorY, labelBounds.top + height + 20, viewport.y - 115);
        placement = { centerX, bottom };
      }
    }

    label.classList.toggle('is-hidden', !visible);
    if (visible && placement) {
      label.style.transform = `translate(${placement.centerX - labelBounds.left}px, ${placement.bottom - labelBounds.top}px) translate(-50%, -100%)`;
    }
    label.classList.toggle('is-selected', selectedId === planet.id);
  });
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function openPanel(planet) {
  document.querySelector('#panel-kicker').textContent = `PORTFOLIO PLANET / ${planet.name.toUpperCase()}`;
  document.querySelector('#panel-index').textContent = String(planets.indexOf(planet) + 1).padStart(2, '0');
  document.querySelector('#panel-overline').textContent = planet.category;
  document.querySelector('#panel-title').textContent = planet.subtitle;
  document.querySelector('#panel-description').textContent = planet.description;
  document.querySelector('#panel-note').textContent = planet.note;
  const moonSummary = document.querySelector('#moon-summary');
  moonSummary.hidden = !planet.moons?.length;
  moonSummary.textContent = planet.moons?.length
    ? `MOONS IN THIS MODEL · ${planet.moons.map(moon => moon.name.toUpperCase()).join(' · ')}`
    : '';
  const list = document.querySelector('#panel-list');
  list.replaceChildren(...planet.facts.map(fact => {
    const item = document.createElement('li');
    item.textContent = fact;
    return item;
  }));
  const cta = document.querySelector('#panel-cta');
  cta.href = planet.link;
  cta.textContent = planet.linkText;
  const arrow = document.createElement('span');
  arrow.textContent = '↗';
  cta.append(arrow);
  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden', 'false');
  planets.forEach(item => dockElements.get(item.id).classList.toggle('is-selected', item.id === planet.id));
}

function hidePanel() {
  panel.classList.remove('is-open');
  panel.setAttribute('aria-hidden', 'true');
  selectedId = null;
  planets.forEach(planet => dockElements.get(planet.id).classList.remove('is-selected'));
  planets.forEach(planet => labelElements.get(planet.id).classList.remove('is-selected'));
  focusAnimation = null;
}

function closePanel() {
  if (cockpitMode && !returnTransition) {
    returnToSystemView();
    return;
  }
  hidePanel();
}

function selectPlanet(id, focus, travel = false) {
  if (returnTransition) return;
  if (travel) cancelManualPilotLoad();
  const planet = planets.find(item => item.id === id);
  if (!planet) return;
  if (planetAssetPaths[id]) void loadPlanetModel(id, planetAssetPaths[id]);

  if (travel) {
    cancelShipFlight();
    hidePanel();
    selectedId = id;
    beginShipFlight(id);
    return;
  }

  if (shipFlight) cancelShipFlight();
  selectedId = id;
  openPanel(planet);
  if (focus) {
    const position = planetGroups.get(id).getWorldPosition(new Vector3());
    const direction = camera.position.clone().sub(controls.target).normalize();
    const distance = Math.max(planet.radius * (planet.rings ? 12 : 9.5), 7.3);
    const targetCamera = position.clone().add(direction.multiplyScalar(distance));
    focusAnimation = {
      started: performance.now(),
      duration: 1050,
      fromCamera: camera.position.clone(),
      cameraOffset: targetCamera.sub(position),
      fromTarget: controls.target.clone(),
      planetId: id,
      finished: false,
    };
  }
  dockElements.get(id).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
}

function returnToSystemView() {
  cancelManualPilotLoad();
  if (returnTransition) return;
  if (!cockpitMode) {
    cancelShipFlight();
    hidePanel();
  } else {
    const start = ship.position.clone();
    if (manualPilotMode && start.distanceToSquared(overviewShipPosition) < 0.01) {
      exitCockpitMode();
      return;
    }
    const returnCurve = planSafeRoute(
      start,
      overviewShipPosition,
      getNavigationObstacles(),
      ship.userData.collisionRadius,
      journeySequence + 1543,
    );
    if (!returnCurve) {
      cockpitApproach.textContent = 'RETURN CLEARANCE / SAFE HOLD';
      showToast('A safe return path is unavailable. The ship is holding position.');
      return;
    }
    if (shipFlight) {
      removeFlightScenery(shipFlight.scenery);
      shipFlight = null;
    }
    clearPlanetApproachEffect();
    hidePanel();
    journeyCameraState = 'exterior';
    cockpitRig.visible = false;
    orbitalHold = null;
    manualPilotMode = false;
    manualControls.hidden = true;
    flightCameraToggle.hidden = false;
    manualNavigationScenery = null;
    resetManualControls();
    document.body.classList.remove('manual-pilot-active');
    main.classList.remove('manual-pilot-active');
    dockRoot.setAttribute('aria-label', 'Select a portfolio planet');
    updatePilotModeButton();
    returnTransition = {
      curve: returnCurve,
      started: performance.now(),
      duration: MathUtils.clamp(returnCurve.getLength() / 4.5, 3.5, 7.5) * 1000,
      switched: false,
    };
    sceneTransition.style.opacity = '0';
    sceneTransition.hidden = false;
    cockpitDestination.textContent = 'SOLAR SYSTEM / DEPARTING';
    cockpitApproach.textContent = 'RETURN VECTOR / CLEAR';
    return;
  }
  focusAnimation = {
    started: performance.now(),
    duration: 900,
    fromCamera: camera.position.clone(),
    fromTarget: controls.target.clone(),
    cameraOffset: new Vector3(0, 0, getOverviewCameraDistance()),
    toTarget: system.position.clone(),
    planetId: null,
    finished: false,
  };
}

function updateFocus(now) {
  if (!focusAnimation || focusAnimation.finished) return;
  const animation = focusAnimation;
  const progress = Math.min(1, (now - animation.started) / animation.duration);
  const eased = 1 - Math.pow(1 - progress, 3);
  const target = animation.planetId
    ? planetGroups.get(animation.planetId).getWorldPosition(new Vector3())
    : animation.toTarget;
  const goal = target.clone().add(animation.cameraOffset);
  camera.position.lerpVectors(animation.fromCamera, goal, eased);
  controls.target.lerpVectors(animation.fromTarget, target, eased);
  controls.update();
  if (progress === 1) animation.finished = true;
}

function pickPlanet(event) {
  const bounds = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([...planetMeshes.values(), ...moonMeshes], false);
  if (hits.length > 0) {
    const body = hits[0].object;
    selectPlanet(body.userData.planetId, true);
    if (body.userData.moonName) {
      const parent = planets.find(planet => planet.id === body.userData.planetId);
      showToast(`${body.userData.moonName} — a moon of ${parent.name}`);
    }
  }
  else {
    const sunHits = raycaster.intersectObjects(sunVisual ? [sun, sunVisual] : [sun], true);
    if (sunHits.length) {
      showToast('The Sun is the center of the system. Choose a planet to explore the portfolio.');
    } else if (!panel.contains(event.target)) {
      closePanel();
    }
  }
}

canvas.addEventListener('pointerdown', event => {
  isDragging = false;
  downPoint = { x: event.clientX, y: event.clientY };
});
canvas.addEventListener('pointermove', event => {
  if (downPoint && Math.hypot(event.clientX - downPoint.x, event.clientY - downPoint.y) > 5) isDragging = true;
});
canvas.addEventListener('pointerup', event => {
  if (!isDragging && downPoint) pickPlanet(event);
  downPoint = null;
});
canvas.addEventListener('pointerleave', () => {
  downPoint = null;
  setHoveredPlanet(null);
});
canvas.addEventListener('pointermove', event => {
  if (isDragging) return;
  const bounds = canvas.getBoundingClientRect();
  pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hoveredBody = raycaster.intersectObjects(
    [...planetMeshes.values(), ...moonMeshes, sun, ...(sunVisual ? [sunVisual] : [])],
    true,
  )[0]?.object;
  setHoveredPlanet(hoveredBody?.userData.planetId ?? null);
  canvas.style.cursor = hoveredBody ? 'pointer' : 'grab';
});

document.querySelector('#panel-close').addEventListener('click', closePanel);
document.querySelector('#overview-button').addEventListener('click', returnToSystemView);
speedControl.addEventListener('input', () => {
  simulationSpeed = Number(speedControl.value);
  speedValue.textContent = `${simulationSpeed}×`;
});
pauseButton.addEventListener('click', () => {
  simulationPaused = !simulationPaused;
  pauseButton.querySelector('.pause-glyph').textContent = simulationPaused ? '▶' : 'Ⅱ';
  pauseButton.setAttribute('aria-label', simulationPaused ? 'Resume orbital motion' : 'Pause orbital motion');
});
document.addEventListener('keydown', event => {
  if (manualPilotMode && manualKeyCodes.has(event.code)) {
    event.preventDefault();
    manualKeys.add(event.code);
    return;
  }
  if (event.key === 'Escape') {
    if (cockpitMode) returnToSystemView();
    else closePanel();
  }
  if (event.key === '0') returnToSystemView();
  if (event.code === 'Space' && !['INPUT', 'BUTTON', 'A'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    pauseButton.click();
  }
  const number = Number(event.key);
  if (number >= 1 && number <= planets.length) selectPlanet(planets[number - 1].id, true);
});
document.addEventListener('keyup', event => {
  if (manualKeyCodes.has(event.code)) manualKeys.delete(event.code);
});
window.addEventListener('blur', () => manualKeys.clear());

function resize() {
  const compactLandscape = window.innerWidth < 1000
    && window.innerHeight < 540
    && window.innerWidth > window.innerHeight;
  const mobileViewport = window.innerWidth < 760 && !compactLandscape;
  const nextSystemX = window.innerWidth > 1300 ? 7 : window.innerWidth > 760 && !compactLandscape ? 4 : 0;
  const nextSystemY = mobileViewport ? -5.5 : 0;
  const shiftX = nextSystemX - system.position.x;
  const shiftY = nextSystemY - system.position.y;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = compactLandscape ? 48 : mobileViewport ? 54 : 42;
  if (cockpitAssetRoot) cockpitAssetRoot.position.x = window.innerWidth < 760 ? 0.28 : 0;
  system.position.set(nextSystemX, nextSystemY, 0);
  if (!cockpitMode) {
    camera.position.x += shiftX;
    camera.position.y += shiftY;
    controls.target.x += shiftX;
    controls.target.y += shiftY;
    if (!selectedId && !focusAnimation) camera.position.z = system.position.z + getOverviewCameraDistance();
  }
  sunLight.position.copy(system.position);
  refreshLabelBounds();
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
window.addEventListener('resize', resize);
resize();

function animate() {
  timer.update();
  const delta = Math.min(timer.getDelta(), 0.05);
  if (!simulationPaused) simulationTime += delta * simulationSpeed;
  updatePlanetPositions(simulationTime);
  updateMoonPositions(delta);
  updatePlanetRotation(delta);
  const now = performance.now();
  updateShipFlight(now, delta);
  if (manualPilotMode) updateManualPilot(delta);
  updateReturnTransition(now, delta);
  updateShipFlames(performance.now());
  if (!cockpitMode) {
    updateFocus(performance.now());
    controls.update();
    keepCameraOutsideBodies(camera.position);
  }
  corona.scale.setScalar(1 + Math.sin(simulationTime * 0.18) * 0.016);
  updateLabels();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

if (reducedMotion) {
  pauseButton.querySelector('.pause-glyph').textContent = '▶';
  pauseButton.setAttribute('aria-label', 'Resume orbital motion');
  showToast('Reduced motion is on. Resume the orbits whenever you like.');
}

loadPlanetModels();
loadSunAsset().catch(error => {
  console.error('Failed to load the Sun GLB model; the Sun is not rendered.', error);
});
loadSpaceshipAsset().catch(error => {
  console.error('Failed to load the downloaded spacecraft model.', error);
});
animate();
