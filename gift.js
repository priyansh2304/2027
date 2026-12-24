import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

gsap.registerPlugin(Physics2DPlugin, DrawSVGPlugin, SplitText);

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

// Drain liquid curtain downward on page load
gsap.to('#curtainPath', {
  attr: { d: 'M 0,100 Q 50,100 100,100 L 100,100 L 0,100 Z' },
  duration: 0.75,
  ease: 'power3.inOut',
  delay: 0.1
});

// ================= 2. THREE.JS 3D BLOOMING GIFT BOX SCENE =================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05040a, 0.032);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
function setResponsiveCamera() {
  const isMobile = window.innerWidth < 600;
  camera.position.set(0, isMobile ? 3.8 : 3.2, isMobile ? 9.4 : 7.4);
}
setResponsiveCamera();

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4.5;
controls.maxDistance = 13;

// Studio Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.7));

const keyLight = new THREE.SpotLight(0xfff1f2, 55);
keyLight.position.set(5, 9, 6);
scene.add(keyLight);

const rimCyan = new THREE.PointLight(0x38bdf8, 25, 22);
rimCyan.position.set(-5, 3, -4);
scene.add(rimCyan);

const rimRose = new THREE.PointLight(0xf43f5e, 25, 22);
rimRose.position.set(5, 2, -4);
scene.add(rimRose);

const coreLight = new THREE.PointLight(0xfacc15, 0, 14);
coreLight.position.set(0, 0.5, 0);
scene.add(coreLight);

// Materials
const velvetMat = new THREE.MeshStandardMaterial({
  color: 0x881337,
  roughness: 0.38,
  metalness: 0.18
});

const goldMat = new THREE.MeshStandardMaterial({
  color: 0xfacc15,
  roughness: 0.18,
  metalness: 0.9
});

// Master Gift Group
const giftGroup = new THREE.Group();
scene.add(giftGroup);

const size = 2.4;
const height = 1.9;
const wallThick = 0.12;
const half = size / 2;

// Floor
const floor = new THREE.Mesh(new THREE.BoxGeometry(size, wallThick, size), velvetMat);
floor.position.y = -height / 2;
giftGroup.add(floor);

// 4 Hinged Walls (Pivoted at their bottom edge so they bloom outward like a flower!)
function createHingedWall(w, h, d, posX, posZ, rotY) {
  const pivot = new THREE.Group();
  pivot.position.set(posX, -height / 2, posZ);
  pivot.rotation.y = rotY;

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), velvetMat);
  mesh.position.y = h / 2;
  pivot.add(mesh);

  // Gold vertical ribbon strip attached directly to each wall!
  const ribbonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.36, h + 0.02, d + 0.04), goldMat);
  ribbonStrip.position.y = h / 2;
  pivot.add(ribbonStrip);

  giftGroup.add(pivot);
  return { pivot, ribbonStrip };
}

const walls = [
  createHingedWall(size, height, wallThick, 0, half - wallThick / 2, 0),              // Front
  createHingedWall(size, height, wallThick, 0, -half + wallThick / 2, Math.PI),       // Back
  createHingedWall(size, height, wallThick, -half + wallThick / 2, 0, -Math.PI / 2),  // Left
  createHingedWall(size, height, wallThick, half - wallThick / 2, 0, Math.PI / 2)     // Right
];

// Volumetric Golden Light Pillar inside the box (Scales up when opened!)
const beamGeo = new THREE.CylinderGeometry(1.15, 0.55, 6.5, 32, 1, true);
const beamMat = new THREE.MeshBasicMaterial({
  color: 0xfef08a,
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const lightBeam = new THREE.Mesh(beamGeo, beamMat);
lightBeam.position.y = 2.4;
giftGroup.add(lightBeam);

// Glowing Heart/Crystal Core inside
const coreMesh = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.62, 1),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.2,
    roughness: 0.1,
    metalness: 0.9
  })
);
coreMesh.position.y = -0.15;
giftGroup.add(coreMesh);

// 6 Orbiting 3D Memory Shards (Erupt from inside when opened!)
const shardColors = [0xf43f5e, 0x38bdf8, 0xa855f7, 0xfacc15, 0x10b981, 0xfb923c];
const shardGroup = new THREE.Group();
const shards = shardColors.map((col, idx) => {
  const sGeo = new THREE.OctahedronGeometry(0.24, 0);
  const sMat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.8
  });
  const mesh = new THREE.Mesh(sGeo, sMat);
  mesh.scale.set(0, 0, 0);
  mesh.userData.angle = (idx / shardColors.length) * Math.PI * 2;
  shardGroup.add(mesh);
  return mesh;
});
giftGroup.add(shardGroup);

// Removable Lid + Bow
const lidGroup = new THREE.Group();
lidGroup.position.y = height / 2 + 0.16;

const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(size + 0.22, 0.34, size + 0.22), velvetMat);
lidGroup.add(lidMesh);

const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(size + 0.26, 0.36, 0.36), goldMat);
const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, size + 0.26), goldMat);
lidGroup.add(lidRib1, lidRib2);

