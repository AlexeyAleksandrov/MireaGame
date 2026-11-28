import * as THREE from 'three';
import { buildLabs } from './labs.js';

export function buildWingB({ scene, box, wallX, wallZ, std, H }) {
  const cream = std({ color: 0xeee6d2, roughness: 0.9 });
  const orange = std({ color: 0xc87a45, roughness: 0.6 });
  const trim = std({ color: 0xe9d9b0 });
  const white = std({ color: 0xf4f4f0 });
  const wood = std({ color: 0x9c6b3b });
  const yellow = new THREE.MeshBasicMaterial({ color: 0xf2c61d });
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });

  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#b9b7b0'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = (90 + Math.random() * 130) | 0;
    g.fillStyle = `rgb(${v},${v},${v - 5})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
  }
  const base = new THREE.CanvasTexture(c);
  base.wrapS = base.wrapT = THREE.RepeatWrapping;
  base.colorSpace = THREE.SRGBColorSpace;
  const floorMat = (w, d) => {
    const t = base.clone();
    t.needsUpdate = true;
    t.repeat.set(w / 3, d / 3);
    return std({ map: t, roughness: 0.5 });
  };

  function label(text, w, h, bg, fg, font, ry, x, y, z) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = Math.round(512 * h / w);
    const x2 = cv.getContext('2d');
    x2.fillStyle = bg; x2.fillRect(0, 0, cv.width, cv.height);
    x2.fillStyle = fg; x2.font = font; x2.textAlign = 'center'; x2.textBaseline = 'middle';
    x2.fillText(text, 256, cv.height / 2 + 4);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
    m.rotation.y = ry;
    m.position.set(x, y, z);
    scene.add(m);
  }

  const wainX = (x1, x2, z) => {
    box((x1 + x2) / 2, z, x2 - x1, T2, 1.3, orange, false);
    box((x1 + x2) / 2, z, x2 - x1, T2 + 0.02, 0.05, trim, false, 1.32);
  };
  const wainZ = (x, z1, z2) => {
    box(x, (z1 + z2) / 2, T2, z2 - z1, 1.3, orange, false);
    box(x, (z1 + z2) / 2, T2 + 0.02, z2 - z1, 0.05, trim, false, 1.32);
  };
  const T2 = 0.44;

  const dc = [-50, -42, -34, -26, -18, -10];
  function gapWall(x, zMin, zMax) {
    let prev = zMin;
    const seg = (a, b) => { wallZ(x, a, b, cream); wainZ(x, a, b); };
    for (const k of dc) { seg(prev, k - 1); prev = k + 1; }
    seg(prev, zMax);
    for (const k of dc) box(x, k, 0.4, 2, H - 2.3, cream, false, 2.3 + (H - 2.3) / 2);
  }

  box(26, -3, 12, 6, 0.02, floorMat(12, 6), false, 0.01);
  box(29, -30, 6, 48, 0.02, floorMat(6, 48), false, 0.01);
  box(22, -30, 8, 48, 0.02, floorMat(8, 48), false, 0.01);
  box(36, -30, 8, 48, 0.02, floorMat(8, 48), false, 0.01);
  box(26, -3, 12, 6, 0.1, white, false, H + 0.05);
  box(29, -30, 6, 48, 0.1, white, false, H + 0.05);
  box(22, -30, 8, 48, 0.1, white, false, H + 0.05);
  box(36, -30, 8, 48, 0.1, white, false, H + 0.05);

  const panelAt = (x, z) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), lamp);
    p.rotation.x = Math.PI / 2;
    p.position.set(x, H - 0.01, z);
    scene.add(p);
  };
  for (let z = -4; z >= -52; z -= 4) { panelAt(27.5, z); panelAt(30.5, z); }
  panelAt(22, -3); panelAt(25, -3);
  for (const k of dc) for (const x of [22, 36]) panelAt(x, k);

  wallX(20, 32, 0, cream); wainX(20, 32, 0);
  wallX(18, 26, -6, cream); wainX(18, 26, -6);
  gapWall(26, -54, -6);
  gapWall(32, -54, 0);
  wallX(26, 32, -54, cream); wainX(26, 32, -54);
  wallZ(18, -54, -6, cream); wallZ(40, -54, -6, cream);
  for (const z of [-54, -46, -38, -30, -22]) { wallX(18, 26, z, cream); wallX(32, 40, z, cream); }
  wallX(32, 40, -14, cream);

  dc.forEach((k, i) => {
    label(`В-${321 - i}`, 1, 0.35, '#f2c61d', '#222', 'bold 120px sans-serif', Math.PI / 2, 26.22, 2.55, k);
    label(`В-${310 + i}`, 1, 0.35, '#f2c61d', '#222', 'bold 120px sans-serif', -Math.PI / 2, 31.78, 2.55, k);
    const cxs = k === -10 || k === -18 ? [36] : [22, 36];
    for (const cx of cxs) for (const dz of [-2.5, 2.5]) for (const o of [-1.2, 1.2]) box(cx + o, k + dz, 0.6, 1.2, 0.75, wood);
  });
  buildLabs({ scene, box, wallX, std, H });

  box(29, -30, 0.4, 48, 0.02, yellow, false, 0.02);
  box(24.5, -3, 9, 0.4, 0.02, yellow, false, 0.02);

  for (const [x, z] of [[27.4, -24], [30.6, -40], [27.4, -48]]) {
    box(x, z, 0.9, 0.9, H, cream);
    box(x, z, 0.94, 0.94, 1.3, orange, false);
    label('ИПТИП', 0.8, 0.3, '#f2c61d', '#222', 'bold 130px sans-serif', Math.PI / 2, x + 0.46, 2.2, z);
    label('ИПТИП', 0.8, 0.3, '#f2c61d', '#222', 'bold 130px sans-serif', -Math.PI / 2, x - 0.46, 2.2, z);
  }

  function board(w, ry, x, z) {
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = Math.round(1024 * 0.25 * 5 / w);
    const b = cv.getContext('2d');
    b.fillStyle = '#b8a070'; b.fillRect(0, 0, cv.width, cv.height);
    b.fillStyle = '#f2c61d'; b.fillRect(0, 0, cv.width, 70);
    b.fillStyle = '#222'; b.font = 'bold 48px sans-serif'; b.textBaseline = 'middle';
    b.fillText('ИПТИП   РАСПИСАНИЕ ЗАНЯТИЙ', 20, 36);
    const cols = ['#2b4c8c', '#3a6a45', '#7a3a3a', '#ddd'];
    for (let i = 0; i < 5; i++) {
      b.fillStyle = cols[i % 4];
      b.fillRect(30 + i * 195, 110, 160, 110);
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * cv.height / 1024), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
    m.rotation.y = ry;
    m.position.set(x, 1.9, z);
    scene.add(m);
  }
  board(5, -Math.PI / 2, 31.79, -22);
  board(3, Math.PI / 2, 26.21, -30);

  const win = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshBasicMaterial({ color: 0xcfe8ff }));
  win.position.set(29, 1.8, -53.78);
  scene.add(win);
}
