// kursor custom 
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ringX = mouseX;
let ringY = mouseY;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  dot.style.left = mouseX + 'px';
  dot.style.top = mouseY + 'px';
});

function animateCursorRing(){
  ringX += (mouseX - ringX) * 0.18;
  ringY += (mouseY - ringY) * 0.18;
  ring.style.left = ringX + 'px';
  ring.style.top = ringY + 'px';
  requestAnimationFrame(animateCursorRing);
}
animateCursorRing();

const interactiveSelector = 'a, button, .project-window, .status-card, .timeline-card, .cert-chip, .theme-toggle, .contact-icon-card';
document.querySelectorAll(interactiveSelector).forEach((el) => {
  el.addEventListener('mouseenter', () => ring.classList.add('active'));
  el.addEventListener('mouseleave', () => ring.classList.remove('active'));
});

/* efek bintang tiap kali diklik- */
const sparkleChars = ['✦', '✧', '★', '✳'];
document.addEventListener('click', (e) => {
  const sparkleCount = 3;
  for (let i = 0; i < sparkleCount; i++){
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.textContent = sparkleChars[Math.floor(Math.random() * sparkleChars.length)];
    sparkle.style.left = (e.clientX + (Math.random() * 30 - 15)) + 'px';
    sparkle.style.top = (e.clientY + (Math.random() * 30 - 15)) + 'px';
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 750);
  }
});

/* background angka biner + sparkle melayang */
const floatBg = document.getElementById('floatBg');
const bitCharacters = ['0', '1'];

function spawnFloatingBit(){
  const bit = document.createElement('span');
  const isStar = Math.random() < 0.30; 
  bit.className = isStar ? 'bit star' : 'bit';
  bit.textContent = isStar ? '✦' : bitCharacters[Math.floor(Math.random() * bitCharacters.length)];

  const duration = 10 + Math.random() * 12; // lama animasi, biar tiap bit beda kecepatan
  const delay = Math.random() * 14;
  const leftPos = Math.random() * 100;
  const size = 0.7 + Math.random() * 0.9;

  bit.style.left = leftPos + 'vw';
  bit.style.fontSize = size + 'rem';
  bit.style.animationDuration = duration + 's';
  bit.style.animationDelay = delay + 's';

  floatBg.appendChild(bit);
}

// jumlah bit disesuaikan sama lebar layar, biar di hp gak kebanyakan
const bitCount = window.innerWidth < 640 ? 22 : 42;
for (let i = 0; i < bitCount; i++){
  spawnFloatingBit();
}

/* navigasi: klik tab -> scroll halus ke section */
const tabButtons = document.querySelectorAll('#tabs button[data-target]');
const sections = document.querySelectorAll('main .panel');
const underline = document.getElementById('underline');
const tabsNav = document.getElementById('tabs');

function moveUnderlineTo(button){
  const navRect = tabsNav.getBoundingClientRect();
  const btnRect = button.getBoundingClientRect();

  underline.style.left =
    `${btnRect.left - navRect.left + tabsNav.scrollLeft}px`;

  underline.style.width = `${btnRect.width}px`;

  const targetId = button.dataset.target;

  const tone =
    targetId === 'experience' ? 'var(--accent-b)' :
    targetId === 'projects'   ? 'var(--accent-c)' :
    targetId === 'contact'    ? 'var(--accent-d)' :
                                'var(--accent-a)';

  underline.style.background = tone;
}

function setActiveTab(targetId){
  tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.target === targetId));
  const activeBtn = [...tabButtons].find((btn) => btn.dataset.target === targetId);
  if (activeBtn) moveUnderlineTo(activeBtn);
}

// semua tombol yang punya data-target (termasuk yang di luar navbar, misal "see projects") ikut scroll
document.querySelectorAll('[data-target]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// pas halaman discroll, cek section mana yang lagi kelihatan -> highlight tab yang sesuai
const scrollSpy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting){
      setActiveTab(entry.target.id);
    }
  });
}, { threshold: 0.4 });
sections.forEach((section) => scrollSpy.observe(section));

window.addEventListener('load', () => setActiveTab('home'));
window.addEventListener('resize', () => {
  const current = document.querySelector('#tabs button.active');
  if (current) moveUnderlineTo(current);
});