// Sculpted 3D Bow + Pulsing Target Halo
const bowGroup = new THREE.Group();
bowGroup.position.y = 0.28;

const loopGeo = new THREE.TorusGeometry(0.38, 0.095, 16, 40);
const loop1 = new THREE.Mesh(loopGeo, goldMat);
loop1.position.set(-0.34, 0.12, 0);
loop1.rotation.set(0.3, 0.2, 0.5);

const loop2 = new THREE.Mesh(loopGeo, goldMat);
loop2.position.set(0.34, 0.12, 0);
loop2.rotation.set(0.3, -0.2, -0.5);

const knot = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 20), goldMat);

const haloRing = new THREE.Mesh(
  new THREE.RingGeometry(0.75, 0.83, 48),
  new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
);
haloRing.rotation.x = -Math.PI / 2;
haloRing.position.y = -0.05;

bowGroup.add(loop1, loop2, knot, haloRing);
lidGroup.add(bowGroup);
giftGroup.add(lidGroup);

// Ambient Golden Dust Field
const dustCount = 280;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount * 3; i++) {
  dustPos[i] = (Math.random() - 0.5) * 15;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustPoints = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({ color: 0xfacc15, size: 0.06, transparent: true, opacity: 0.7 })
);
scene.add(dustPoints);

// ================= 3. DIRECT 3D RAYCASTING (CLICK THE 3D BOX DIRECTLY!) =================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  // Ignore if user was dragging to orbit the camera
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(giftGroup.children, true);
  if (hits.length > 0) {
    advanceUnwrap();
  }
});

