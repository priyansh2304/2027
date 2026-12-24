import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

gsap.registerPlugin(Physics2DPlugin);

// ================= 1. CONTINUOUS AUDIO & LIQUID CURTAIN DRAIN =================
const bgMusic = document.getElementById('bgMusic');
function resumeMusic() {
  if (!bgMusic) return;
  if (sessionStorage.getItem('musicPlaying') === 'true' && bgMusic.paused) {
    const savedTime = parseFloat(sessionStorage.getItem('musicTime') || '0');
    if (bgMusic.currentTime < 0.1 && savedTime > 0) {
      bgMusic.currentTime = savedTime;
    }
    bgMusic.volume = 0.65;
    bgMusic.play().catch(() => {});
  }
}
resumeMusic();
window.addEventListener('pointerdown', resumeMusic, { once: true });

gsap.to('#curtainPath', {
  attr: { d: 'M 0,100 Q 50,100 100,100 L 100,100 L 0,100 Z' },
  duration: 0.75,
  ease: 'power3.inOut',
  delay: 0.1
});

// ================= 2. THE 6 EMOTIONS & PERSONAL MESSAGES (CUSTOMIZE HERE!) =================
const cubeMemories = [
  {
    id: 0,
    label: 'JOY',
    symbol: '✦',
    color: '#facc15',
    badge: 'SIDE 01 // JOY',
    title: 'The Best Laughs of 2026',
    message: 'Out of everything that happened this year, the moments where we laughed until we couldn’t breathe are still my absolute favorite.'
  },
  {
    id: 1,
    label: 'LATE NIGHTS',
    symbol: '☾',
    color: '#38bdf8',
    badge: 'SIDE 02 // LATE NIGHTS',
    title: '2 AM Conversations',
    message: 'Those random late-night talks where time completely stopped—thank you for always being the easiest person to talk to.'
  },
  {
    id: 2,
    label: 'CHAOS',
    symbol: '⚡',
    color: '#f43f5e',
    badge: 'SIDE 03 // CHAOS',
    title: 'Unplanned Adventures',
    message: 'Nothing went according to plan half the time, and honestly? Those chaotic detours turned into the best stories of 2026.'
  },
  {
    id: 3,
    label: 'GROWTH',
    symbol: '◈',
    color: '#10b981',
    badge: 'SIDE 04 // GROWTH',
    title: 'How Far You’ve Come',
    message: 'Watching you push through tough days and come out stronger this year was genuinely inspiring. You earned every win.'
  },
  {
    id: 4,
    label: 'BOND',
    symbol: '♥',
    color: '#c084fc',
    badge: 'SIDE 05 // CONSTANT',
    title: 'Always In Your Corner',
    message: 'No matter how busy or loud life got in 2026, knowing you were there made everything feel a whole lot lighter.'
  },
  {
    id: 5,
    label: 'WISHES',
    symbol: '✺',
    color: '#fb923c',
    badge: 'SIDE 06 // WISHES',
    title: 'One Promise For Next Year',
    message: 'Whatever 2027 brings next, I hope it gives you twice the peace, twice the wins, and zero reasons to ever doubt yourself.'
  }
];

// ================= 3. THREE.JS ASTRAL MEMORY RELIC SCENE =================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x04040a, 0.028);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
function setResponsiveCamera() {
  const isMobile = window.innerWidth < 600;
  camera.position.set(0, isMobile ? 2.2 : 1.8, isMobile ? 9.6 : 7.4);
}
setResponsiveCamera();

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4.8;
controls.maxDistance = 13;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const keyLight = new THREE.PointLight(0xffffff, 45, 25);
keyLight.position.set(5, 6, 6);
scene.add(keyLight);

const backLight = new THREE.PointLight(0x8b5cf6, 35, 25);
backLight.position.set(-5, -4, -5);
scene.add(backLight);

// Master Relic Group
const relicGroup = new THREE.Group();
scene.add(relicGroup);

// 3A. Inner Translucent Glass Core & Pulsing Star Heart
const innerBox = new THREE.Mesh(
  new THREE.BoxGeometry(2.15, 2.15, 2.15),
  new THREE.MeshPhysicalMaterial({
    color: 0x1e1b4b,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55
  })
);
relicGroup.add(innerBox);

// Glowing Gold Wireframe Cage around the core
const wireCage = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(2.22, 2.22, 2.22)),
  new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.65 })
);
relicGroup.add(wireCage);

