// THE DROWNING ARCHIVE — a 3D escape room (three.js, vendored, fully offline).
// World rule: every wrong drawer raises the water one shelf. You are Mira, keeper of a
// flooding underground archive. Three locks hold the iron door: a brass key hidden in
// drawer seven, a code written in plain sight on the tide chart (7-3-9), and a wheel
// that needs its handle from the high shelf. Get out with the archive book in 8 minutes.
//
// Views: the room / the desk / the aisle / the door (buttons, or click the furniture).
// Screenshots are real renders via ?shot=1..4 (room, desk, aisle, escape).

import * as THREE from 'three';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

// ---------------------------------------------------------------- renderer / scene
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.32;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1c24);
scene.fog = new THREE.Fog(0x0a1c24, 16, 34);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// One warm source (Mira's lantern) against cool flood-water fill: warm/cool contrast.
scene.add(new THREE.HemisphereLight(0xa8ccd4, 0x3a2818, 1.3));
const coolFill = new THREE.DirectionalLight(0x9fd4e0, 1.05);
coolFill.position.set(-6, 9, 7); scene.add(coolFill);
const lanternLight = new THREE.PointLight(0xffb45e, 34, 16, 1.8);
lanternLight.castShadow = true;
lanternLight.shadow.mapSize.set(1024, 1024);
lanternLight.shadow.bias = -0.004;
scene.add(lanternLight);
const doorLight = new THREE.PointLight(0xffe6b0, 0, 14, 1.6);
doorLight.position.set(4.6, 2.6, -5.2); scene.add(doorLight);
const sconceLight = new THREE.PointLight(0xffc978, 30, 12, 1.8);
sconceLight.position.set(4.0, 3.8, -3.7); scene.add(sconceLight);
const chartLight = new THREE.PointLight(0xbfd9d2, 10, 9, 1.8);
chartLight.position.set(-0.4, 3.4, -3.6); scene.add(chartLight);

// ---------------------------------------------------------------- procedural textures
function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = a => a[Math.floor(rnd() * a.length)];

const stoneTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4a4238'; g.fillRect(0, 0, w, h);
  const bh = 64;
  for (let y = 0; y < h / bh; y++) {
    const off = (y % 2) * 85;
    for (let x = -1; x < 4; x++) {
      const tone = 62 + rnd() * 34;
      g.fillStyle = `rgb(${tone + 14},${tone + 2},${tone - 12})`;
      g.fillRect(x * 170 + off + 3, y * bh + 3, 164, bh - 6);
      g.fillStyle = 'rgba(255,240,210,0.07)';
      g.fillRect(x * 170 + off + 3, y * bh + 3, 164, 7);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.12})`;
        g.fillRect(x * 170 + off + rnd() * 160, y * bh + rnd() * bh, 3 + rnd() * 9, 2 + rnd() * 4);
      }
    }
  }
  // damp streaks running down
  for (let i = 0; i < 22; i++) {
    const x = rnd() * w; g.fillStyle = `rgba(28,52,48,${0.10 + rnd() * 0.16})`;
    g.fillRect(x, rnd() * h * 0.4, 4 + rnd() * 10, 140 + rnd() * 320);
  }
}, [3, 1.6]);

const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#33302c'; g.fillRect(0, 0, w, h);
  const s = 128;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const tone = 46 + rnd() * 22;
    g.fillStyle = `rgb(${tone + 8},${tone + 4},${tone - 4})`;
    g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x * s + 14, y * s + s / 2); g.lineTo(x * s + s - 14, y * s + s / 2); g.stroke();
    for (let i = 0; i < 30; i++) {
      g.fillStyle = `rgba(0,0,0,${0.06 + rnd() * 0.14})`;
      g.fillRect(x * s + rnd() * s, y * s + rnd() * s, 2 + rnd() * 7, 2 + rnd() * 4);
    }
  }
}, [4, 4]);

function woodTex(base, dark) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(${dark},${0.10 + rnd() * 0.22})`;
      g.lineWidth = 1 + rnd() * 3;
      const y = rnd() * h;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 3);
      g.stroke();
    }
    for (let i = 0; i < 5; i++) { // knots
      const x = rnd() * w, y = rnd() * h;
      g.strokeStyle = `rgba(${dark},0.5)`; g.lineWidth = 2;
      g.beginPath(); g.ellipse(x, y, 5 + rnd() * 6, 3 + rnd() * 4, 0, 0, 7); g.stroke();
    }
  }, [1, 1]);
}
const shelfWood = woodTex('#5d3d22', '30,16,6');
const deskWood = woodTex('#6e4a28', '36,20,8');

const signTex = canvasTex(1024, 128, (g, w, h) => {
  g.fillStyle = '#3d2812'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d8a24a'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#ffd98a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 34px Georgia, serif';
  g.fillText('EVERY WRONG DRAWER RAISES THE WATER ONE SHELF', w / 2, h / 2 + 2);
});

const chartTex = canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8a6a38'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#3d2c14'; g.textAlign = 'center';
  g.font = 'bold 44px Georgia, serif'; g.fillText('TIDE CHART', w / 2, 78);
  g.font = 'italic 27px Georgia, serif'; g.fillStyle = '#6a4d22';
  g.fillText('the river keeps three numbers', w / 2, 122);
  // tide curve
  g.strokeStyle = '#2a6a7a'; g.lineWidth = 6; g.beginPath();
  for (let x = 0; x <= w - 90; x += 6) {
    const y = 300 - Math.sin(x / (w - 90) * Math.PI * 2.2) * 78;
    x === 0 ? g.moveTo(45 + x, y) : g.lineTo(45 + x, y);
  }
  g.stroke();
  g.strokeStyle = 'rgba(90,70,40,0.4)'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(45, 215 + i * 58); g.lineTo(w - 45, 215 + i * 58); g.stroke(); }
  // the clue, hidden in plain sight, huge
  g.fillStyle = '#8a2a1a'; g.font = 'bold 132px Georgia, serif';
  g.fillText('7 · 3 · 9', w / 2, 545);
  g.fillStyle = '#6a4d22'; g.font = 'italic 26px Georgia, serif';
  g.fillText('drawer, then door — in that order', w / 2, 600);
});

const clockTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#efe3c2'; g.beginPath(); g.arc(256, 256, 248, 0, 7); g.fill();
  g.strokeStyle = '#5d3d22'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.stroke();
  g.fillStyle = '#3d2c14'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const roman = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  g.font = 'bold 52px Georgia, serif';
  roman.forEach((r, i) => {
    const a = i / 12 * Math.PI * 2 - Math.PI / 2;
    g.fillText(r, 256 + Math.cos(a) * 182, 256 + Math.sin(a) * 182);
  });
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2;
    g.fillRect(256 + Math.cos(a) * 222 - 2, 256 + Math.sin(a) * 222 - 2, 4, 4);
  }
});

function labelTex(lines, opts = {}) {
  const { w = 256, h = 128, bg = '#2c1c0e', fg = '#ffd98a', font = 54, border = '#d8a24a' } = opts;
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lh = font * 1.18, y0 = h / 2 - (lines.length - 1) * lh / 2;
    lines.forEach((ln, i) => {
      g.font = `bold ${i === 0 ? font : font * 0.72}px Georgia, serif`;
      g.fillText(ln, w / 2, y0 + i * lh);
    });
  });
}
const paperTex = canvasTex(256, 320, (g, w, h) => {
  g.fillStyle = '#ecdfc0'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(80,60,30,0.75)';
  for (let y = 42; y < h - 30; y += 26) g.fillRect(28, y, w - 56 - rnd() * 60, 5);
  g.fillStyle = '#8a2a1a'; g.beginPath(); g.arc(w - 52, h - 52, 26, 0, 7); g.fill();
  g.fillStyle = '#ecdfc0'; g.font = 'bold 26px Georgia'; g.textAlign = 'center'; g.fillText('M', w - 52, h - 43);
});

// ---------------------------------------------------------------- materials / helpers
const M = {
  stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 }),
  floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.08 }),
  shelf: new THREE.MeshStandardMaterial({ map: shelfWood, roughness: 0.85 }),
  desk: new THREE.MeshStandardMaterial({ map: deskWood, roughness: 0.75 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x4d5c66, roughness: 0.42, metalness: 0.85 }),
  ironDark: new THREE.MeshStandardMaterial({ color: 0x232b31, roughness: 0.5, metalness: 0.8 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc99635, roughness: 0.3, metalness: 0.95 }),
  copper: new THREE.MeshStandardMaterial({ color: 0x9a5c34, roughness: 0.38, metalness: 0.9 }),
  rope: new THREE.MeshStandardMaterial({ color: 0x9a7c50, roughness: 1 }),
  paper: new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xefe3c2, roughness: 0.9 }),
  red: new THREE.MeshStandardMaterial({ color: 0x8a2a1a, roughness: 0.7 }),
  teal: new THREE.MeshStandardMaterial({ color: 0x1e5a66, roughness: 0.7 }),
};
const bookColors = [0x8a3324, 0x24506b, 0x2e6b46, 0x7a5a1e, 0x5b2e6b, 0x94422c, 0x1e5a66, 0xa03a4a, 0x3a5a2e, 0xb57e2c, 0x33455e, 0x6b2436];
const bookMats = bookColors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82 }));

