import * as THREE from 'three';

gsap.registerPlugin(SplitText);

// ================= 1. THREE.JS COSMIC PORTAL SCENE =================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030307, 0.035);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = window.innerWidth < 600 ? 18 : 14;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// 1,600 Multi-Colored Starfield Particles
const starCount = 1600;
const starGeo = new THREE.BufferGeometry();
const positions = new Float32Array(starCount * 3);
const colors = new Float32Array(starCount * 3);

const palette = [
  new THREE.Color('#f43f5e'),
  new THREE.Color('#8b5cf6'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#ffffff')
];

for (let i = 0; i < starCount; i++) {
  const i3 = i * 3;
  const radius = 2.5 + Math.random() * 18;
  const angle = Math.random() * Math.PI * 2;
  positions[i3] = Math.cos(angle) * radius;
  positions[i3 + 1] = Math.sin(angle) * radius;
  positions[i3 + 2] = (Math.random() - 0.5) * 60;

  const col = palette[Math.floor(Math.random() * palette.length)];
  colors[i3] = col.r;
  colors[i3 + 1] = col.g;
  colors[i3 + 2] = col.b;
}

starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const starMat = new THREE.PointsMaterial({
  size: 0.14,
  vertexColors: true,
  transparent: true,
  opacity: 0.9
});
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

// 3 Gyroscopic 3D Energy Rings
const ringGroup = new THREE.Group();
const ringSpecs = [
  { r: 4.2, tube: 0.03, color: 0x38bdf8, rx: 0.5, ry: 0.2 },
  { r: 5.0, tube: 0.025, color: 0xf43f5e, rx: -0.4, ry: 0.6 },
  { r: 5.8, tube: 0.02, color: 0xa855f7, rx: 0.2, ry: -0.5 }
];

const rings = ringSpecs.map((spec) => {
  const geo = new THREE.TorusGeometry(spec.r, spec.tube, 16, 120);
  const mat = new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.55 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.set(spec.rx, spec.ry, 0);
  ringGroup.add(mesh);
  return mesh;
});
scene.add(ringGroup);

// Mouse & Touch Parallax Tracking
let pointerX = 0;
let pointerY = 0;
window.addEventListener('pointermove', (e) => {
  pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
});

const warpState = { speed: 0.04, ringSpin: 1 };

function animate() {
  requestAnimationFrame(animate);

  const posAttr = starGeo.attributes.position;
  for (let i = 0; i < starCount; i++) {
    const zIndex = i * 3 + 2;
    posAttr.array[zIndex] += warpState.speed;
    if (posAttr.array[zIndex] > 18) {
      posAttr.array[zIndex] = -42;
    }
  }
  posAttr.needsUpdate = true;
  starField.rotation.z += 0.0015 * warpState.ringSpin;

  rings[0].rotation.z += 0.008 * warpState.ringSpin;
  rings[0].rotation.x += 0.004 * warpState.ringSpin;
  rings[1].rotation.y -= 0.007 * warpState.ringSpin;
  rings[2].rotation.x -= 0.005 * warpState.ringSpin;
  rings[2].rotation.z += 0.006 * warpState.ringSpin;

  camera.position.x += (pointerX * 1.4 - camera.position.x) * 0.05;
  camera.position.y += (-pointerY * 1.4 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  if (!isWarping) {
    camera.position.z = window.innerWidth < 600 ? 18 : 14;
  }
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ================= 2. 3D HOLOGRAPHIC CURSOR-TRACKING TILT CARD =================
const holoCard = document.getElementById('holoCard');
const cardGlare = document.getElementById('cardGlare');

function handleCardTilt(clientX, clientY) {
  if (isWarping) return;
  const rect = holoCard.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;

  // Map cursor position inside card to -16deg .. +16deg 3D tilt
  const rotateY = gsap.utils.mapRange(0, rect.width, -16, 16, x);
  const rotateX = gsap.utils.mapRange(0, rect.height, 16, -16, y);

  gsap.to(holoCard, {
    rotationX: rotateX,
    rotationY: rotateY,
    transformPerspective: 1000,
    duration: 0.35,
    ease: 'power2.out'
  });

  // Move glossy light reflection to follow cursor
  const glareX = gsap.utils.mapRange(0, rect.width, 0, 100, x);
  const glareY = gsap.utils.mapRange(0, rect.height, 0, 100, y);
  gsap.to(cardGlare, {
    opacity: 1,
    background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.32), transparent 65%)`,
    duration: 0.2
  });
}

holoCard.addEventListener('pointermove', (e) => {
  handleCardTilt(e.clientX, e.clientY);
});

holoCard.addEventListener('pointerleave', () => {
  if (isWarping) return;
  gsap.to(holoCard, {
    rotationX: 0,
    rotationY: 0,
    duration: 0.75,
    ease: 'elastic.out(1, 0.45)'
  });
  gsap.to(cardGlare, { opacity: 0, duration: 0.35 });
});

// ================= 3. MULTI-STEP CURIOSITY STORY =================
const storySteps = [
  {
    text: '365 days, a thousand random moments, and somehow the whole year flew by...',
    btn: 'CONTINUE →'
  },
  {
    text: 'Through all the chaos, late talks, and quite days, having you around made 2026 worth remembering.',
    btn: 'ONE MORE THING →'
  },
  {
    text: 'No boring "Happy New Year" this time. There is something special for you',
    btn: 'WHAT IS IT? →'
  },
  {
    text: 'Before stepping into 2027… let’s take one last look at 2026',
    btn: 'OPEN 2026 ✦'
  }
];

let currentStep = 0;
let musicStarted = false;
let isWarping = false;

const split2026 = new SplitText('#year2026', { type: 'chars' });
const split2027 = new SplitText('#year2027', { type: 'chars' });
const storyTextEl = document.getElementById('storyText');
const btnTextEl = document.getElementById('btnText');
const portalBtn = document.getElementById('portalBtn');

// Initial Entrance Animation
const introTl = gsap.timeline();
introTl
  .from(split2026.chars, {
    y: 70,
    opacity: 0,
    rotationX: -90,
    stagger: 0.08,
    duration: 0.9,
    ease: 'back.out(1.7)'
  })
  .from(holoCard, {
    y: 45,
    opacity: 0,
    rotationX: -20,
    scale: 0.92,
    duration: 0.85,
    ease: 'expo.out'
  }, '-=0.5');

// Start Music Helper on First Interaction
function startAudio() {
  if (musicStarted) return;
  const bgMusic = document.getElementById('bgMusic');
  if (bgMusic) {
    bgMusic.volume = 0;
    bgMusic.play().then(() => {
      musicStarted = true;
      gsap.to(bgMusic, { volume: 0.65, duration: 1.5 });
      sessionStorage.setItem('musicPlaying', 'true');
    }).catch(() => {});
  }
}

// Advance Story Step with a 3D Card Flip Impulse
portalBtn.addEventListener('click', () => {
  if (isWarping) return;
  startAudio();

  if (currentStep < storySteps.length - 1) {
    currentStep++;
    const step = storySteps[currentStep];

    document.querySelectorAll('.dot').forEach((d, idx) => {
      d.classList.toggle('active', idx <= currentStep);
    });

    gsap.to(warpState, {
      speed: 0.04 + currentStep * 0.06,
      ringSpin: 1 + currentStep * 0.8,
      duration: 0.8
    });

    // Give the 3D card a tactile kinetic flip impulse when switching beats
    gsap.fromTo(holoCard,
      { rotationY: -18, scale: 0.96 },
      { rotationY: 0, scale: 1, duration: 0.65, ease: 'elastic.out(1, 0.5)' }
    );

    gsap.to(storyTextEl, {
      opacity: 0,
      y: -12,
      duration: 0.2,
      onComplete: () => {
        storyTextEl.textContent = step.text;
        btnTextEl.textContent = step.btn;
        if (currentStep === storySteps.length - 1) {
          portalBtn.classList.add('final-ready');
        }
        gsap.fromTo(storyTextEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
      }
    });

  } else {
    triggerFinalWarp();
  }
});

function triggerFinalWarp() {
  isWarping = true;
  const bgMusic = document.getElementById('bgMusic');

  const warpTl = gsap.timeline({
    onComplete: () => {
      if (bgMusic && !bgMusic.paused) {
        sessionStorage.setItem('musicTime', bgMusic.currentTime.toString());
      }
      window.location.href = 'gift.html';
    }
  });

  warpTl
    .to(holoCard, { scale: 0.82, opacity: 0, rotationX: 25, y: 30, duration: 0.4, ease: 'power2.in' })
    .to(warpState, { speed: 1.5, ringSpin: 6, duration: 1.4, ease: 'power3.in' }, 0)
    .to(camera, { fov: 115, duration: 1.4, ease: 'power3.in', onUpdate: () => camera.updateProjectionMatrix() }, 0)
    .to(ringGroup.scale, { x: 2.8, y: 2.8, z: 2.8, duration: 1.4, ease: 'power2.in' }, 0)

    // Blast 2026 into deep space
    .to(split2026.chars, {
      scale: 2.5,
      opacity: 0,
      y: -60,
      stagger: 0.04,
      duration: 0.5,
      ease: 'power2.in'
    }, 0.1)

    // Slam 2027 in with elastic impact
    .set('#year2027', { opacity: 1 }, 0.55)
    .from(split2027.chars, {
      scale: 0,
      y: 80,
      rotationY: 180,
      stagger: 0.07,
      duration: 0.85,
      ease: 'elastic.out(1, 0.45)'
    }, 0.55)

    // Liquid Curtain Wipe into gift.html
    .to('#curtainPath', {
      attr: { d: 'M 0,30 Q 50,0 100,30 L 100,100 L 0,100 Z' },
      duration: 0.4,
      ease: 'power2.in'
    }, '+=0.7')
    .to('#curtainPath', {
      attr: { d: 'M 0,0 Q 50,0 100,0 L 100,100 L 0,100 Z' },
      duration: 0.3,
      ease: 'power2.out'
    });
}