// Inner Floating Star Core (Visible when cube expands!)
const starCore = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.68, 0),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfacc15,
    emissiveIntensity: 2.0,
    roughness: 0.1,
    metalness: 0.9
  })
);
relicGroup.add(starCore);

// 3B. 2 Counter-Rotating Celestial Astrolabe Rings around the Cube
const ring1 = new THREE.Mesh(
  new THREE.TorusGeometry(2.65, 0.025, 16, 100),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
);
ring1.rotation.x = Math.PI / 3;
relicGroup.add(ring1);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(3.05, 0.02, 16, 100),
  new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.4 })
);
ring2.rotation.y = Math.PI / 4;
relicGroup.add(ring2);

// 3C. Helper to Bake High-Res Glowing Face Textures onto HTML5 Canvas
function createFaceTexture(mem, isUnlocked = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep cosmic gradient background
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 320);
  grad.addColorStop(0, isUnlocked ? mem.color + '55' : '#1e1b4b');
  grad.addColorStop(1, '#090914');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer Glowing Neon Border
  ctx.strokeStyle = mem.color;
  ctx.lineWidth = isUnlocked ? 16 : 10;
  ctx.strokeRect(22, 22, 468, 468);

  // Corner tech accents
  ctx.fillStyle = mem.color;
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`0${mem.id + 1}`, 256, 75);

  // Center Symbol
  ctx.font = '120px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = mem.color;
  ctx.shadowBlur = 30;
  ctx.fillText(mem.symbol, 256, 275);
  ctx.shadowBlur = 0;

  // Emotion Label
  ctx.font = '900 44px "Segoe UI", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(mem.label, 256, 375);

  // Status Subtitle
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = isUnlocked ? '#facc15' : '#94a3b8';
  ctx.fillText(isUnlocked ? '✦ UNLOCKED ✦' : 'TAP TO OPEN', 256, 435);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

// 3D. Build the 6 Interactive 3D Face Plates (Fly in from space on load!)
const faceDirections = [
  { pos: [0, 0, 1.18], rot: [0, 0, 0] },             // Front (+Z)
  { pos: [0, 0, -1.18], rot: [0, Math.PI, 0] },      // Back (-Z)
  { pos: [1.18, 0, 0], rot: [0, Math.PI / 2, 0] },   // Right (+X)
  { pos: [-1.18, 0, 0], rot: [0, -Math.PI / 2, 0] }, // Left (-X)
  { pos: [0, 1.18, 0], rot: [-Math.PI / 2, 0, 0] },  // Top (+Y)
  { pos: [0, -1.18, 0], rot: [Math.PI / 2, 0, 0] }   // Bottom (-Y)
];

const faceMeshes = cubeMemories.map((mem, idx) => {
  const dir = faceDirections[idx];
  const geo = new THREE.BoxGeometry(2.05, 2.05, 0.14);
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.85,
    roughness: 0.2
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: createFaceTexture(mem, false),
    roughness: 0.22,
    metalness: 0.15
  });

  // BoxGeometry material order: +X, -X, +Y, -Y, +Z (front), -Z (back)
  const mesh = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat]);
  mesh.rotation.set(...dir.rot);
  mesh.userData = {
    memoryId: idx,
    basePos: new THREE.Vector3(...dir.pos),
    normal: new THREE.Vector3(...dir.pos).normalize()
  };

  // Start far outward so the 6 shards fly in and assemble on load!
  mesh.position.copy(mesh.userData.normal).multiplyScalar(7.5);
  relicGroup.add(mesh);
  return mesh;
});

// Entrance Assembly Animation (6 shards lock into the cube!)
faceMeshes.forEach((mesh, idx) => {
  gsap.to(mesh.position, {
    x: mesh.userData.basePos.x,
    y: mesh.userData.basePos.y,
    z: mesh.userData.basePos.z,
    duration: 1.15,
    delay: 0.25 + idx * 0.08,
    ease: 'back.out(1.4)'
  });
});

// Ambient Starfield
const starCount = 450;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount * 3; i++) {
  starPos[i] = (Math.random() - 0.5) * 26;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starPoints = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.06, transparent: true, opacity: 0.65 })
);
scene.add(starPoints);

// ================= 4. EXPLODED VIEW TOGGLE =================
let isExploded = false;
const explodeBtn = document.getElementById('explodeBtn');