function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, parent = scene, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function sph(r, mat, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat);
  m.position.set(x, y, z); m.castShadow = true;
  parent.add(m); return m;
}
function plane(w, h, mat, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.receiveShadow = true;
  parent.add(m); return m;
}
const labelMat = (lines, opts) => new THREE.MeshStandardMaterial({ map: labelTex(lines, opts), roughness: 0.8 });

// clickable hotspots
const hotspots = [];
function hotspot(mesh, action, name) {
  mesh.userData.action = action; mesh.userData.name = name;
  hotspots.push(mesh); return mesh;
}

// ---------------------------------------------------------------- the room shell
// Room: x -7.4..7.4, back wall z=-5.6, floor y=0, ceiling y=6. Camera inside, looking in.
const room = new THREE.Group(); scene.add(room);
{
  const floor = plane(15.6, 13, M.floor, 0, 0, 0.4, room);
  floor.rotation.x = -Math.PI / 2;
  const back = plane(15.6, 6.4, M.stone, 0, 3.2, -5.6, room);
  const left = plane(13, 6.4, M.stone, -7.6, 3.2, 0.4, room); left.rotation.y = Math.PI / 2;
  const right = plane(13, 6.4, M.stone, 7.6, 3.2, 0.4, room); right.rotation.y = -Math.PI / 2;
  const ceil = plane(15.6, 13, new THREE.MeshStandardMaterial({ color: 0x3a3128, roughness: 1 }), 0, 6.3, 0.4, room);
  ceil.rotation.x = Math.PI / 2;
  // ceiling beams + stone arch ribs
  for (let i = 0; i < 4; i++) box(15.4, 0.34, 0.4, M.shelf, 0, 6.05, -4.4 + i * 3.1, room);
  // skirting / waterline stains on back wall
  const stain = plane(15.6, 1.5, new THREE.MeshStandardMaterial({ color: 0x1d3a36, transparent: true, opacity: 0.55, roughness: 1 }), 0, 0.75, -5.57, room);
  stain.receiveShadow = false;
  // rug under the desk, half drowned
  const rugTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#6e2430'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8a24a'; g.lineWidth = 8; g.strokeRect(18, 18, w - 36, h - 36);
    g.strokeStyle = '#2a6a7a'; g.lineWidth = 5; g.strokeRect(44, 44, w - 88, h - 88);
    g.fillStyle = '#d8a24a';
    for (let x = 80; x < w - 60; x += 64) { g.save(); g.translate(x, h / 2); g.rotate(Math.PI / 4); g.fillRect(-16, -16, 32, 32); g.restore(); }
  });
  const rug = plane(6.4, 3.4, new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 }), 0.4, 0.02, 0.6, room);
  rug.rotation.x = -Math.PI / 2;
}

// hanging rule sign, centre top — the world rule, in the scene
{
  const sign = new THREE.Group(); sign.position.set(-0.4, 5.42, -4.7); scene.add(sign);
  const board = box(7.9, 0.78, 0.1, M.shelf, 0, 0, 0, sign);
  const face = plane(7.8, 0.72, new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8, emissive: 0x33240a }), 0, 0, 0.06, sign);
  for (const x of [-3.3, 3.3]) cyl(0.025, 0.025, 0.85, M.ironDark, x, 0.82, 0, sign, 8);
}

// ---------------------------------------------------------------- bookshelves
function bookRow(parent, x0, y, z, width, depth = 0.34) {
  let x = x0;
  while (x < x0 + width - 0.09) {
    if (rnd() < 0.07) { x += 0.16 + rnd() * 0.2; continue; } // a gap where a book was taken
    const bw = 0.055 + rnd() * 0.075, bh = 0.42 + rnd() * 0.22;
    const b = box(bw, bh, depth - rnd() * 0.07, pick(bookMats), x + bw / 2, y + bh / 2, z, parent);
    b.castShadow = false;
    if (rnd() < 0.1) b.rotation.z = 0.1; // leaning book
    // pale page block on top edge + a gilt band
    box(bw * 0.92, 0.03, depth * 0.8, M.cream, x + bw / 2, y + bh - 0.015, z, parent).castShadow = false;
    if (rnd() < 0.55) box(bw + 0.006, 0.045, depth * 0.86, M.brass, x + bw / 2, y + bh * 0.72, z, parent).castShadow = false;
    x += bw + 0.008;
  }
}
function shelfUnit(w, h, rows) {
  const g = new THREE.Group();
  box(0.12, h, 0.52, M.shelf, -w / 2, h / 2, 0, g);
  box(0.12, h, 0.52, M.shelf, w / 2, h / 2, 0, g);
  box(w + 0.24, 0.16, 0.6, M.shelf, 0, h + 0.06, 0, g);          // cornice
  box(w + 0.16, 0.22, 0.58, M.shelf, 0, 0.11, 0, g);             // plinth
  const backP = box(w, h, 0.06, new THREE.MeshStandardMaterial({ color: 0x2e1f12, roughness: 1 }), 0, h / 2, -0.24, g);
  backP.castShadow = false;
  const step = (h - 0.35) / rows;
  for (let i = 0; i < rows; i++) {
    const y = 0.24 + i * step;
    box(w, 0.07, 0.52, M.shelf, 0, y, 0, g);
    bookRow(g, -w / 2 + 0.1, y + 0.04, 0.02, w - 0.2);
  }
  // a brass shelf-number plate on the cornice
  return g;
}
const shelfLabel = (g, text, y) => plane(1.15, 0.34, labelMat([text], { w: 512, h: 152, font: 88 }), 0, y, 0.32, g);

// back wall, left: two tall units (taller than Mira — scale anchor)
const shelfA = shelfUnit(2.5, 4.5, 6); shelfA.position.set(-5.7, 0, -5.15); scene.add(shelfA);
shelfLabel(shelfA, 'A · MAPS', 4.62);
const shelfB = shelfUnit(2.5, 4.5, 6); shelfB.position.set(-3.05, 0, -5.15); scene.add(shelfB);
shelfLabel(shelfB, 'B · TIDES', 4.62);
// left wall units, receding (the aisle)
for (let i = 0; i < 3; i++) {
  const s = shelfUnit(2.6, 4.3, 6);
  s.position.set(-7.15, 0, -1.6 + i * 2.85); s.rotation.y = Math.PI / 2;
  if (i === 1) s.rotation.z = 0.045; // one unit tilts as the floor softens
  scene.add(s);
}
// right wall unit, behind the door side
const shelfR = shelfUnit(2.6, 4.3, 6);
shelfR.position.set(7.15, 0, -0.6); shelfR.rotation.y = -Math.PI / 2; scene.add(shelfR);
const shelfR2 = shelfUnit(2.6, 4.3, 6);
shelfR2.position.set(7.15, 0, 2.3); shelfR2.rotation.y = -Math.PI / 2; scene.add(shelfR2);

// water gauge on the back wall: five shelf-marks, the cost of a mistake drawn in the scene
const gaugeMarks = [];
{
  const g = new THREE.Group(); g.position.set(3.28, 0, -5.5); scene.add(g);
  box(0.62, 3.3, 0.08, M.desk, 0, 1.95, 0, g);
  plane(0.56, 0.4, labelMat(['WATER'], { font: 58 }), 0, 3.42, 0.05, g);
  for (let i = 0; i < 5; i++) {
    const y = 0.55 + i * 0.5;
    const mark = box(0.44, 0.09, 0.03, new THREE.MeshStandardMaterial({ color: 0x7fe0d8, emissive: 0x14424a, roughness: 0.4 }), 0, y, 0.06, g);
    mark.castShadow = false; gaugeMarks.push(mark);
    plane(0.3, 0.3, labelMat([String(i + 1)], { w: 128, h: 128, font: 84, bg: '#241608' }), 0, y + 0.26, 0.05, g);
  }
}

// ---------------------------------------------------------------- tide chart (the clue, in plain sight)
const chart = new THREE.Group(); chart.position.set(-0.35, 3.05, -5.52); scene.add(chart);
{
  box(1.5, 1.9, 0.09, M.desk, 0, 0, 0, chart);
  const face = plane(1.34, 1.72, new THREE.MeshStandardMaterial({ map: chartTex, roughness: 0.85, emissive: 0x2a2010 }), 0, 0, 0.06, chart);
  hotspot(face, 'chart', 'the tide chart');
  for (const [x, y] of [[-0.66, 0.86], [0.66, 0.86], [-0.66, -0.86], [0.66, -0.86]])
    sph(0.045, M.brass, x, y, 0.07, chart);
}

// ---------------------------------------------------------------- the great clock
const clockHands = {};
{
  const g = new THREE.Group(); g.position.set(1.85, 3.95, -5.45); scene.add(g);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.11, 14, 48), M.desk);
  rim.castShadow = true; g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.92, 48),
    new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.8, emissive: 0x2e2410 }));
  face.position.z = 0.02; g.add(face);
  const mkHand = (len, wid, mat) => {
    const pivot = new THREE.Group(); pivot.position.z = 0.07; g.add(pivot);
    box(wid, len, 0.03, mat, 0, len / 2 - 0.08, 0, pivot).castShadow = false;
    return pivot;
  };
  clockHands.hour = mkHand(0.52, 0.09, M.ironDark);
  clockHands.min = mkHand(0.78, 0.06, M.ironDark);
  clockHands.sec = mkHand(0.82, 0.025, M.red);
  sph(0.07, M.brass, 0, 0, 0.09, g);
  // pendulum case below
  box(0.62, 1.5, 0.3, M.desk, 0, -1.55, -0.05, g);
  const glass = plane(0.44, 1.3, new THREE.MeshStandardMaterial({ color: 0xbfe0e8, transparent: true, opacity: 0.22, roughness: 0.15, metalness: 0.4 }), 0, -1.55, 0.11, g);
  clockHands.pendulum = new THREE.Group(); clockHands.pendulum.position.set(0, -0.95, 0.02); g.add(clockHands.pendulum);
  cyl(0.02, 0.02, 1.05, M.brass, 0, -0.52, 0, clockHands.pendulum, 8);
  const bob = cyl(0.17, 0.17, 0.05, M.brass, 0, -1.08, 0, clockHands.pendulum, 28);
  bob.rotation.x = Math.PI / 2;
}

