// Thử phong cách: phòng 3D (Three.js + bloom) + nhân vật 2D viền đậm dựng đứng trong cảnh.
// Cảnh tự nghĩ: phòng điều khiển tàu lặn, không lấy nội dung video mẫu.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920;
const INK = '#16161d';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b0d1c');
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 100);
camera.position.set(0.35, 2.5, 8.2);
camera.lookAt(0, 2.55, -3);

// ---------- tiện ích canvas ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const box = (w, h, d, mat, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  scene.add(m); return m;
};
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const glow = (map, k = 1.6) => new THREE.MeshBasicMaterial({ map, toneMapped: false, color: new THREE.Color(k, k, k) });

// ---------- phòng ----------
const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3d3f9a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = ['#8f92e8', '#262866', '#c9cbff'][i % 3];
    g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
  }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 5);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), std('#ffffff', { map: floorTex, roughness: 0.55 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

box(16, 7, 0.3, std('#232a52'), 0, 3.5, -4.2);                 // tường sau
box(0.3, 7, 12, std('#1c2146'), -4.6, 3.5, 0);                  // tường trái
box(0.3, 7, 12, std('#1c2146'), 4.6, 3.5, 0);                   // tường phải
const ceilTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4b3fa8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8f86e6'; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
});
ceilTex.wrapS = ceilTex.wrapT = THREE.RepeatWrapping; ceilTex.repeat.set(8, 6);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshBasicMaterial({ map: ceilTex }));
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 6.2, 0); scene.add(ceil);
box(9.4, 0.55, 0.5, std('#0f1226'), 0, 5.45, -3.9);             // dầm trên màn hình
const strip = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.07, 0.1),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.9, 2.3), toneMapped: false }));
strip.position.set(0, 5.12, -3.62); scene.add(strip);

// dải đồng hồ
const clockTex = canvasTex(2048, 128, (g, w, h) => {
  g.fillStyle = '#07080f'; g.fillRect(0, 0, w, h);
  g.font = '700 60px Consolas, monospace'; g.fillStyle = '#ffb21e'; g.textBaseline = 'middle';
  ['ĐỘ SÂU  3 812 m', '04:17:38', 'ÁP SUẤT  382 atm', '11:59'].forEach((s, i) => g.fillText(s, 60 + i * 520, h / 2 + 4));
});
const clock = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.42), glow(clockTex, 1.25));
clock.position.set(0, 4.62, -4.0); scene.add(clock);

// màn hình lớn
const screenTex = canvasTex(1536, 1024, (g, w, h) => {
  g.fillStyle = '#0d1436'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,200,255,.35)'; g.lineWidth = 3;
  for (let r = 90; r < 700; r += 90) { g.beginPath(); g.arc(w / 2, h * 0.78, r, 0, 7); g.stroke(); }
  for (let a = 0; a < 12; a++) {
    g.beginPath(); g.moveTo(w / 2, h * 0.78);
    g.lineTo(w / 2 + Math.cos(a * Math.PI / 6) * 800, h * 0.78 + Math.sin(a * Math.PI / 6) * 800); g.stroke();
  }
  g.fillStyle = '#7dffb0';
  [[420, 640], [980, 560], [1130, 760], [610, 820]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); });
  // băng cảnh báo
  g.fillStyle = '#e11d2e'; g.fillRect(150, 150, w - 300, 300);
  g.strokeStyle = '#ffd7da'; g.lineWidth = 8; g.strokeRect(166, 166, w - 332, 268);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'italic 900 118px "Segoe UI", sans-serif';
  g.fillText('ĐÊM NAY', w / 2, 245); g.fillText('KHÔNG BẬT ĐÈN', w / 2, 362);
  g.fillStyle = '#ffd400';
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(150 + i * 30, 140); g.lineTo(170 + i * 30, 140); g.lineTo(150 + i * 30, 100); g.lineTo(130 + i * 30, 100); g.fill(); }
  g.fillStyle = '#cfe6ff'; g.font = '700 38px Consolas, monospace'; g.textAlign = 'left';
  g.fillText('LỆNH TÀU MẸ · MÃ 0417', 350, 122);
});
box(7.4, 4.3, 0.15, std('#0a0c18'), 0, 2.45, -4.0);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 4.0), glow(screenTex, 1.08));
screen.position.set(0, 2.45, -3.91); scene.add(screen);

