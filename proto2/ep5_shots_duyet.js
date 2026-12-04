// Cảnh thử để chụp ảnh duyệt bối cảnh tập 5 (không phải phim).
let FLASH = 0, RICE = 1, EAT = 0, GRAIN = 0.6, FEAST = 0, BM = 'none', BK = 0, LM = 'none', LK = 0, HB = null, HL = null, FE = null, AB = 0;
let KET = 0, FX = null, TAPON = 0;
// lớp phủ 2D (dấu X, đồng hồ, mặt cắt da) vẽ trên khung hình 1080x1920
const fxC = document.createElement('canvas'); fxC.width = 1080; fxC.height = 1920; fxC.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; document.getElementById('stage').insertBefore(fxC, document.getElementById('cap')); const fxG = fxC.getContext('2d');
function fxDraw(t, lt, sh) { fxG.clearRect(0, 0, 1080, 1920); if (FX) FX(fxG, t, lt); }
const na = makeChar(A, NA, NAVAR, 2.0), ba = makeChar(A, BA, BAVAR, 2.75), bac = makeChar(A, BAC, HXVAR, 2.75), chu = makeChar(A, CHU, HXVAR, 2.82);
const hs = (c, lx, lz, e, o) => { const [x, z] = HP(lx, lz); c.show(x, z, e, o); };
// đặt nhân vật sao cho bàn tay phải (tư thế 'out') nằm đúng dưới miệng vòi, theo hướng máy quay của cảnh
const atTap = (c, shot, e, o = {}) => { const [p, l] = shot.kf[0], f = new THREE.Vector3(l[0] - p[0], 0, l[2] - p[2]).normalize(), r = new THREE.Vector3(-f.z, 0, f.x), k = c.Hc * HANDK; c.show(TAPW.x - r.x * k - f.x * 0.14, TAPW.z - r.z * k - f.z * 0.14, e, o); };
const HANDK = 0.275;
const cam = (lx, y, lz) => HV(lx, y, lz);
const P2 = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const SHOTS = [
  { t: 0, set: 'lang', mood: 'green', fov: [40, 40], kf: [[cam(0.6, 2.3, 12.5), cam(0.6, 1.3, 3.5)], [cam(0.6, 2.3, 12.5), cam(0.6, 1.3, 3.5)]],
    on() { KET = 1; hs(na, -0.25, 4.7, 'hurt', { turn: 0.2 }); hs(ba, 1.55, 4.3, 'panic', { turn: -0.5 }); } },
  { t: 3, set: 'lang', mood: 'green', fov: [50, 50], kf: [[cam(0.3, 2.0, 12.6), cam(0.3, 1.5, 4.3)], [cam(0.3, 2.0, 12.6), cam(0.3, 1.5, 4.3)]],
    on() { KET = 1; hs(ba, -1.15, 4.7, 'tube', { turn: 0.3 }); hs(bac, 0.3, 4.2, 'bottle', { turn: 0 }); hs(chu, 1.75, 4.7, 'ice', { turn: -0.3 });
      FX = (g) => { [ba, bac, chu].forEach((c) => { const [x, y] = P2(c.x, c.y + (c === chu ? 1.3 : 1.62), c.z); fxX(g, x + (c === chu ? 0 : 100), y, 150); }); }; } },
  { t: 6, set: 'lang', mood: 'green', fov: [38, 38], kf: [[cam(0.4, 1.7, 9.8), cam(2.25, 1.25, 3.0)], [cam(0.4, 1.7, 9.8), cam(2.25, 1.25, 3.0)]],
    on() { KET = 1; atTap(na, this, 'tap', { turn: 0.15 }); hs(ba, 0.9, 3.2, 'guide', { turn: 0.5 }); FX = (g) => fxTimer(g, 540, 330, 170, 1200); } },
  { t: 9, set: 'lang', mood: 'green', fov: [30, 30], kf: [[cam(1.5, 1.45, 6.6), cam(2.7, 1.15, 3.0)], [cam(1.5, 1.45, 6.6), cam(2.7, 1.15, 3.0)]],
    on() { KET = 1; atTap(na, this, 'tapok', { turn: 0.1 }); FX = (g) => fxTimer(g, 540, 330, 170, 432); } },
  { t: 12, set: 'lang', mood: 'green', fov: [40, 40], kf: [[cam(0.6, 2.3, 12.5), cam(0.6, 1.3, 3.5)], [cam(0.6, 2.3, 12.5), cam(0.6, 1.3, 3.5)]],
    on(lt, t) { KET = 1; FX = (g) => { g.fillStyle = 'rgba(12,16,30,.55)'; g.fillRect(0, 0, 1080, 1920); fxSkin(g, 90, 380, 900, 760, 1, 0.9, t); }; } },
  { t: 15, set: 'lang', mood: 'green', fov: [40, 40], kf: [[[-22.5, 2.5, 15.2], [-38, 2.7, 12.5]], [[-22.5, 2.5, 15.2], [-38, 2.7, 12.5]]],
    on() { ba.show(-32.6, 12.2, 'glad', { turn: 2.7 }); na.show(-31.9, 13.5, 'walk', { turn: 2.7 }); } },
  { t: 18, set: 'lang', mood: 'green', fov: [56, 56], kf: [[cam(4, 9, 15), cam(1, 0.5, 2)], [cam(4, 9, 15), cam(1, 0.5, 2)]], on() { KET = 0; } },
];
SHOTS.forEach((s, i) => { s.i = i; });
const CUTS = SHOTS.map((s) => s.t);
await new Promise((r) => setTimeout(r, 3000));