// ---------------------------------------------------------------- the desk with nine numbered drawers
const desk = new THREE.Group(); desk.position.set(0.55, 0.34, -1.15); desk.rotation.y = -0.06; scene.add(desk);
const drawers = {};   // n -> {group, front, open01, target}
let brassKeyMesh;
{
  // top slab + legs + side panels
  box(3.3, 0.14, 1.35, M.desk, 0, 1.18, 0, desk);
  box(3.44, 0.07, 1.46, M.shelf, 0, 1.28, 0, desk);
  for (const [x, z] of [[-1.5, 0.52], [1.5, 0.52], [-1.5, -0.52], [1.5, -0.52]])
    box(0.16, 1.12, 0.16, M.shelf, x, 0.56, z, desk);
  box(3.1, 0.1, 1.1, M.shelf, 0, 0.14, 0, desk);
  // drawer bank: 3 x 3, fronts facing the camera (+z), numbers big and even
  const bank = new THREE.Group(); bank.position.set(-0.55, 0, 0.1); desk.add(bank);
  box(1.95, 1.02, 0.95, M.shelf, 0, 0.66, -0.12, bank);
  let n = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    n++;
    const dg = new THREE.Group();
    dg.position.set(-0.62 + col * 0.62, 0.99 - row * 0.32, 0.37);
    bank.add(dg);
    const front = box(0.56, 0.29, 0.06, M.desk, 0, 0, 0, dg);
    plane(0.3, 0.2, labelMat([String(n)], { w: 160, h: 110, font: 76, bg: '#f0e2c0', fg: '#3d2c14', border: '#8a6a38' }), 0, 0.015, 0.035, dg);
    const knob = sph(0.038, M.brass, 0, -0.095, 0.06, dg);
    // drawer box (seen when open)
    box(0.5, 0.05, 0.62, M.shelf, 0, -0.11, -0.33, dg);
    box(0.05, 0.2, 0.62, M.shelf, -0.25, -0.02, -0.33, dg);
    box(0.05, 0.2, 0.62, M.shelf, 0.25, -0.02, -0.33, dg);
    box(0.5, 0.2, 0.05, M.shelf, 0, -0.02, -0.62, dg);
    drawers[n] = { group: dg, open01: 0, target: 0, tried: false };
    hotspot(front, 'drawer:' + n, 'drawer ' + n);
    hotspot(knob, 'drawer:' + n, 'drawer ' + n);
  }
  // the brass key, waiting inside drawer seven
  brassKeyMesh = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xffc95e, roughness: 0.22, metalness: 1, emissive: 0x664408 }));
  ring.rotation.x = Math.PI / 2; brassKeyMesh.add(ring);
  cyl(0.018, 0.018, 0.3, ring.material, 0.2, 0, 0, brassKeyMesh, 10).rotation.z = Math.PI / 2;
  box(0.05, 0.02, 0.09, ring.material, 0.32, 0, 0.045, brassKeyMesh);
  box(0.05, 0.02, 0.07, ring.material, 0.26, 0, 0.035, brassKeyMesh);
  brassKeyMesh.position.set(-0.08, 0.08, -0.02); brassKeyMesh.scale.setScalar(1.55); brassKeyMesh.rotation.y = -0.5;
  drawers[7].group.add(brassKeyMesh);

  // on the desk: open ledger, ink, magnifier, stacked books, a second small lantern (unlit)
  const ledger = new THREE.Group(); ledger.position.set(0.95, 1.33, 0.18); ledger.rotation.y = -0.35; desk.add(ledger);
  box(0.78, 0.05, 0.56, M.red, 0, 0, 0, ledger);
  const lp = plane(0.36, 0.5, M.paper, -0.19, 0.035, 0, ledger); lp.rotation.x = -Math.PI / 2; lp.rotation.z = Math.PI / 2;
  const rp = plane(0.36, 0.5, M.paper, 0.19, 0.035, 0, ledger); rp.rotation.x = -Math.PI / 2; rp.rotation.z = Math.PI / 2;
  cyl(0.055, 0.065, 0.11, M.ironDark, 1.42, 1.37, -0.32, desk, 14);          // ink pot
  cyl(0.012, 0.012, 0.34, M.cream, 1.3, 1.42, -0.2, desk, 6).rotation.z = 0.9; // quill shaft
  const mag = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 28), M.brass);
  mag.position.set(0.35, 1.36, 0.42); mag.rotation.x = Math.PI / 2 - 0.25; mag.castShadow = true; desk.add(mag);
  cyl(0.016, 0.016, 0.2, M.shelf, 0.48, 1.35, 0.55, desk, 8).rotation.set(1.2, 0, -0.7);
  let sy = 1.35;
  for (let i = 0; i < 3; i++) {
    const bw = 0.52 - i * 0.06;
    const b = box(bw, 0.11, 0.38, pick(bookMats), -1.25, sy, -0.3, desk);
    b.rotation.y = (rnd() - 0.5) * 0.35; sy += 0.115;
  }
  // loose papers + a wax-sealed envelope
  for (let i = 0; i < 3; i++) {
    const p = plane(0.42, 0.56, M.paper, -0.15 + i * 0.3, 1.325 + i * 0.004, 0.42 - i * 0.12, desk);
    p.rotation.x = -Math.PI / 2; p.rotation.z = rnd() * 0.8 - 0.4;
  }
  // desk name plate
  plane(1.15, 0.3, labelMat(['KEEPER’S DESK'], { w: 640, h: 160, font: 82 }), 0.82, 0.92, 0.69, desk);
  box(1.21, 0.36, 0.05, M.shelf, 0.82, 0.92, 0.66, desk);
  // chair, tipped by the water
  const chair = new THREE.Group(); chair.position.set(2.05, 0, 0.95); chair.rotation.set(-0.5, 0.7, 0.12); desk.add(chair);
  box(0.52, 0.07, 0.5, M.desk, 0, 0.55, 0, chair);
  box(0.52, 0.75, 0.07, M.desk, 0, 1.0, -0.24, chair);
  for (const [x, z] of [[-0.22, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2]])
    box(0.07, 0.55, 0.07, M.shelf, x, 0.27, z, chair);
}