// bàn điều khiển
function desk(x, z, label) {
  box(2.3, 0.95, 0.9, std('#2b2f45'), x, 0.475, z);
  box(2.4, 0.09, 1.0, std('#eef0f6', { roughness: 0.4 }), x, 1.0, z);
  const t = canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = '#11131f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
    g.font = '800 34px "Segoe UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h / 2);
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: t }));
  p.position.set(x, 0.78, z + 0.46); scene.add(p);
}
desk(-1.75, 0.6, 'SONAR'); desk(2.1, 0.2, 'LÁI');
// nút bấm phát sáng + chồng sổ
const btn = (x, y, z, c) => {
  box(0.42, 0.06, 0.42, std('#f4f4f4'), x, y, z);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 32), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  b.position.set(x, y + 0.06, z); scene.add(b);
};
btn(1.45, 1.08, 0.3, new THREE.Color(2.4, 0.9, 0.5)); btn(-1.0, 1.08, 0.7, new THREE.Color(0.5, 2.2, 1.6));
['#f2c230', '#e2453c', '#3b82f6', '#f5f5f5'].forEach((c, i) => box(0.09, 0.42, 0.5, std(c), 2.55 + i * 0.11, 1.26, 0.15));
box(0.5, 0.36, 0.5, std('#ffd91a', { emissive: '#3a2f00' }), 1.95, 1.23, 0.15);
// vòng vàng trên sàn + ghế trụ
[[-0.6, 1.9], [1.5, 2.4]].forEach(([x, z]) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, 0.1), toneMapped: false }));
  ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.04, z); scene.add(ring);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.07, 40), std('#1b1d2a', { roughness: 0.3, metalness: 0.6 }));
  base.position.set(x, 0.035, z); base.receiveShadow = true; scene.add(base);
});

// ---------- ánh sáng ----------
scene.add(new THREE.HemisphereLight('#b9c4ff', '#1a1838', 0.55));
const key = new THREE.SpotLight('#ffffff', 26, 22, 0.7, 0.6, 1.4);
key.position.set(1.5, 6, 4.5); key.target.position.set(0, 1, 0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004;
scene.add(key, key.target);
const rim = new THREE.PointLight('#ff4d5e', 5, 9); rim.position.set(0, 3.2, -3); scene.add(rim);
const lamp = new THREE.PointLight('#ffe9c2', 2.5, 6); lamp.position.set(-0.9, 4.75, -3.4); scene.add(lamp);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6), toneMapped: false }));
bulb.position.copy(lamp.position); scene.add(bulb);