// Change cursor to pointer when hovering over the 3D gift box
renderer.domElement.addEventListener('pointermove', (e) => {
  if (unwrapStage >= 2) {
    renderer.domElement.style.cursor = 'grab';
    return;
  }
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(giftGroup.children, true);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

// ================= 4. 2-STAGE UNWRAP & FLOWER-BLOOM REVEAL =================
let unwrapStage = 0; // 0 = Tied, 1 = Untied, 2 = Bloomed Open
const promptMain = document.getElementById('promptMain');
const fallbackBtn = document.getElementById('fallbackBtn');

fallbackBtn.addEventListener('click', advanceUnwrap);

function advanceUnwrap() {
  resumeMusic();

  if (unwrapStage === 0) {
    // STAGE 1: UNTIE & PEEL RIBBONS OFF THE 3D BOX
    unwrapStage = 1;
    promptMain.textContent = 'Ribbon untied! Tap the box again to open it ✦';
    fallbackBtn.textContent = 'TAP BOX OR HERE TO OPEN ✦';

    const wallRibbons = walls.map((w) => w.ribbonStrip);

    gsap.timeline()
      .to(bowGroup.rotation, { y: Math.PI * 3, duration: 0.65, ease: 'power2.in' })
      .to(bowGroup.scale, { x: 0, y: 0, z: 0, duration: 0.35, ease: 'back.in(2)' }, '-=0.2')
      .to([...wallRibbons.map((r) => r.scale), lidRib1.scale, lidRib2.scale], {
        x: 1.35,
        y: 0.01,
        z: 1.35,
        duration: 0.45,
        ease: 'power2.out'
      }, '-=0.2')
      .set([...wallRibbons, lidRib1, lidRib2, bowGroup], { visible: false })
      // Excited anticipation shake!
      .to(giftGroup.rotation, { z: 0.09, duration: 0.07, yoyo: true, repeat: 5 });

  } else if (unwrapStage === 1) {
    // STAGE 2: LID FLIES OFF, WALLS BLOOM OPEN, LIGHT BEAM & 6 SHARDS ORBIT!
    unwrapStage = 2;

    gsap.to(['#topPrompt', '#bottomHint'], { opacity: 0, y: 15, pointerEvents: 'none', duration: 0.35 });

    const openTl = gsap.timeline();
    openTl
      // Smoothly position camera & box
      .to(camera.position, {
        x: 0,
        y: window.innerWidth < 600 ? 4.4 : 3.6,
        z: window.innerWidth < 600 ? 9.6 : 7.6,
        duration: 1.1,
        ease: 'power3.inOut'
      }, 0)
      .to(giftGroup.position, { y: -0.9, duration: 1, ease: 'power3.out' }, 0)

      // Launch lid upward & dissolve
      .to(lidGroup.position, { y: 6, x: -2, z: -1.5, duration: 1.1, ease: 'power3.out' }, 0.05)
      .to(lidGroup.rotation, { x: -1.5, z: 0.9, duration: 1.1 }, 0.05)
      .to(lidGroup.scale, { x: 0, y: 0, z: 0, duration: 0.4 }, 0.75)

      // Hinge all 4 velvet walls outward like a blooming flower!
      .to(walls.map((w) => w.pivot.rotation), {
        x: 1.15,
        duration: 1.0,
        stagger: 0.06,
        ease: 'elastic.out(1, 0.55)'
      }, 0.2)

      // Ignite volumetric light pillar & core light
      .to(beamMat, { opacity: 0.32, duration: 0.9, ease: 'power2.out' }, 0.25)
      .to(coreLight, { intensity: 40, duration: 0.9 }, 0.25)
      .to(coreMesh.position, { y: 0.95, duration: 1.1, ease: 'elastic.out(1, 0.5)' }, 0.25)

      // Erupt the 6 3D crystal shards into an orbiting halo!
      .to(shards.map((s) => s.scale), {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.8,
        stagger: 0.06,
        ease: 'back.out(2)'
      }, 0.35)

      // Fire GSAP Physics2D Celebration Confetti Fountain!
      .add(() => launchConfettiBurst(), 0.25)

      // Reveal the 3D Holographic Card + DrawSVG Flourish
      .to('#holoReveal', {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: 'back.out(1.4)',
        onStart: () => document.getElementById('holoReveal').classList.add('active')
      }, 0.75)
      .from('#flourishPath', { drawSVG: 0, duration: 1.1, ease: 'power2.inOut' }, 0.95);
  }
}

// ================= 5. GSAP PHYSICS2D CONFETTI FOUNTAIN =================
function launchConfettiBurst() {
  const colors = ['#f43f5e', '#facc15', '#38bdf8', '#a855f7', '#10b981'];
  const originX = window.innerWidth / 2;
  const originY = window.innerHeight * 0.52;

  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti';
    const isStrip = Math.random() > 0.4;
    const size = gsap.utils.random(6, 13);
    const color = colors[Math.floor(Math.random() * colors.length)];

    piece.style.width = isStrip ? `${size * 1.6}px` : `${size}px`;
    piece.style.height = isStrip ? `${size * 0.6}px` : `${size}px`;
    piece.style.borderRadius = isStrip ? '2px' : '50%';
    piece.style.background = color;
    piece.style.boxShadow = `0 0 10px ${color}`;
    document.body.appendChild(piece);

    gsap.set(piece, { x: originX, y: originY });

    gsap.to(piece, {
      duration: gsap.utils.random(1.6, 2.5),
      physics2D: {
        velocity: gsap.utils.random(420, 920),
        angle: gsap.utils.random(225, 315),
        gravity: 650,
        friction: 0.03
      },
      rotation: gsap.utils.random(-600, 600),
      opacity: 0,
      ease: 'power1.in',
      onComplete: () => piece.remove()
    });
  }
}

// ================= 6. 3D HOLOGRAPHIC CARD CURSOR TILT =================
const holoReveal = document.getElementById('holoReveal');
const cardGlare = document.getElementById('cardGlare');

holoReveal.addEventListener('pointermove', (e) => {
  const rect = holoReveal.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const rotateY = gsap.utils.mapRange(0, rect.width, -14, 14, x);
  const rotateX = gsap.utils.mapRange(0, rect.height, 14, -14, y);

  gsap.to(holoReveal, {
    rotationX: rotateX,
    rotationY: rotateY,
    transformPerspective: 1000,
    duration: 0.35,
    ease: 'power2.out'
  });

  const gx = gsap.utils.mapRange(0, rect.width, 0, 100, x);
  const gy = gsap.utils.mapRange(0, rect.height, 0, 100, y);
  gsap.to(cardGlare, {
    opacity: 1,
    background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(255, 255, 255, 0.3), transparent 65%)`,
    duration: 0.2
  });
});

holoReveal.addEventListener('pointerleave', () => {
  gsap.to(holoReveal, { rotationX: 0, rotationY: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
  gsap.to(cardGlare, { opacity: 0, duration: 0.35 });
});

// ================= 7. RENDER LOOP =================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (unwrapStage < 2) {
    giftGroup.position.y = Math.sin(t * 1.8) * 0.12;
    giftGroup.rotation.y += 0.004;
    // Pulse target ring on the bow
    const s = 1 + Math.sin(t * 4) * 0.14;
    haloRing.scale.set(s, s, 1);
  } else {
    // Rotate glowing core & orbit the 6 crystal shards around it!
    coreMesh.rotation.y += 0.025;
    coreMesh.rotation.x += 0.015;
    coreMesh.position.y = 0.95 + Math.sin(t * 2.5) * 0.12;

    shards.forEach((shard, idx) => {
      const orbitAngle = shard.userData.angle + t * 0.95;
      const radius = 2.15;
      shard.position.x = Math.cos(orbitAngle) * radius;
      shard.position.z = Math.sin(orbitAngle) * radius;
      shard.position.y = 1.0 + Math.sin(t * 2.2 + idx) * 0.28;
      shard.rotation.y += 0.03;
      shard.rotation.x += 0.02;
    });
  }

  dustPoints.rotation.y -= 0.0015;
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

// ================= 8. LIQUID TRANSITION TO CUBE.HTML =================
document.getElementById('toCubeBtn').addEventListener('click', () => {
  gsap.timeline({
    onComplete: () => {
      if (bgMusic && !bgMusic.paused) {
        sessionStorage.setItem('musicTime', bgMusic.currentTime.toString());
      }
      window.location.href = 'cube.html';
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