// ---------------------------------------------------------------- the iron door, three locks
const door = new THREE.Group(); door.position.set(4.75, 0, -5.42); scene.add(door);
const doorParts = {};
{
  // stone surround + arch
  box(2.5, 4.5, 0.34, M.stone, 0, 2.25, -0.1, door);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.2, 12, 36, Math.PI), M.stone);
  arch.position.set(0, 3.62, 0.02); arch.castShadow = true; door.add(arch);
  plane(1.7, 0.4, labelMat(['THE WAY OUT'], { w: 640, h: 150, font: 84 }), 0, 4.48, 0.3, door);
  // dark opening behind the door (revealed when it opens) + warm glow plane
  const opening = plane(1.86, 3.7, new THREE.MeshBasicMaterial({ color: 0xffe9bb }), 0, 1.85, -0.24, door);
  doorParts.opening = opening;
  // steps up to the sill
  box(2.3, 0.18, 0.8, M.stone, 0, 0.09, 0.55, door);
  box(2.0, 0.18, 0.55, M.stone, 0, 0.27, 0.42, door);

  // the door leaf itself, hinged at the left
  const leaf = new THREE.Group(); leaf.position.set(-0.92, 0.36, 0.02); door.add(leaf);
  doorParts.leaf = leaf;
  const slab = box(1.84, 3.34, 0.14, M.iron, 0.92, 1.67, 0, leaf);
  hotspot(slab, 'door', 'the iron door');
  // riveted bands
  for (const y of [0.45, 1.67, 2.9]) {
    box(1.84, 0.24, 0.05, M.ironDark, 0.92, y, 0.09, leaf);
    for (let i = 0; i < 7; i++) sph(0.035, M.brass, 0.14 + i * 0.26, y, 0.13, leaf);
  }
  // porthole with bars — river light beyond
  const port = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32),
    new THREE.MeshStandardMaterial({ color: 0xbfe4ea, emissive: 0x3d6a72, roughness: 0.2 }));
  port.position.set(0.92, 2.62, 0.08); leaf.add(port);
  const portRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 10, 36), M.brass);
  portRim.position.set(0.92, 2.62, 0.09); leaf.add(portRim);
  for (const dx of [-0.17, 0, 0.17]) box(0.045, 0.68, 0.04, M.ironDark, 0.92 + dx, 2.62, 0.1, leaf);
  // hinges
  for (const y of [0.6, 1.67, 2.75]) cyl(0.07, 0.07, 0.42, M.ironDark, 0, y, 0.05, leaf, 12);

  // LOCK 1 — brass keyhole plate (left of wheel)
  const l1 = new THREE.Group(); l1.position.set(0.42, 1.28, 0.12); leaf.add(l1);
  box(0.4, 0.52, 0.07, M.brass, 0, 0, 0, l1);
  cyl(0.075, 0.075, 0.05, M.ironDark, 0, 0.08, 0.05, l1, 18).rotation.x = Math.PI / 2;
  box(0.07, 0.17, 0.05, M.ironDark, 0, -0.06, 0.05, l1);
  plane(0.62, 0.3, labelMat(['LOCK 1', 'BRASS KEY'], { w: 384, h: 192, font: 72 }), 0, 0.48, 0.02, l1);
  hotspot(l1.children[0], 'lock1', 'lock 1, the brass key');
  doorParts.lock1 = l1;

  // LOCK 2 — keypad (right of wheel) with glowing digits
  const l2 = new THREE.Group(); l2.position.set(1.44, 1.28, 0.12); leaf.add(l2);
  box(0.44, 0.6, 0.09, M.ironDark, 0, 0, 0, l2);
  const kpScreen = plane(0.34, 0.16, labelMat(['· · ·'], { w: 256, h: 110, font: 72, bg: '#06130f', fg: '#7fe0ae', border: '#3d6b5a' }), 0, 0.17, 0.055, l2);
  doorParts.kpScreen = kpScreen;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const b = cyl(0.045, 0.045, 0.035, M.brass, -0.12 + c * 0.12, 0.0 - r * 0.13, 0.055, l2, 14);
    b.rotation.x = Math.PI / 2;
  }
  plane(0.62, 0.3, labelMat(['LOCK 2', 'THE CODE'], { w: 384, h: 192, font: 72 }), 0, 0.52, 0.02, l2);
  hotspot(l2.children[0], 'lock2', 'lock 2, the code keypad');
  doorParts.lock2 = l2;

  // LOCK 3 — the great wheel in the middle
  const wheel = new THREE.Group(); wheel.position.set(0.92, 1.72, 0.3); leaf.add(wheel);
  doorParts.wheel = wheel;
  const rimW = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.055, 12, 44), M.copper);
  rimW.castShadow = true; wheel.add(rimW);
  hotspot(rimW, 'lock3', 'lock 3, the wheel');
  for (let i = 0; i < 4; i++) {
    const spoke = cyl(0.032, 0.032, 1.04, M.copper, 0, 0, 0, wheel, 10);
    spoke.rotation.z = i * Math.PI / 4;
    const grip = sph(0.06, M.desk, Math.cos(i * Math.PI / 2 + 0.4) * 0.52, Math.sin(i * Math.PI / 2 + 0.4) * 0.52, 0.09, wheel);
    hotspot(grip, 'lock3', 'lock 3, the wheel');
  }
  cyl(0.13, 0.13, 0.22, M.brass, 0, 0, -0.04, wheel, 18).rotation.x = Math.PI / 2;
  plane(0.72, 0.3, labelMat(['LOCK 3', 'THE WHEEL'], { w: 384, h: 192, font: 72 }), 0.92, 0.82, 0.14, leaf);
  // three bolt bars that slide back as locks open
  doorParts.bolts = [];
  for (let i = 0; i < 3; i++) {
    const bolt = box(0.85, 0.13, 0.07, M.brass, 1.62, 2.25 - i * 0.55, 0.13, leaf);
    doorParts.bolts.push(bolt);
  }
  // valve socket beside the wheel, empty until the handle is found
  const socket = cyl(0.09, 0.11, 0.16, M.ironDark, 1.52, 2.28, 0.14, leaf, 6);
  socket.rotation.x = Math.PI / 2;
  doorParts.handleMesh = new THREE.Group();
  doorParts.handleMesh.position.set(1.52, 2.28, 0.3); doorParts.handleMesh.visible = false; leaf.add(doorParts.handleMesh);
  cyl(0.035, 0.035, 0.5, M.copper, 0, 0, 0, doorParts.handleMesh, 10).rotation.z = Math.PI / 2;
  sph(0.07, M.red, -0.27, 0, 0, doorParts.handleMesh);
  sph(0.07, M.red, 0.27, 0, 0, doorParts.handleMesh);
}

// ---------------------------------------------------------------- ladder + high shelf (valve handle) + hatch
const ladder = new THREE.Group(); ladder.position.set(-6.3, 0, -2.75); ladder.rotation.y = 0.95; scene.add(ladder);
let handleOnShelf;
{
  for (const dx of [-0.3, 0.3]) {
    const rail = box(0.09, 4.6, 0.09, M.desk, dx, 2.3, 0, ladder);
    rail.rotation.x = -0.16;
    hotspot(rail, 'ladder', 'the ladder');
  }
  for (let i = 0; i < 9; i++) {
    const rung = cyl(0.035, 0.035, 0.62, M.shelf, 0, 0.45 + i * 0.47, 0.36 - i * 0.075, ladder, 10);
    rung.rotation.z = Math.PI / 2;
    hotspot(rung, 'ladder', 'the ladder');
  }
  // high shelf at the top with the red valve handle + the archive book's twin
  box(1.7, 0.09, 0.55, M.shelf, 0, 4.28, -0.55, ladder);
  handleOnShelf = new THREE.Group(); handleOnShelf.position.set(-0.35, 4.42, -0.55); ladder.add(handleOnShelf);
  cyl(0.035, 0.035, 0.56, M.copper, 0, 0, 0, handleOnShelf, 10).rotation.z = Math.PI / 2;
  sph(0.075, M.red, -0.3, 0, 0, handleOnShelf);
  sph(0.075, M.red, 0.3, 0, 0, handleOnShelf);
  hotspot(handleOnShelf.children[0], 'ladder', 'the valve handle');
  plane(1.15, 0.32, labelMat(['HIGH SHELF'], { w: 512, h: 144, font: 80 }), 0.15, 4.62, -0.18, ladder);
  // ceiling hatch above, daylight seams
  const hatch = box(1.3, 0.1, 1.3, M.iron, 0, 5.55, -0.9, ladder);
  const seam = plane(1.34, 1.34, new THREE.MeshBasicMaterial({ color: 0xffe9bb }), 0, 5.62, -0.9, ladder);
  seam.rotation.x = Math.PI / 2;
}

// ---------------------------------------------------------------- props: pipes, barrels, crates, globe, scrolls
{
  // copper pipes along the back wall, one leaking
  const pipe = cyl(0.11, 0.11, 13.5, M.copper, 0, 5.55, -5.3, scene, 16); pipe.rotation.z = Math.PI / 2;
  const pipe2 = cyl(0.07, 0.07, 13.5, M.copper, 0, 5.28, -5.36, scene, 14); pipe2.rotation.z = Math.PI / 2;
  for (const x of [-4.4, -0.6, 3.2, 6.2]) {
    const drop = cyl(0.08, 0.08, 1.6, M.copper, x, 4.75, -5.32, scene, 12);
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 22), M.red);
    valve.position.set(x, 4.35, -5.12); valve.castShadow = true; scene.add(valve);
    cyl(0.03, 0.03, 0.34, M.copper, x, 4.35, -5.12, scene, 8).rotation.z = Math.PI / 2;
  }
  // barrels + crates, right foreground and left
  const barrel = (x, z, s = 1) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    cyl(0.36, 0.36, 0.95, M.shelf, 0, 0.48, 0, g, 18);
    for (const y of [0.18, 0.5, 0.82]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 8, 26), M.ironDark);
      hoop.rotation.x = Math.PI / 2; hoop.position.y = y; g.add(hoop);
    }
    cyl(0.34, 0.34, 0.05, M.desk, 0, 0.97, 0, g, 18);
    return g;
  };
  barrel(6.55, -3.6); barrel(6.0, -4.35, 0.9); barrel(-6.7, 2.9);
  const crate = (x, y, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    box(0.85, 0.85, 0.85, M.shelf, 0, 0.43, 0, g);
    for (const zz of [-0.44, 0.44]) {
      box(0.9, 0.12, 0.04, M.desk, 0, 0.82, zz, g);
      box(0.9, 0.12, 0.04, M.desk, 0, 0.06, zz, g);
      const diag = box(1.05, 0.11, 0.04, M.desk, 0, 0.44, zz, g); diag.rotation.z = 0.72;
    }
    return g;
  };
  crate(6.35, 0, -1.9, 0.3); crate(6.5, 0.86, -2.0, -0.15); crate(-6.55, 0, 4.3, 0.5);
  plane(0.7, 0.34, labelMat(['MAPS', 'KEEP DRY'], { font: 54 }), 6.35, 0.5, -1.44, scene).rotation.y = 0.3;
  // globe on a stand, centre-right
  const globe = new THREE.Group(); globe.position.set(2.5, 0, -3.65); globe.scale.setScalar(0.85); scene.add(globe);
  cyl(0.05, 0.3, 0.95, M.desk, 0, 0.48, 0, globe, 14);
  const globeTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#2a6a7a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c9a86a';
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      const cx = rnd() * w, cy = 40 + rnd() * (h - 80);
      for (let a = 0; a < 7; a++) { const r = 22 + rnd() * 42, t = a / 7 * 6.28; g.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.62); }
      g.closePath(); g.fill();
    }
  });
  const ball = sph(0.46, new THREE.MeshStandardMaterial({ map: globeTex, roughness: 0.55 }), 0, 1.42, 0, globe);
  ball.rotation.z = 0.41;
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 36), M.brass);
  meridian.position.y = 1.42; meridian.rotation.z = 0.41; globe.add(meridian);
  // scroll tubes in a rack by the chart
  const rack = new THREE.Group(); rack.position.set(1.15, 0, -4.95); scene.add(rack);
  box(1.1, 0.08, 0.5, M.shelf, 0, 0.55, 0, rack);
  for (const dx of [-0.5, 0.5]) box(0.08, 0.6, 0.5, M.shelf, dx, 0.3, 0, rack);
  for (let i = 0; i < 6; i++) {
    const tube = cyl(0.07, 0.07, 1.15, i % 2 ? M.cream : M.teal, -0.42 + i * 0.17, 0.72, 0, rack, 12);
    tube.rotation.z = 0.28; tube.rotation.x = 0.1;
    cyl(0.075, 0.075, 0.08, M.red, -0.42 + i * 0.17 - 0.16, 1.24, 0.06, rack, 12).rotation.z = 0.28;
  }
  // hanging unlit lanterns from beams (silhouettes)
  for (const [x, z] of [[-4.6, 0.6], [6.3, -2.6]]) {
    cyl(0.015, 0.015, 0.8, M.ironDark, x, 5.65, z, scene, 6);
    cyl(0.13, 0.17, 0.1, M.ironDark, x, 5.2, z, scene, 10);
    cyl(0.11, 0.13, 0.3, new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0x553a10, transparent: true, opacity: 0.85 }), x, 5.0, z, scene, 10);
    cyl(0.15, 0.12, 0.07, M.ironDark, x, 4.82, z, scene, 10);
  }
}

