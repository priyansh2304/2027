import * as THREE from 'three';

gsap.registerPlugin(Physics2DPlugin, DrawSVGPlugin, SplitText);

// ================= 1. CONTINUOUS AUDIO & DRAIN LIQUID CURTAIN =================
const bgMusic = document.getElementById('bgMusic');
function resumeMusic() {
  if (!bgMusic) return;
  if (sessionStorage.getItem('musicPlaying') === 'true' && bgMusic.paused) {
    const savedTime = parseFloat(sessionStorage.getItem('musicTime') || '0');
    if (bgMusic.currentTime < 0.1 && savedTime > 0) {
      bgMusic.currentTime = savedTime;
    }
    bgMusic.volume = 0.7;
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

// ================= 2. THREE.JS MIDNIGHT SKY, LANTERNS & GOLDEN SUPERNOVA =================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05040c, 0.022);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = window.innerWidth < 600 ? 15 : 12;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Ambient Warm & Celestial Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const goldLight = new THREE.PointLight(0xfacc15, 45, 30);
goldLight.position.set(0, 2, 4);
scene.add(goldLight);

// 2A. 1,400 Sparkling Night-Sky Stars
const starCount = 1400;
const starGeo = new THREE.BufferGeometry();
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
const starPalette = [
  new THREE.Color('#fde047'),
  new THREE.Color('#f43f5e'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#ffffff')
];

for (let i = 0; i < starCount; i++) {
  const i3 = i * 3;
  starPositions[i3] = (Math.random() - 0.5) * 42;
  starPositions[i3 + 1] = (Math.random() - 0.5) * 32;
  starPositions[i3 + 2] = (Math.random() - 0.5) * 28 - 4;

  const c = starPalette[Math.floor(Math.random() * starPalette.length)];
  starColors[i3] = c.r;
  starColors[i3 + 1] = c.g;
  starColors[i3 + 2] = c.b;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starPoints = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.85 })
);
scene.add(starPoints);

// 2B. Celestial Golden Crown Rings behind the 2027 Banner
const crownGroup = new THREE.Group();
crownGroup.position.set(0, 2.2, -3);
scene.add(crownGroup);

const halo1 = new THREE.Mesh(
  new THREE.TorusGeometry(3.6, 0.025, 16, 120),
  new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.35 })
);
halo1.rotation.x = 0.4;

const halo2 = new THREE.Mesh(
  new THREE.TorusGeometry(4.4, 0.02, 16, 120),
  new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.3 })
);
halo2.rotation.y = 0.5;
crownGroup.add(halo1, halo2);

// 2C. Rising 3D Glowing Sky Lanterns
const lanterns = [];
const lanternGeo = new THREE.CylinderGeometry(0.24, 0.17, 0.46, 16);
const lanternMat = new THREE.MeshStandardMaterial({
  color: 0xfef08a,
  emissive: 0xf59e0b,
  emissiveIntensity: 1.9,
  roughness: 0.3,
  transparent: true,
  opacity: 0.92
});

function spawnLantern(xPos = null, yPos = null) {
  const mesh = new THREE.Mesh(lanternGeo, lanternMat);
  mesh.position.set(
    xPos !== null ? xPos : (Math.random() - 0.5) * 18,
    yPos !== null ? yPos : -9 - Math.random() * 10,
    (Math.random() - 0.5) * 12 - 2
  );
  mesh.userData = {
    speedY: 0.018 + Math.random() * 0.022,
    swayOffset: Math.random() * Math.PI * 2,
    swaySpeed: 0.8 + Math.random() * 0.8
  };
  scene.add(mesh);
  lanterns.push(mesh);
}

for (let i = 0; i < 26; i++) {
  spawnLantern((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18);
}

// Mouse / Touch Parallax
let pointerX = 0;
let pointerY = 0;
window.addEventListener('pointermove', (e) => {
  pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  starPoints.rotation.y += 0.0008;
  halo1.rotation.z += 0.005;
  halo2.rotation.z -= 0.004;
  halo2.rotation.x += 0.003;

  // Drift sky lanterns upward gently
  lanterns.forEach((l) => {
    l.position.y += l.userData.speedY;
    l.position.x += Math.sin(t * l.userData.swaySpeed + l.userData.swayOffset) * 0.005;
    if (l.position.y > 11) {
      l.position.y = -10;
      l.position.x = (Math.random() - 0.5) * 18;
    }
  });

  camera.position.x += (pointerX * 1.1 - camera.position.x) * 0.04;
  camera.position.y += (-pointerY * 1.1 - camera.position.y) * 0.04;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.position.z = window.innerWidth < 600 ? 15 : 12;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ================= 3. GSAP PHYSICS2D MULTI-RING SKY FIREWORKS =================
const fwPalettes = [
  ['#facc15', '#fef08a', '#f59e0b'], // 24K Gold
  ['#f43f5e', '#fb7185', '#fde047'], // Crimson & Gold
  ['#38bdf8', '#c084fc', '#ffffff'], // Electric Cyan & Violet
  ['#10b981', '#34d399', '#fef08a']  // Emerald Spark
];

function launchFirework(x, y, count = 65) {
  const palette = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];

  for (let i = 0; i < count; i++) {
    const spark = document.createElement('div');
    spark.className = 'fw-spark';
    const size = gsap.utils.random(4, 9);
    const color = palette[i % palette.length];

    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.borderRadius = '50%';
    spark.style.background = color;
    spark.style.boxShadow = `0 0 12px ${color}, 0 0 22px ${color}`;
    document.body.appendChild(spark);

    gsap.set(spark, { x, y });

    // Create double-ring concentric firework shell!
    const isOuterRing = i % 2 === 0;
    const speed = isOuterRing ? gsap.utils.random(260, 520) : gsap.utils.random(110, 240);

    gsap.to(spark, {
      duration: gsap.utils.random(1.2, 2.0),
      physics2D: {
        velocity: speed,
        angle: gsap.utils.random(0, 360),
        gravity: 260,
        friction: 0.035
      },
      scale: 0.2,
      opacity: 0,
      ease: 'power1.out',
      onComplete: () => spark.remove()
    });
  }
}

function triggerGrandShow() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const bursts = [
    { x: w * 0.25, y: h * 0.24, delay: 0 },
    { x: w * 0.75, y: h * 0.22, delay: 0.25 },
    { x: w * 0.50, y: h * 0.18, delay: 0.5 },
    { x: w * 0.20, y: h * 0.42, delay: 0.8 },
    { x: w * 0.80, y: h * 0.40, delay: 1.05 }
  ];
  bursts.forEach((b) => {
    gsap.delayedCall(b.delay, () => launchFirework(b.x, b.y, 70));
  });
}

// Tap anywhere in the background sky to launch a firework + release a 3D lantern!
window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.finale-card')) return;
  resumeMusic();
  launchFirework(e.clientX, e.clientY, 55);

  // Convert screen tap X to 3D world X and release a rising wish lantern
  const worldX = ((e.clientX / window.innerWidth) - 0.5) * 14;
  const worldY = -((e.clientY / window.innerHeight) - 0.5) * 8;
  spawnLantern(worldX, worldY);
});

