import * as THREE from 'three';

export function buildLabs({ scene, box, wallX, std, H }) {
  const white = std({ color: 0xe8eaec, roughness: 0.8 });
  const cab = std({ color: 0xd9dcdf, roughness: 0.7 });
  const floor = std({ color: 0x8c9296, roughness: 0.6 });
  const ceil = std({ color: 0x2a2e35 });
  const deskMat = std({ color: 0xe6d8b4, roughness: 0.6 });
  const black = std({ color: 0x1a1a1c });
  const grey = std({ color: 0xaeb4ba, roughness: 0.5 });
  const blueC = std({ color: 0x4a78b0 });
  const orangeC = std({ color: 0xd9792a });
  const blackC = std({ color: 0x222226 });
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x1e78ff });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xbfe0ff });
  const green = new THREE.MeshBasicMaterial({ color: 0x1f9a4a });

  function plane(w, h, mat, ry, x, y, z) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.rotation.y = ry;
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }

  function chair(x, z, mat, dz) {
    box(x, z, 0.4, 0.4, 0.05, mat, false, 0.45);
    box(x, z + dz * 0.2, 0.4, 0.04, 0.35, mat, false, 0.65);
    box(x, z, 0.06, 0.06, 0.45, black, false, 0.22);
  }

  function desk(x0, x1, z, sgn, chairMats) {
    const len = x1 - x0, cx = (x0 + x1) / 2;
    box(cx, z, len, 0.8, 0.04, deskMat, true, 0.74);
    box(x0 + 0.05, z, 0.05, 0.7, 0.72, white, false);
    box(x1 - 0.05, z, 0.05, 0.7, 0.72, white, false);
    for (let x = x0 + 0.6; x < x1; x += 1.05) {
      box(x, z, 0.06, 0.06, 0.2, black, false, 0.86);
      box(x, z, 0.55, 0.04, 0.33, black, false, 1.1);
      plane(0.5, 0.29, screenMat, sgn > 0 ? 0 : Math.PI, x, 1.1, z + sgn * 0.025);
      box(x, z + sgn * 0.22, 0.4, 0.12, 0.02, white, false, 0.77);
      chair(x, z + sgn * 0.85, chairMats[Math.round(x * 3) % chairMats.length], sgn);
    }
  }

  function room(zc) {
    box(22, zc, 8, 8, 0.03, floor, false, 0.03);
    box(22, zc, 8, 8, 0.05, ceil, false, H - 0.03);
    for (const o of [-3, -1, 1, 3]) box(22, zc + o, 6, 0.1, 0.05, lamp, false, H - 0.07);
    for (const o of [-2, 2]) {
      plane(2.4, 1.4, winMat, Math.PI / 2, 18.22, 1.8, zc + o);
      box(18.4, zc + o, 0.3, 2.2, 0.12, white, false, 0.8);
    }
  }

  room(-10);
  room(-18);

  desk(18.6, 22.8, -6.8, -1, [blackC]);
  desk(18.6, 22.8, -13.2, 1, [blackC]);
  for (const z of [-8.2, -11.8]) {
    box(19.4, z, 0.8, 0.8, 0.9, grey);
    plane(0.25, 0.25, green, Math.PI / 2, 19.81, 0.65, z);
  }
  box(18.8, -10, 0.5, 0.8, 0.9, white);

  desk(18.6, 22.8, -20.2, 1, [blueC, orangeC]);
  desk(18.6, 22.8, -15.8, -1, [blueC, orangeC]);
  for (const z of [-21.6, -17.4]) {
    box(19.2, z, 1.6, 0.5, 0.9, white);
    plane(1.4, 0.5, green, 0, 19.2, 1.05, z + 0.26);
  }
  {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 288;
    const g = cv.getContext('2d');
    g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#c0392b'; g.fillRect(20, 20, 472, 30);
    g.fillStyle = '#ddd';
    for (let i = 0; i < 8; i++) g.fillRect(20, 70 + i * 26, 472, 14);
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
    tv.rotation.y = Math.PI / 2;
    tv.position.set(18.22, 2.3, -18);
    scene.add(tv);
  }

  wallX(18, 23.4, -14, cab);
  wallX(24.6, 26, -14, cab);
  box(24, -14, 1.2, 0.4, H - 2.2, cab, false, 2.2 + (H - 2.2) / 2);
  for (const dz of [-0.22, 0.22]) {
    for (const [a, b] of [[18, 23.4], [24.6, 26]]) {
      const n = Math.round((b - a) / 0.9), w = (b - a) / n;
      for (let i = 0; i < n; i++) box(a + w * (i + 0.5), -14 + dz, w - 0.02, 0.02, 2.5, cab, false);
    }
    box(24, -14 + dz, 1.2, 0.02, 0.35, cab, false, 2.35);
  }
  box(23.4, -14.6, 0.05, 1.2, 2.1, white, false, 1.05);
  for (const dz of [-0.24, 0.24]) {
    box(23.95, -14 + dz, 0.03, 0.03, 0.2, black, false, 1.0);
    box(24.05, -14 + dz, 0.03, 0.03, 0.2, black, false, 1.0);
  }
}