// ---------------------------------------------------------------- Mira, the archivist
// Detailed little keeper: face, hair bun, scarf, layered coat, belt + keys, satchel,
// boots in the water, and the lantern that is the room's one warm light source.
const mira = new THREE.Group(); scene.add(mira);
const miraParts = {};
{
  const skin = new THREE.MeshStandardMaterial({ color: 0xd99a6c, roughness: 0.65 });
  const hairM = new THREE.MeshStandardMaterial({ color: 0x3a2415, roughness: 0.9 });
  const coatM = new THREE.MeshStandardMaterial({ color: 0x24586e, roughness: 0.85 });
  const coatD = new THREE.MeshStandardMaterial({ color: 0x1a3d4d, roughness: 0.9 });
  const scarfM = new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.95 });
  const bootM = new THREE.MeshStandardMaterial({ color: 0x2c1c10, roughness: 0.6 });

  // legs + boots (mostly in the water, but there)
  for (const dx of [-0.13, 0.13]) {
    cyl(0.085, 0.1, 0.62, coatD, dx, 0.42, 0, mira, 12);
    cyl(0.1, 0.11, 0.3, bootM, dx, 0.15, 0, mira, 12);
    box(0.16, 0.09, 0.3, bootM, dx, 0.045, 0.07, mira);
  }
  // coat skirt (tapered, open at the front by a darker inset) + torso
  const skirt = cyl(0.27, 0.44, 0.78, coatM, 0, 0.98, 0, mira, 20);
  box(0.2, 0.72, 0.06, coatD, 0, 0.98, 0.33, mira).rotation.x = 0.18;
  const torso = cyl(0.24, 0.29, 0.62, coatM, 0, 1.62, 0, mira, 20);
  torso.scale.z = 0.82;
  // brass buttons + belt with a ring of keys
  for (let i = 0; i < 3; i++) sph(0.028, M.brass, 0, 1.78 - i * 0.17, 0.21, mira);
  const belt = cyl(0.3, 0.31, 0.11, bootM, 0, 1.34, 0, mira, 20); belt.scale.z = 0.85;
  box(0.13, 0.1, 0.04, M.brass, 0, 1.34, 0.26, mira);
  const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), M.brass);
  keyRing.position.set(0.3, 1.2, 0.14); mira.add(keyRing);
  for (let i = 0; i < 3; i++) {
    cyl(0.012, 0.012, 0.13, M.brass, 0.26 + i * 0.045, 1.08, 0.15, mira, 6);
    box(0.035, 0.05, 0.015, M.brass, 0.26 + i * 0.045, 1.0, 0.15, mira);
  }
  // satchel on the left hip, archive book poking out
  const satchel = box(0.34, 0.4, 0.16, new THREE.MeshStandardMaterial({ color: 0x6e4a28, roughness: 0.9 }), -0.38, 1.12, 0.05, mira);
  box(0.36, 0.16, 0.18, coatD, -0.38, 1.3, 0.05, mira);
  const strap = box(0.07, 0.85, 0.03, bootM, -0.1, 1.72, 0.2, mira); strap.rotation.z = 0.55;
  miraParts.satchelBook = box(0.26, 0.34, 0.09, M.red, -0.38, 1.42, 0.05, mira);
  miraParts.satchelBook.rotation.z = 0.12; miraParts.satchelBook.visible = false;

  // scarf: wrap + hanging tail
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.085, 12, 24), scarfM);
  scarf.position.y = 1.95; scarf.rotation.x = Math.PI / 2 - 0.25; scarf.castShadow = true; mira.add(scarf);
  const tail = box(0.15, 0.5, 0.045, scarfM, 0.14, 1.66, 0.22, mira); tail.rotation.z = -0.14;
  box(0.15, 0.07, 0.05, M.brass, 0.175, 1.43, 0.22, mira);

  // head with a real face: eyes, brows, nose, cheeks, mouth
  const head = new THREE.Group(); head.position.y = 2.22; mira.add(head);
  miraParts.head = head;
  const skull = sph(0.21, skin, 0, 0, 0, head); skull.scale.set(0.92, 1.05, 0.96);
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x241610, roughness: 0.35 });
  for (const dx of [-0.075, 0.075]) {
    sph(0.026, eyeM, dx, 0.03, 0.185, head).castShadow = false;
    sph(0.009, new THREE.MeshBasicMaterial({ color: 0xffffff }), dx + 0.01, 0.042, 0.205, head).castShadow = false;
    const brow = box(0.075, 0.016, 0.02, hairM, dx, 0.095, 0.19, head); brow.rotation.z = dx < 0 ? 0.18 : -0.18;
    const cheek = sph(0.04, new THREE.MeshStandardMaterial({ color: 0xd98a6a, roughness: 1 }), dx * 1.55, -0.045, 0.165, head);
    cheek.scale.set(1, 0.7, 0.45); cheek.castShadow = false;
    sph(0.045, skin, dx * 2.55, 0.0, 0, head).scale.set(0.5, 0.8, 0.7); // ears
  }
  const nose = sph(0.032, skin, 0, -0.02, 0.205, head); nose.scale.set(0.8, 1.1, 0.9);
  const mouth = box(0.07, 0.016, 0.02, new THREE.MeshStandardMaterial({ color: 0x9a4a3a }), 0, -0.105, 0.185, head);
  mouth.rotation.z = 0.06;
  // hair: cap, side sweeps, bun with a brass pin
  const cap = sph(0.225, hairM, 0, 0.1, -0.07, head); cap.scale.set(0.98, 0.92, 0.98);
  const fringe = box(0.3, 0.09, 0.1, hairM, 0, 0.16, 0.13, head); fringe.rotation.x = 0.35;
  sph(0.115, hairM, 0, 0.24, -0.13, head);                       // bun
  cyl(0.014, 0.014, 0.3, M.brass, 0, 0.26, -0.13, head, 8).rotation.z = Math.PI / 2 - 0.3;
  sph(0.03, M.red, 0.15, 0.3, -0.13, head);
  for (const dx of [-0.19, 0.19]) {                              // side locks
    const lock = cyl(0.05, 0.035, 0.34, hairM, dx, -0.12, 0.05, head, 10);
    lock.rotation.z = dx < 0 ? 0.12 : -0.12;
  }

  // arms: left arm cradles the archive book (shot 4) / rests; right arm holds the lantern up
  const mkArm = (side) => {
    const shoulder = new THREE.Group(); shoulder.position.set(0.27 * side, 1.84, 0); mira.add(shoulder);
    const upper = cyl(0.075, 0.065, 0.42, coatM, 0, -0.2, 0, shoulder, 12);
    const elbow = new THREE.Group(); elbow.position.y = -0.42; shoulder.add(elbow);
    cyl(0.06, 0.052, 0.38, coatM, 0, -0.18, 0, elbow, 12);
    cyl(0.068, 0.068, 0.09, M.cream, 0, -0.34, 0, elbow, 12);   // cuff
    const hand = sph(0.062, skin, 0, -0.44, 0, elbow);           // hand
    return { shoulder, elbow, hand };
  };
  miraParts.armL = mkArm(-1); miraParts.armR = mkArm(1);
  miraParts.armL.shoulder.rotation.z = 0.38; miraParts.armL.elbow.rotation.x = -0.55;
  miraParts.armR.shoulder.rotation.z = -1.3; miraParts.armR.shoulder.rotation.x = -0.25;
  miraParts.armR.elbow.rotation.x = -0.35;

  // the lantern, hanging from her right hand
  const lantern = new THREE.Group(); mira.add(lantern);
  miraParts.lantern = lantern;
  cyl(0.014, 0.014, 0.16, M.ironDark, 0, 0.3, 0, lantern, 6);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 20, Math.PI), M.ironDark);
  handle.position.y = 0.22; lantern.add(handle);
  cyl(0.13, 0.16, 0.09, M.ironDark, 0, 0.17, 0, lantern, 12);
  const glass = cyl(0.115, 0.13, 0.3,
    new THREE.MeshStandardMaterial({ color: 0xffc978, emissive: 0xff9a2e, emissiveIntensity: 2.6, transparent: true, opacity: 0.92 }),
    0, 0, 0, lantern, 14);
  glass.castShadow = false;
  miraParts.flame = sph(0.055, new THREE.MeshBasicMaterial({ color: 0xfff2c8 }), 0, -0.02, 0, lantern);
  miraParts.flame.scale.set(0.8, 1.5, 0.8); miraParts.flame.castShadow = false;
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + 0.4;
    cyl(0.014, 0.014, 0.36, M.ironDark, Math.cos(a) * 0.145, 0, Math.sin(a) * 0.145, lantern, 6);
  }
  cyl(0.16, 0.13, 0.08, M.ironDark, 0, -0.19, 0, lantern, 12);
  // glow halo sprite
  const glowTex = canvasTex(128, 128, (g) => {
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,190,100,0.85)');
    grad.addColorStop(0.4, 'rgba(255,150,60,0.32)');
    grad.addColorStop(1, 'rgba(255,130,40,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
  glow.scale.setScalar(1.7); lantern.add(glow);

  // archive book in her left arm (escape)
  miraParts.book = new THREE.Group();
  box(0.4, 0.52, 0.13, M.red, 0, 0, 0, miraParts.book);
  box(0.36, 0.48, 0.135, M.cream, 0.015, 0, 0, miraParts.book);
  box(0.4, 0.52, 0.03, M.red, 0, 0, 0.06, miraParts.book);
  plane(0.3, 0.2, labelMat(['THE', 'ARCHIVE'], { w: 200, h: 140, font: 52, bg: '#6e1f14', fg: '#ffd98a' }), 0, 0.08, 0.08, miraParts.book);
  sph(0.045, M.brass, 0, -0.16, 0.08, miraParts.book);
  miraParts.book.position.set(-0.42, 1.42, 0.34);
  miraParts.book.rotation.set(-0.25, 0.35, 0.1);
  miraParts.book.visible = false;
  mira.add(miraParts.book);
}
mira.position.set(-1.95, 0, 0.9);
mira.rotation.y = 0.32;

// ---------------------------------------------------------------- the water
const waterUniforms = { uTime: { value: 0 }, uLevel: { value: 0.55 } };
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(15.2, 12.4, 90, 70),
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: waterUniforms,
    vertexShader: `
      uniform float uTime; varying vec2 vUv; varying float vWave;
      void main(){
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x*1.7 + uTime*1.6)*0.022 + cos(p.y*2.3 - uTime*1.25)*0.02
                + sin((p.x+p.y)*3.1 + uTime*2.2)*0.011;
        p.z += w; vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
      }`,
    fragmentShader: `
      uniform float uTime; varying vec2 vUv; varying float vWave;
      void main(){
        vec3 deep = vec3(0.035,0.19,0.22);
        vec3 lite = vec3(0.16,0.46,0.48);
        float sparkle = smoothstep(0.028,0.05,vWave) * 0.55;
        float lanes = sin(vUv.x*160.0 + sin(vUv.y*90.0+uTime)*2.0)*0.5+0.5;
        vec3 col = mix(deep, lite, 0.35 + vWave*7.0);
        col += vec3(1.0,0.72,0.38) * sparkle * (0.35+0.65*lanes);
        gl_FragColor = vec4(col, 0.7);
      }`,
  }));