// ---------- nhân vật 2D ----------
function drawChar(g, w, h, o) {
  const cx = w / 2;
  g.lineCap = g.lineJoin = 'round';
  const limb = (pts, lw = 15) => {
    g.strokeStyle = INK; g.lineWidth = lw; g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    g.stroke();
  };
  const headY = 250, headR = 150, bodyTop = 400, bodyH = o.seated ? 250 : 330, bodyW = 200;
  if (!o.seated) {
    limb([[cx - 45, bodyTop + bodyH - 20], [cx - 60, 860], [cx - 52, 985], [cx - 62, 995], [cx - 85, 1000]]);
    limb([[cx + 45, bodyTop + bodyH - 20], [cx + 70, 850], [cx + 58, 985], [cx + 66, 995], [cx + 88, 1000]]);
  }
  o.arms.forEach((a) => limb(a.map(([x, y]) => [cx + x, bodyTop + y])));
  // thân hạt đậu
  g.beginPath(); g.roundRect(cx - bodyW / 2, bodyTop, bodyW, bodyH, 95);
  g.fillStyle = o.shirt; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  g.save(); g.clip();
  g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(cx + 30, bodyTop, bodyW, bodyH);
  g.restore();
  if (o.tie) {
    g.fillStyle = '#eef1f7'; g.beginPath(); g.moveTo(cx - 34, bodyTop + 6); g.lineTo(cx, bodyTop + 70); g.lineTo(cx + 34, bodyTop + 6); g.fill();
    g.fillStyle = o.tie; g.beginPath(); g.moveTo(cx - 12, bodyTop + 16); g.lineTo(cx + 12, bodyTop + 16); g.lineTo(cx + 16, bodyTop + 150); g.lineTo(cx, bodyTop + 175); g.lineTo(cx - 16, bodyTop + 150); g.fill();
    g.lineWidth = 5; g.stroke();
  }
  if (o.badge) {
    g.fillStyle = '#ffd24a'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.arc(cx + 52, bodyTop + 80, 20, 0, 7); g.fill(); g.stroke();
  }
  // đầu
  g.beginPath(); g.arc(cx, headY, headR, 0, 7);
  g.fillStyle = '#fbfbf7'; g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(40,50,120,.13)'; g.beginPath(); g.arc(cx + 70, headY + 40, headR, 0, 7); g.fill();
  // tóc
  g.fillStyle = o.hair; g.beginPath();
  g.ellipse(cx - 8, headY - 118, 170, 78, -0.08, 0, 7); g.fill();
  g.restore();
  g.lineWidth = 13; g.strokeStyle = INK; g.beginPath(); g.arc(cx, headY, headR, 0, 7); g.stroke();
  // tai nghe
  if (o.headset) {
    g.lineWidth = 16; g.strokeStyle = '#2a2d3a'; g.beginPath(); g.arc(cx, headY, headR + 14, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.fillStyle = '#2a2d3a';
    [-1, 1].forEach((s) => { g.beginPath(); g.roundRect(cx + s * (headR + 2) - 22, headY - 50, 44, 100, 18); g.fill(); });
    g.lineWidth = 8; g.beginPath(); g.moveTo(cx - headR - 4, headY + 40); g.quadraticCurveTo(cx - headR, headY + 120, cx - 70, headY + 112); g.stroke();
    g.beginPath(); g.arc(cx - 66, headY + 112, 11, 0, 7); g.fill();
  }
  // mặt
  const ex = 52, ey = headY - 5, look = o.look || 0;
  [-1, 1].forEach((s) => {
    const x = cx + s * ex + look;
    g.fillStyle = INK; g.beginPath(); g.ellipse(x, ey, 15, o.eyes === 'wide' ? 22 : 17, 0, 0, 7); g.fill();
    if (o.eyes === 'wide') {
      g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, 33, 0, 7); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(x + look * 0.3, ey, 13, 0, 7); g.fill();
    }
    if (o.eyes === 'lid') { g.fillStyle = '#e4e4ea'; g.fillRect(x - 34, ey - 34, 68, 30); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 32, ey - 5); g.lineTo(x + 32, ey - 5); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath();
    const by = ey - (o.eyes === 'wide' ? 58 : 44);
    g.moveTo(x - 30, by + (o.brow || 0) * s * -1); g.lineTo(x + 30, by + (o.brow || 0) * s); g.stroke();
  });
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath();
  if (o.mouth === 'open') { g.fillStyle = '#5a1620'; g.ellipse(cx + look, headY + 70, 24, 30, 0, 0, 7); g.fill(); g.stroke(); }
  else if (o.mouth === 'smirk') { g.moveTo(cx - 22 + look, headY + 68); g.quadraticCurveTo(cx + 12 + look, headY + 84, cx + 36 + look, headY + 56); g.stroke(); }
  else { g.moveTo(cx - 22 + look, headY + 72); g.lineTo(cx + 22 + look, headY + 72); g.stroke(); }
}

function addChar(o, x, z, height) {
  const tex = canvasTex(640, 1024, (g, w, h) => drawChar(g, w, h, o));
  const hW = height * 640 / 1024;
  // alphaTest + customDepthMaterial: nhân vật phẳng vẫn đổ bóng đúng hình xuống sàn
  const m = new THREE.Mesh(new THREE.PlaneGeometry(hW, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, color: '#e9e9ee' }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  m.castShadow = true;
  // ngồi: đáy thân (y=650/1024 của ảnh) nằm ở mặt ghế 0.75
  m.position.set(x, o.seated ? 0.75 - height * (1024 - 650) / 1024 + height / 2 : height / 2 - 0.02, z);
  m.lookAt(camera.position.x, m.position.y, camera.position.z);
  scene.add(m);
}

addChar({ shirt: '#3b78d8', hair: '#c9622b', seated: true, headset: true, eyes: 'wide', look: 16, mouth: 'open', badge: true,
  arms: [[[-80, 60], [-150, 150], [-110, 215]], [[80, 60], [140, 150], [95, 215]]] }, -2.3, 0.1, 2.3);
addChar({ shirt: '#5d6577', hair: '#23232b', seated: true, headset: true, eyes: 'lid', look: 10, mouth: 'flat', badge: true,
  arms: [[[-80, 60], [-140, 160], [-100, 215]], [[80, 60], [130, 150], [90, 215]]] }, -1.15, 0.0, 2.3);
addChar({ shirt: '#f4f5f8', tie: '#31456e', hair: '#23232b', headset: true, eyes: 'lid', look: -8, mouth: 'smirk', brow: 6,
  arms: [[[-88, 70], [-150, 150], [-95, 250]], [[88, 70], [175, 40], [150, -70]]] }, 0.55, 1.7, 2.75);

// ---------- hậu kỳ ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.22, 0.5, 1.02));
composer.addPass(new OutputPass());
composer.render();

document.getElementById('cap').textContent = 'tàu lặn,';
window.__ready = true;