// ================= 4. MIDNIGHT ARRIVAL CHOREOGRAPHY (2026 -> HAPPY NEW YEAR 2027) =================
const splitOld = new SplitText('#oldYear', { type: 'chars' });
const splitHny = new SplitText('#hnyLine', { type: 'chars' });
const split2027 = new SplitText('#big2027', { type: 'chars' });

const midnightTl = gsap.timeline({ delay: 0.55 });

midnightTl
  // 1. Show 2026 & Countdown Tick
  .from('#preTitle', { opacity: 0, y: -15, duration: 0.5 })
  .from(splitOld.chars, {
    opacity: 0,
    y: 30,
    stagger: 0.06,
    duration: 0.6,
    ease: 'back.out(1.7)'
  }, '<')

  // 2. Dissolve 2026 into stardust at midnight
  .to(splitOld.chars, {
    opacity: 0,
    y: -50,
    scale: 1.6,
    stagger: 0.05,
    duration: 0.55,
    ease: 'power2.in'
  }, '+=0.65')
  .to('#preTitle', {
    opacity: 0,
    duration: 0.25,
    onComplete: () => {
      document.getElementById('preTitle').textContent = '✦ MIDNIGHT HAS ARRIVED ✦';
      gsap.to('#preTitle', { opacity: 1, duration: 0.4 });
    }
  }, '-=0.35')

  // 3. Ignite "HAPPY NEW YEAR 2027" + Fire Grand Fireworks!
  .set('#newYearLockup', { opacity: 1 })
  .add(() => triggerGrandShow())
  .from(splitHny.chars, {
    opacity: 0,
    y: 25,
    stagger: 0.03,
    duration: 0.55,
    ease: 'power3.out'
  })
  .from(split2027.chars, {
    scale: 0,
    y: 75,
    rotationY: 180,
    stagger: 0.08,
    duration: 0.95,
    ease: 'elastic.out(1, 0.42)'
  }, '-=0.35')

  // 4. Reveal the 3D Holographic Keepsake Letter + DrawSVG Golden Heart
  .to('#finaleCard', {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 0.9,
    ease: 'back.out(1.3)'
  }, '-=0.35')
  .from('#heartPath', {
    drawSVG: 0,
    duration: 1.3,
    ease: 'power2.inOut'
  }, '-=0.5')
  .to('#skyHint', { opacity: 1, duration: 0.6 }, '-=0.4');

// ================= 5. 3D HOLOGRAPHIC CARD CURSOR TILT =================
const finaleCard = document.getElementById('finaleCard');
const cardGlare = document.getElementById('cardGlare');

finaleCard.addEventListener('pointermove', (e) => {
  const rect = finaleCard.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  gsap.to(finaleCard, {
    rotationY: gsap.utils.mapRange(0, rect.width, -12, 12, x),
    rotationX: gsap.utils.mapRange(0, rect.height, 12, -12, y),
    transformPerspective: 1000,
    duration: 0.35,
    ease: 'power2.out'
  });

  const gx = gsap.utils.mapRange(0, rect.width, 0, 100, x);
  const gy = gsap.utils.mapRange(0, rect.height, 0, 100, y);
  gsap.to(cardGlare, {
    opacity: 1,
    background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), transparent 65%)`,
    duration: 0.2
  });
});

finaleCard.addEventListener('pointerleave', () => {
  gsap.to(finaleCard, { rotationX: 0, rotationY: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
  gsap.to(cardGlare, { opacity: 0, duration: 0.35 });
});

// ================= 6. BUTTON ACTIONS: FIREWORKS & REPLAY =================
document.getElementById('fireworkBtn').addEventListener('click', () => {
  triggerGrandShow();
});

document.getElementById('replayBtn').addEventListener('click', () => {
  gsap.timeline({
    onComplete: () => {
      if (bgMusic && !bgMusic.paused) {
        sessionStorage.setItem('musicTime', bgMusic.currentTime.toString());
      }
      window.location.href = 'intro.html';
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