/* animasi "muncul pelan2" pas discroll */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting){
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal, .timeline-item').forEach((el) => revealObserver.observe(el));


/* tombol bintang buka pdf di tab baru */
const resumeStarBtn = document.getElementById('resumeStarBtn');

resumeStarBtn.addEventListener('click', () => {
  // reset dulu class-nya biar animasi bisa jalan lagi walau diklik berkali-kali
  resumeStarBtn.classList.remove('firing');
  void resumeStarBtn.offsetWidth; // trik biar browser "restart" animasinya
  resumeStarBtn.classList.add('firing');

  // kasih jeda dikit biar animasi bintangnya sempat kelihatan sebelum tab baru kebuka
  setTimeout(() => {
    window.open('535240015_CV.pdf', '_blank');
  }, 280);

  setTimeout(() => resumeStarBtn.classList.remove('firing'), 600);
});


/* klik sertifikat */
document.querySelectorAll('.cert-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const pdfFile = chip.dataset.pdf;
    window.open(pdfFile, '_blank');
  });
});

/* kotak yang miring 3d ngikutin mouse (project card, kartu status.js, kartu experience) + klik buka github */
document.querySelectorAll('[data-tilt]').forEach((card) => {
  // kartu project dibuat lebih "mantap" tiltnya drpd kartu lain, biar lebih nonjol
  const isProjectCard = card.classList.contains('project-window');
  const strength = isProjectCard ? 20 : 10;
  const hoverScale = isProjectCard ? 1.035 : 1.01;

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateX = (py - 0.5) * -strength;
    const rotateY = (px - 0.5) * strength;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${hoverScale})`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
  });
  card.addEventListener('click', () => {
    const url = card.dataset.link;
    if (url) window.open(url, '_blank');
  });
});

/* bentuk 3d yang melayang di halaman home (pakai three.js) */
let renderer, scene, camera;
let floatingShapes = [];

function getAccentColorsFromCss(){
  const styles = getComputedStyle(document.documentElement);
  return [
    new THREE.Color(styles.getPropertyValue('--accent-a').trim() || '#eaff3d'),
    new THREE.Color(styles.getPropertyValue('--accent-b').trim() || '#3d5aff'),
    new THREE.Color(styles.getPropertyValue('--accent-c').trim() || '#b026ff'),
  ];
}

function updateShapeColors(){
  const colors = getAccentColorsFromCss();
  floatingShapes.forEach((shape, i) => {
    shape.material.color = colors[i % colors.length];
  });
}

function initThreeScene(){
  const canvas = document.getElementById('hero-canvas');
  const homeSection = document.getElementById('home');

  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(homeSection.clientWidth, homeSection.clientHeight);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, homeSection.clientWidth / homeSection.clientHeight, 0.1, 100);
  camera.position.z = 9;

  const shapeGeometries = [
    new THREE.IcosahedronGeometry(1.6, 0),
    new THREE.TorusGeometry(1.1, 0.35, 8, 60),
    new THREE.OctahedronGeometry(1.3, 0),
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.TorusKnotGeometry(0.8, 0.22, 80, 10),
  ];
  const shapePositions = [ [3.2, 1.4, -2], [-3.4, -1.2, -1], [1.6, -2.4, -3], [-2.2, 2.2, -2.5], [3.6, -1.8, -3.5] ];
  const colors = getAccentColorsFromCss();

  shapeGeometries.forEach((geometry, i) => {
    const material = new THREE.MeshBasicMaterial({
      color: colors[i % colors.length],
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...shapePositions[i]);
    scene.add(mesh);
    floatingShapes.push(mesh);
  });

  animateThreeScene();
}

function animateThreeScene(){
  requestAnimationFrame(animateThreeScene);
  floatingShapes.forEach((shape, i) => {
    shape.rotation.x += 0.0025 + i * 0.0004;
    shape.rotation.y += 0.0035;
  });
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  if (!renderer) return;
  const homeSection = document.getElementById('home');
  renderer.setSize(homeSection.clientWidth, homeSection.clientHeight);
  camera.aspect = homeSection.clientWidth / homeSection.clientHeight;
  camera.updateProjectionMatrix();
});

// three.js dimuat pakai "defer" jadi baru siap setelah html selesai, makanya ditunggu dulu
window.addEventListener('load', () => {
  if (typeof THREE !== 'undefined'){
    initThreeScene();
  }
});

const menuToggle = document.getElementById('menuToggle');
const tabMenu = document.getElementById('tabMenu');

menuToggle.addEventListener('click', () => {
  const isOpen = tabMenu.classList.toggle('open');

  menuToggle.classList.toggle('open', isOpen);
  menuToggle.setAttribute(
    'aria-label',
    isOpen ? 'Close navigation' : 'Open navigation'
  );
});

tabMenu.querySelectorAll('button[data-target]').forEach((button) => {
  button.addEventListener('click', () => {
    tabMenu.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  });
});