water.rotation.x = -Math.PI / 2;
water.position.set(0, 0.38, 0.3);
water.renderOrder = 3;
scene.add(water);

// ripple rings around Mira, the desk legs, floating things
const ripples = [];
function addRipple(x, z, scale = 1) {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.38, 36),
    new THREE.MeshBasicMaterial({ color: 0xbfe8e2, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.set(x, 0.02, z); r.renderOrder = 4;
  r.userData = { phase: rnd(), scale };
  scene.add(r); ripples.push(r); return r;
}

// floating books, papers, a crate and a globe-stand book — they ride the water up
const floaters = [];
function floater(mesh, x, z, bobAmp = 0.03) {
  mesh.position.x = x; mesh.position.z = z;
  mesh.userData = { phase: rnd() * 6.28, bobAmp, baseRotZ: mesh.rotation.z, baseRotX: mesh.rotation.x };
  scene.add(mesh); floaters.push(mesh); return mesh;
}
{
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Group();
    box(0.42, 0.1, 0.32, pick(bookMats), 0, 0, 0, b);
    box(0.4, 0.085, 0.3, M.cream, 0.012, 0.004, 0, b);
    b.rotation.y = rnd() * 6.28; b.rotation.z = (rnd() - 0.5) * 0.16;
    floater(b, -3.6 + rnd() * 7.5, -2.6 + rnd() * 5.2);
  }
  for (let i = 0; i < 5; i++) {
    const p = plane(0.4, 0.54, M.paper, 0, 0, 0, new THREE.Group());
    const g = p.parent; p.rotation.x = -Math.PI / 2;
    g.rotation.y = rnd() * 6.28;
    floater(g, -3 + rnd() * 6.5, -1.8 + rnd() * 4.6, 0.018);
  }
  const crateF = new THREE.Group();
  box(0.7, 0.55, 0.7, M.shelf, 0, 0.1, 0, crateF);
  box(0.74, 0.1, 0.74, M.desk, 0, 0.36, 0, crateF);
  crateF.rotation.y = 0.5; crateF.rotation.z = 0.06;
  crateF.scale.setScalar(0.8); floater(crateF, 4.7, 2.9, 0.045);
  const barrelF = new THREE.Group();
  cyl(0.34, 0.34, 0.9, M.shelf, 0, 0, 0, barrelF, 16).rotation.z = Math.PI / 2 - 0.12;
  barrelF.rotation.y = 0.8;
  floater(barrelF, -4.6, 2.6, 0.05);
}
// drips falling from the leaking pipe + dust motes in the lantern light
const drips = [];
for (let i = 0; i < 26; i++) {
  const d = sph(0.02, new THREE.MeshBasicMaterial({ color: 0xbfe8f2, transparent: true, opacity: 0.75 }),
    -4.4 + (i % 3) * 3.8 + (rnd() - 0.5) * 0.1, rnd() * 4.5, -5.28);
  d.scale.y = 2.2; d.castShadow = false;
  d.userData.speed = 2.4 + rnd() * 1.6;
  scene.add(d); drips.push(d);
}
const motes = (() => {
  const N = 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = -6.5 + rnd() * 13; pos[i * 3 + 1] = 0.6 + rnd() * 4.6; pos[i * 3 + 2] = -5 + rnd() * 9;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xffd9a0, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(pts); return pts;
})();

// ---------------------------------------------------------------- game state + HUD
const $ = id => document.getElementById(id);
const state = {
  started: false, over: false, won: false,
  timeLeft: 480,                 // 8:00
  waterStep: 0,                  // 0..5 shelf-marks; 5 = drowned shelves, game over
  waterY: 0.38, waterTarget: 0.38,
  clue: false, key: false, handle: false, book: false,
  locks: [false, false, false],
  wheelTurns: 0, doorOpen01: 0, doorTarget: 0,
  view: 'room',
};
const WATER_LEVELS = [0.38, 0.62, 0.88, 1.14, 1.4, 1.68];
const INVENTORY = [
  ['🏮', 'LANTERN', () => true],
  ['🌊', 'TIDE NOTE', () => state.clue],
  ['🗝️', 'BRASS KEY', () => state.key],
  ['🔧', 'VALVE HANDLE', () => state.handle],
  ['📕', 'ARCHIVE BOOK', () => state.book],
];
function renderInventory() {
  $('inventory').innerHTML = INVENTORY.map(([icon, name, has]) =>
    `<div class="slot${has() ? '' : ' empty'}">${has() ? icon : '·'}<small>${has() ? name : '—'}</small></div>`).join('');
}
function renderLocks() {
  state.locks.forEach((open, i) => {
    const el = $('lock' + (i + 1));
    el.classList.toggle('open', open);
    el.firstChild.textContent = open ? '🔓' : '🔒';
  });
}
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
let toastTimer = 0;
function toast(msg, good = false) {
  const t = $('toast');
  t.textContent = msg;
  t.style.background = good ? 'rgba(18,80,52,.94)' : 'rgba(70,16,12,.94)';
  t.style.borderColor = good ? '#7fe0ae' : '#ff9d6b';
  t.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.style.opacity = 0, 3400);
}
function say(line) { $('dialogue').innerHTML = `<b>MIRA, ARCHIVIST:</b> “${line}”`; }
function objective(line) { $('objective').textContent = line; }

// tiny WebAudio cues (no assets): click, splash, clunk, chime
let audioCtx = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.06, slide = 0) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audioCtx.currentTime + dur);
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch { /* sound is optional */ }
}
const sfx = {
  click: () => beep(660, 0.06, 'triangle', 0.04),
  drawer: () => { beep(180, 0.18, 'sawtooth', 0.03, -70); },
  splash: () => beep(320, 0.5, 'sine', 0.09, -210),
  clunk: () => { beep(95, 0.28, 'square', 0.07, -30); beep(210, 0.12, 'triangle', 0.05); },
  chime: () => { beep(784, 0.22, 'sine', 0.06); setTimeout(() => beep(1175, 0.3, 'sine', 0.06), 130); },
  bad: () => beep(150, 0.35, 'sawtooth', 0.06, -60),
};