explodeBtn.addEventListener('click', () => {
  isExploded = !isExploded;
  explodeBtn.classList.toggle('active', isExploded);
  explodeBtn.textContent = isExploded ? '✦ ASSEMBLE' : '✦ EXPAND';

  const factor = isExploded ? 2.15 : 1.0;
  faceMeshes.forEach((mesh, idx) => {
    const target = mesh.userData.basePos.clone().multiplyScalar(factor);
    gsap.to(mesh.position, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: 0.85,
      delay: idx * 0.03,
      ease: 'elastic.out(1, 0.55)'
    });
  });
});

// ================= 5. DIRECT 3D RAYCASTING ON THE 6 FACES =================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
let modalOpen = false;

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (modalOpen) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(faceMeshes, false);
  if (hits.length > 0) {
    const clickedMesh = hits[0].object;
    openMemoryFace(clickedMesh);
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (modalOpen) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(faceMeshes, false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

// ================= 6. OPEN FACE + PROGRESSIVE BLUR-REVEAL MODAL =================
const unlockedSet = new Set();
const modalBackdrop = document.getElementById('modalBackdrop');
const memoryCard = document.getElementById('memoryCard');
const blurBox = document.getElementById('blurBox');
const memoryMessage = document.getElementById('memoryMessage');
const frostShield = document.getElementById('frostShield');
const tapClue = document.getElementById('tapClue');

let blurTapsRemaining = 3;
let activeMemoryId = 0;

function openMemoryFace(mesh) {
  resumeMusic();
  modalOpen = true;
  activeMemoryId = mesh.userData.memoryId;
  const mem = cubeMemories[activeMemoryId];

  // Camera smoothly swoops toward the selected face!
  const worldNormal = mesh.userData.normal.clone().applyQuaternion(relicGroup.quaternion);
  const camDist = window.innerWidth < 600 ? 7.8 : 6.0;
  gsap.to(camera.position, {
    x: worldNormal.x * camDist,
    y: worldNormal.y * camDist,
    z: worldNormal.z * camDist,
    duration: 0.85,
    ease: 'power3.out'
  });

  // Populate card colors & text
  memoryCard.style.setProperty('--accent', mem.color);
  memoryCard.style.setProperty('--accent-glow', mem.color + '55');
  document.getElementById('emotionBadge').textContent = mem.badge;
  document.getElementById('emotionTitle').textContent = mem.title;
  memoryMessage.textContent = mem.message;

  // Reset Progressive Blur State (3 taps to clear mist completely)
  blurTapsRemaining = 3;
  memoryMessage.style.filter = 'blur(14px)';
  memoryMessage.style.opacity = '0.45';
  frostShield.style.opacity = '1';
  frostShield.style.pointerEvents = 'auto';
  tapClue.textContent = 'TAP TO CLEAR THE MIST (3 LEFT)';

  // Animate Modal Entrance
  modalBackdrop.classList.add('active');
  gsap.to(modalBackdrop, { opacity: 1, duration: 0.35 });
  gsap.fromTo(memoryCard,
    { scale: 0.82, y: 30, rotationX: -15 },
    { scale: 1, y: 0, rotationX: 0, duration: 0.6, ease: 'back.out(1.5)' }
  );
}

// Progressive Blur Tap Handler
blurBox.addEventListener('click', () => {
  if (blurTapsRemaining <= 0) return;
  blurTapsRemaining--;

  // Subtle tactile bounce
  gsap.fromTo(blurBox, { scale: 0.97 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });

  if (blurTapsRemaining === 2) {
    memoryMessage.style.filter = 'blur(8px)';
    memoryMessage.style.opacity = '0.7';
    frostShield.style.opacity = '0.65';
    tapClue.textContent = 'TAP AGAIN (2 LEFT)';
  } else if (blurTapsRemaining === 1) {
    memoryMessage.style.filter = 'blur(3px)';
    memoryMessage.style.opacity = '0.9';
    frostShield.style.opacity = '0.3';
    tapClue.textContent = 'ONE MORE TAP (1 LEFT)';
  } else {
    // Fully Revealed!
    memoryMessage.style.filter = 'blur(0px)';
    memoryMessage.style.opacity = '1';
    frostShield.style.opacity = '0';
    frostShield.style.pointerEvents = 'none';
    markFaceUnlocked(activeMemoryId);
  }
});

function markFaceUnlocked(id) {
  if (unlockedSet.has(id)) return;
  unlockedSet.add(id);

  const mem = cubeMemories[id];
  const mesh = faceMeshes[id];

  // Update 3D face texture to show "✦ UNLOCKED ✦"
  const newTex = createFaceTexture(mem, true);
  mesh.material[4].map = newTex;
  mesh.material[5].map = newTex;
  mesh.material[4].needsUpdate = true;
  mesh.material[5].needsUpdate = true;

  // Light up constellation node
  const node = document.querySelector(`.node[data-idx="${id}"]`);
  if (node) {
    node.style.setProperty('--node-color', mem.color);
    node.classList.add('unlocked');
  }

  document.getElementById('counterText').textContent = `${unlockedSet.size} / 6 Memories Unlocked`;

  // Fire mini sparkle burst on card
  fireCardSparks(mem.color);

  // Unlock Final 2027 Button once all 6 faces are read!
  if (unlockedSet.size === 6) {
    document.getElementById('counterText').textContent = 'All 6 Memories Unlocked ✦';
    document.getElementById('toEndingBtn').classList.remove('hidden');
  }
}

function fireCardSparks(color) {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  for (let i = 0; i < 32; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const size = gsap.utils.random(5, 10);
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.borderRadius = '50%';
    s.style.background = i % 2 === 0 ? color : '#ffffff';
    s.style.boxShadow = `0 0 10px ${color}`;
    document.body.appendChild(s);

    gsap.set(s, { x: cx, y: cy });
    gsap.to(s, {
      duration: gsap.utils.random(0.8, 1.4),
      physics2D: {
        velocity: gsap.utils.random(180, 480),
        angle: gsap.utils.random(0, 360),
        gravity: 220,
        friction: 0.04
      },
      opacity: 0,
      onComplete: () => s.remove()
    });
  }
}

// Close Modal
document.getElementById('closeCardBtn').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

function closeModal() {
  gsap.to(modalBackdrop, {
    opacity: 0,
    duration: 0.3,
    onComplete: () => {
      modalBackdrop.classList.remove('active');
      modalOpen = false;
    }
  });
}

// 3D Holographic Tilt on Memory Card
const cardGlare = document.getElementById('cardGlare');
memoryCard.addEventListener('pointermove', (e) => {
  const rect = memoryCard.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  gsap.to(memoryCard, {
    rotationY: gsap.utils.mapRange(0, rect.width, -12, 12, x),
    rotationX: gsap.utils.mapRange(0, rect.height, 12, -12, y),
    duration: 0.3
  });
  const gx = gsap.utils.mapRange(0, rect.width, 0, 100, x);
  const gy = gsap.utils.mapRange(0, rect.height, 0, 100, y);
  gsap.to(cardGlare, {
    opacity: 1,
    background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), transparent 65%)`,
    duration: 0.2
  });
});

memoryCard.addEventListener('pointerleave', () => {
  gsap.to(memoryCard, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
  gsap.to(cardGlare, { opacity: 0, duration: 0.3 });
});

// ================= 7. RENDER LOOP =================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Gentle idle spin when user isn't reading a card
  if (!modalOpen) {
    relicGroup.rotation.y += 0.004;
    relicGroup.position.y = Math.sin(t * 1.6) * 0.14;
  }

  // Pulse star core & counter-rotate astrolabe rings
  starCore.rotation.y -= 0.02;
  starCore.rotation.x += 0.015;
  const coreScale = 1 + Math.sin(t * 3) * 0.08;
  starCore.scale.set(coreScale, coreScale, coreScale);

  ring1.rotation.z += 0.008;
  ring1.rotation.y += 0.004;
  ring2.rotation.x -= 0.007;
  ring2.rotation.z -= 0.005;

  starPoints.rotation.y -= 0.001;
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  setResponsiveCamera();
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ================= 8. TRANSITION TO STAGE 4: ENDING.HTML =================
document.getElementById('toEndingBtn').addEventListener('click', () => {
  gsap.timeline({
    onComplete: () => {
      if (bgMusic && !bgMusic.paused) {
        sessionStorage.setItem('musicTime', bgMusic.currentTime.toString());
      }
      window.location.href = 'ending.html';
    }
  })
    .to('#curtainPath', {
      attr: { d: 'M 0,30 Q 50,0 100,30 L 100,100 L 0,100 Z' },
      duration: 0.4,
      ease: 'power2.in'
    })
    .to('#curtainPath', {
      attr: { d: 'M 0,0 Q 50,0 100,0 L 100,100 L 0,100 Z' },
      duration: 0.3,
      ease: 'power2.out'
    });
});