// ---------------------------------------------------------------- camera views
const VIEWS = {
  room:  { pos: [0.15, 2.6, 6.45], look: [0.15, 2.0, -3.4] },
  desk:  { pos: [0.75, 2.15, 3.15], look: [-0.05, 1.05, -1.3] },
  aisle: { pos: [-0.85, 2.5, 3.15], look: [-5.9, 2.05, -3.1] },
  door:  { pos: [3.05, 2.35, 1.95], look: [4.85, 1.85, -5.2] },
};
const camGoal = { pos: new THREE.Vector3(...VIEWS.room.pos), look: new THREE.Vector3(...VIEWS.room.look) };
const camLook = new THREE.Vector3(...VIEWS.room.look);
camera.position.copy(camGoal.pos);
let shake = 0;
function setView(name, instant = false) {
  state.view = name;
  camGoal.pos.set(...VIEWS[name].pos);
  camGoal.look.set(...VIEWS[name].look);
  if (instant) { camera.position.copy(camGoal.pos); camLook.copy(camGoal.look); }
  document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.view === name));
}
document.querySelectorAll('#views button').forEach(b =>
  b.addEventListener('click', () => { setView(b.dataset.view); sfx.click(); }));

// Mira stands where the action is (she wades; the lantern light follows her)
const MIRA_SPOTS = {
  room:  { pos: [-1.95, 0, 0.9],  rot: 0.32 },
  desk:  { pos: [-2.0, 0, -0.2], rot: 0.95 },
  aisle: { pos: [-4.0, 0, -0.85], rot: -0.5 },
  door:  { pos: [3.35, 0, -3.1],  rot: 0.45 },
};
const miraGoal = { pos: new THREE.Vector3(...MIRA_SPOTS.room.pos), rot: MIRA_SPOTS.room.rot };
function miraTo(spot, instant = false) {
  miraGoal.pos.set(...MIRA_SPOTS[spot].pos);
  miraGoal.rot = MIRA_SPOTS[spot].rot;
  if (instant) { mira.position.copy(miraGoal.pos); mira.rotation.y = miraGoal.rot; }
}

// ---------------------------------------------------------------- rules
function raiseWater(why) {
  state.waterStep = Math.min(5, state.waterStep + 1);
  state.waterTarget = WATER_LEVELS[state.waterStep];
  shake = 0.55; sfx.splash(); sfx.bad();
  toast(`💧 ${why} The water climbs to shelf-mark ${state.waterStep} of 5!`);
  if (state.waterStep >= 5) setTimeout(() => endGame(false, 'The water took the fifth shelf. The archive, and Mira’s way out, went under together.'), 1600);
}
function openLock(i, line) {
  state.locks[i] = true; renderLocks(); sfx.clunk(); sfx.chime();
  toast(`🔓 Lock ${i + 1} open — ${3 - state.locks.filter(Boolean).length} to go.`, true);
  say(line);
  if (state.locks.every(Boolean)) {
    state.doorTarget = 1; state.book = true; miraParts.book.visible = true; renderInventory();
    objective('The door is open. Take the archive book and go!');
    setTimeout(() => endGame(true), 2600);
  }
}
function tryDrawer(n) {
  if (state.over) return;
  setView('desk'); miraTo('desk');
  const d = drawers[n];
  if (d.target > 0) { toast(`Drawer ${n} is already open.`); return; }
  d.target = 1; sfx.drawer();
  if (n === 7 && !state.key) {
    state.key = true; renderInventory(); sfx.chime();
    setTimeout(() => { brassKeyMesh.visible = false; }, 900);
    toast('🗝️ Drawer seven — the brass key! Lock 1 is yours to open.', true);
    say('Seven. The tide chart never lies. Now the door.');
    objective('Use the brass key on Lock 1, then the code 7·3·9 on Lock 2.');
  } else if (n === 7) {
    toast('Drawer seven is empty now.');
  } else {
    const finds = { 1: 'soggy maps', 2: 'a broken quill', 3: 'three buttons', 4: 'a drowned candle', 5: 'blank paper', 6: 'a rusted spoon', 8: 'moth wings', 9: 'an old sock' };
    raiseWater(`Drawer ${n}: only ${finds[n]}.`);
    say('Wrong drawer. Feel that? The river just climbed a shelf.');
  }
}
function tryLock1() {
  setView('door'); miraTo('door');
  if (state.locks[0]) { toast('Lock 1 is already open.', true); return; }
  if (!state.key) {
    toast('🔒 Lock 1 wants a brass key. The tide chart names a drawer…');
    say('No key, no door. Chart first, then the desk.');
    return;
  }
  openLock(0, 'One lock down. The code is on the chart — seven, three, nine.');
  objective('Lock 2: enter the code from the tide chart. Lock 3: the wheel needs its handle.');
}
let kpEntry = '';
function openKeypad() {
  setView('door'); miraTo('door');
  if (state.locks[1]) { toast('Lock 2 is already open.', true); return; }
  kpEntry = ''; renderKp();
  $('keypad').style.display = 'flex';
}
function renderKp() {
  $('kp-display').textContent = (kpEntry + '···').slice(0, 3).split('').join(' ');
  doorParts.kpScreen.material = labelMat([kpEntry ? kpEntry.split('').join(' ') : '· · ·'],
    { w: 256, h: 110, font: 72, bg: '#06130f', fg: '#7fe0ae', border: '#3d6b5a' });
}
function kpPress(digit) {
  sfx.click();
  kpEntry += digit; renderKp();
  if (kpEntry.length < 3) return;
  const entered = kpEntry; kpEntry = '';
  setTimeout(() => {
    $('keypad').style.display = 'none';
    if (entered === '739') openLock(1, 'Seven, three, nine. The river’s own numbers, turned against it.');
    else { raiseWater(`Code ${entered} is wrong.`); say('Wrong code. The water does not forgive guessing.'); }
    renderKp();
  }, 350);
}
function tryLock3() {
  setView('door'); miraTo('door');
  if (state.locks[2]) { toast('Lock 3 is already open.', true); return; }
  if (!state.handle) {
    toast('⚙ The wheel has no handle. Something red glints on the high shelf…');
    say('The handle lives up high, past the ladder. Of course it does.');
    objective('Climb the ladder in the aisle and take the valve handle from the high shelf.');
    return;
  }
  doorParts.handleMesh.visible = true;
  state.wheelTurns++;
  sfx.clunk();
  if (state.wheelTurns >= 3) openLock(2, 'Turn, turn, turn — and the river loses. Out we go, book and all!');
  else toast(`⚙ The wheel groans… ${state.wheelTurns} of 3 turns. Keep clicking it!`, true);
}
function tryLadder() {
  setView('aisle'); miraTo('aisle');
  if (state.handle) { toast('The high shelf is empty now — you have the handle.', true); return; }
  state.handle = true; handleOnShelf.visible = false; renderInventory(); sfx.chime();
  toast('🔧 The red valve handle, dry above the waterline!', true);
  say('Got it. Now the wheel on the door — three good turns.');
  objective('Fit the handle to Lock 3 and turn the wheel three times.');
}
function tryChart() {
  if (!state.clue) {
    state.clue = true; renderInventory(); sfx.chime();
    toast('🌊 The tide chart: 7 · 3 · 9 — “drawer, then door, in that order.”', true);
    say('Seven, three, nine. Drawer seven first — and no guessing.');
    objective('Open drawer 7 at the desk. Every wrong drawer raises the water.');
  } else toast('🌊 7 · 3 · 9 — drawer, then door, in that order.', true);
}
function endGame(won, text) {
  if (state.over) return;
  state.over = true; state.won = won;
  if (won) {
    state.doorTarget = 1;
    $('end-title').textContent = '📕 YOU ESCAPED';
    $('end-text').innerHTML = `With <b>${fmtTime(state.timeLeft)}</b> to spare and the water at shelf-mark
      <b>${state.waterStep} of 5</b>, Mira steps into the morning with the archive book dry under her arm.
      The river keeps the room. She keeps the story.`;
    sfx.chime();
  } else {
    $('end-title').textContent = '🌊 THE ARCHIVE DROWNS';
    $('end-text').textContent = text || 'Time ran out, and the river finished what it started.';
    sfx.splash();
  }
  if (!SHOT) $('end').style.display = 'flex';
}

// pointer picking
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = 0;
canvas.addEventListener('pointerdown', e => { downAt = performance.now(); });
canvas.addEventListener('pointerup', e => {
  if (!state.started || state.over || performance.now() - downAt > 400) return;
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(hotspots, false)[0];
  if (!hit) return;
  const action = hit.object.userData.action;
  if (action.startsWith('drawer:')) tryDrawer(Number(action.slice(7)));
  else if (action === 'chart') tryChart();
  else if (action === 'lock1') tryLock1();
  else if (action === 'lock2') openKeypad();
  else if (action === 'lock3') tryLock3();
  else if (action === 'ladder') tryLadder();
  else if (action === 'door') { setView('door'); miraTo('door'); toast('Three locks: 🔒 key · 🔒 code · 🔒 wheel. Click each one.'); }
});
addEventListener('keydown', e => {
  if (!state.started || state.over) return;
  if (/^[1-9]$/.test(e.key) && $('keypad').style.display !== 'flex') tryDrawer(Number(e.key));
  else if (/^[0-9]$/.test(e.key) && $('keypad').style.display === 'flex') kpPress(e.key);
  else if (e.key === 'Escape') $('keypad').style.display = 'none';
});
// keypad buttons
{
  const keys = $('kp-keys');
  [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].forEach(k => {
    const b = document.createElement('button');
    b.textContent = k;
    b.addEventListener('click', () => {
      if (k === '⌫') { kpEntry = kpEntry.slice(0, -1); renderKp(); sfx.click(); }
      else if (k === '✓') { if (kpEntry.length === 3) kpPress(''); else toast('Three numbers. The chart holds them.'); }
      else if (kpEntry.length < 3) kpPress(String(k));
    });
    keys.appendChild(b);
  });
  $('kp-close').addEventListener('click', () => $('keypad').style.display = 'none');
}
$('startbtn').addEventListener('click', () => {
  $('start').style.display = 'none';
  state.started = true; sfx.chime();
  say('One wrong drawer, and the water climbs a shelf. Chart first.');
});
$('againbtn').addEventListener('click', () => location.reload());

// ---------------------------------------------------------------- animation loop
const clock = new THREE.Clock();
let elapsed = 0;
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  const t = elapsed;

  if (state.started && !state.over && !SHOT) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; endGame(false, 'Eight minutes gone. The clock, the water and the door all said no at once.'); }
  }
  $('timer').textContent = fmtTime(state.timeLeft);
  $('timer').style.background = state.timeLeft < 60 ? 'rgba(150,30,20,.95)' : 'rgba(90,20,16,.82)';

  // water rises smoothly to its shelf-mark; everything floating rides it
  state.waterY += (state.waterTarget - state.waterY) * Math.min(1, dt * 1.4);
  water.position.y = state.waterY;
  waterUniforms.uTime.value = t;
  gaugeMarks.forEach((m, i) => {
    const lit = i <= state.waterStep;
    m.material.emissive.setHex(lit ? 0x0f5a66 : 0x0a242a);
    m.material.color.setHex(lit ? 0x5fd4c8 : 0x2a4a4e);
  });
  for (const f of floaters) {
    f.position.y = state.waterY + 0.015 + Math.sin(t * 1.3 + f.userData.phase) * f.userData.bobAmp;
    f.rotation.z = f.userData.baseRotZ + Math.sin(t * 0.9 + f.userData.phase) * 0.045;
    f.rotation.x = f.userData.baseRotX + Math.cos(t * 0.8 + f.userData.phase) * 0.035;
  }
  for (const r of ripples) {
    const p = (t * 0.35 + r.userData.phase) % 1;
    r.scale.setScalar((0.5 + p * 2.1) * r.userData.scale);
    r.material.opacity = 0.5 * (1 - p);
    r.position.y = state.waterY + 0.025;
  }
  for (const d of drips) {
    d.position.y -= d.userData.speed * dt;
    if (d.position.y < state.waterY) d.position.y = 4.3 + rnd() * 0.5;
  }
  motes.rotation.y = t * 0.008;

  // drawers slide; bolts slide back; wheel turns; door swings
  for (const n in drawers) {
    const d = drawers[n];
    d.open01 += (d.target - d.open01) * Math.min(1, dt * 5);
    d.group.position.z = 0.37 + d.open01 * 0.55;
  }
  doorParts.bolts.forEach((bolt, i) => {
    const goal = state.locks[i] ? 2.05 : 1.62;
    bolt.position.x += (goal - bolt.position.x) * Math.min(1, dt * 4);
  });
  const wheelGoal = state.wheelTurns * (Math.PI * 2 / 3) + (state.locks[2] ? Math.PI * 0.4 : 0);
  doorParts.wheel.rotation.z += (wheelGoal - doorParts.wheel.rotation.z) * Math.min(1, dt * 3.2);
  doorParts.handleMesh.rotation.z = doorParts.wheel.rotation.z;
  state.doorOpen01 += (state.doorTarget - state.doorOpen01) * Math.min(1, dt * 1.6);
  doorParts.leaf.rotation.y = -state.doorOpen01 * 1.05;
  doorLight.intensity = state.doorOpen01 * 55;

  // clock: hands track the countdown (8 minutes = the last 8 minutes to midnight)
  const remain = state.timeLeft;
  const mins = 52 + (480 - remain) / 60;
  clockHands.min.rotation.z = -(mins / 60) * Math.PI * 2;
  clockHands.hour.rotation.z = -((11 + mins / 60) / 12) * Math.PI * 2;
  clockHands.sec.rotation.z = -(t % 60) / 60 * Math.PI * 2;
  clockHands.pendulum.rotation.z = Math.sin(t * 2.4) * 0.32;

  // Mira wades to her spot, bobbing; lantern sways in her hand; flame flickers
  mira.position.lerp(miraGoal.pos, Math.min(1, dt * 2.2));
  mira.rotation.y += (miraGoal.rot - mira.rotation.y) * Math.min(1, dt * 3);
  const wading = mira.position.distanceTo(miraGoal.pos) > 0.08;
  mira.position.y = Math.sin(t * (wading ? 5.2 : 1.7)) * (wading ? 0.035 : 0.014);
  miraParts.head.rotation.y = Math.sin(t * 0.45) * 0.14;
  miraParts.head.rotation.x = Math.sin(t * 0.6) * 0.045;
  const handWorld = new THREE.Vector3();
  miraParts.armR.hand.getWorldPosition(handWorld);
  miraParts.lantern.position.copy(mira.worldToLocal(handWorld.clone()));
  miraParts.lantern.position.y -= 0.36;
  miraParts.lantern.rotation.z = Math.sin(t * 1.8) * 0.09;
  miraParts.lantern.rotation.x = Math.cos(t * 1.5) * 0.06;
  const lanternWorld = new THREE.Vector3();
  miraParts.lantern.getWorldPosition(lanternWorld);
  lanternLight.position.copy(lanternWorld);
  lanternLight.intensity = 33 + Math.sin(t * 11) * 2.5 + Math.sin(t * 23.7) * 2;
  miraParts.flame.scale.y = 1.5 + Math.sin(t * 13) * 0.22;

  // camera glides between views, with a shake when the water jumps
  camera.position.lerp(camGoal.pos, Math.min(1, dt * 2.4));
  camLook.lerp(camGoal.look, Math.min(1, dt * 2.4));
  if (shake > 0.003) {
    camera.position.x += (rnd() - 0.5) * shake * 0.14;
    camera.position.y += (rnd() - 0.5) * shake * 0.1;
    shake *= Math.pow(0.02, dt);
  }
  camera.lookAt(camLook);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// ripples where things meet the water
addRipple(-1.95, 0.9, 1.15); addRipple(0.55, -0.4, 1.5); addRipple(4.75, -4.6, 1.3);
addRipple(-4.6, 2.6, 1.1); addRipple(3.4, 1.9, 1.0); addRipple(-3.2, -3.4, 0.9);

// ---------------------------------------------------------------- screenshot states
// Real renders of the game at four moments; the water is higher in every frame.
function setupShot(n) {
  state.started = true;
  $('start').style.display = 'none';
  if (n === 1) {
    state.timeLeft = 462; state.waterStep = 0; state.clue = true;
    setView('room', true); miraTo('room', true);
    objective('Open the three locks before the water takes the shelves.');
    say('One wrong drawer, and the water climbs a shelf.');
  } else if (n === 2) {
    state.timeLeft = 378; state.waterStep = 1; state.clue = true; state.key = true;
    state.locks[0] = true;
    drawers[7].target = 1; drawers[7].open01 = 1; brassKeyMesh.visible = true;
    drawers[4].target = 1; drawers[4].open01 = 1;   // the one wrong guess that raised the water
    setView('desk', true); miraTo('desk', true);
    objective('Lock 1 open. Lock 2 wants the code: 7 · 3 · 9.');
    say('Drawer seven — the brass key. And drawer four cost us a shelf of water.');
  } else if (n === 3) {
    state.timeLeft = 245; state.waterStep = 2; state.clue = true; state.key = true; state.handle = true;
    state.locks[0] = true; state.locks[1] = true;
    handleOnShelf.visible = false;
    setView('aisle', true); miraTo('aisle', true);
    objective('Two locks open. The wheel handle is dry — now turn Lock 3.');
    say('Handle found, high and dry. The aisle is a river now — mind the floating books.');
  } else if (n === 4) {
    state.timeLeft = 137; state.waterStep = 2; state.clue = true; state.key = true;
    state.handle = true; state.book = true;
    state.locks = [true, true, true]; state.wheelTurns = 3;
    state.doorTarget = 1; state.doorOpen01 = 1;
    doorParts.handleMesh.visible = true;
    miraParts.book.visible = true;
    setView('door', true);
    miraGoal.pos.set(5.2, 0, -3.5); miraGoal.rot = -0.18;
    mira.position.copy(miraGoal.pos); mira.rotation.y = miraGoal.rot;
    objective('The door is open. The archive lives.');
    say('Out — with the book dry and the river behind us.');
    $('bigwin').style.display = 'block';
    $('bigwin-n').textContent = fmtTime(state.timeLeft) + ' LEFT';
  }
  state.waterTarget = WATER_LEVELS[state.waterStep];
  state.waterY = state.waterTarget;
  renderInventory(); renderLocks();
}

renderInventory(); renderLocks();
window.__archive = { state, tryDrawer, tryChart, tryLock1, kpPress, tryLadder, tryLock3, setView };
if (SHOT) setupShot(Number(SHOT));
else $('start').style.display = 'flex';
animate();
