import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildWingB } from './wingB.js';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

const $ = (id) => document.getElementById(id);
const hud = $('hud'), hint = $('hint'), dialogEl = $('dialog'), startEl = $('start');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfd8f0);
scene.fog = new THREE.Fog(0xbfd8f0, 15, 60);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 1.7, 26);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
scene.add(new THREE.HemisphereLight(0xffffff, 0x888899, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 0.6);
sun.position.set(10, 20, 5);
scene.add(sun);

const H = 3.5, T = 0.4;
const colliders = [];
const wallMat = new THREE.MeshStandardMaterial({ color: 0xe8e4d8 });
const blue = new THREE.MeshStandardMaterial({ color: 0x1e50a0 });

function box(cx, cz, w, d, h, mat, collide = true, cy = h / 2) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(cx, cy, cz);
  scene.add(m);
  if (collide) colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  return m;
}
const wallX = (x1, x2, z, mat = wallMat, h = H) => box((x1 + x2) / 2, z, x2 - x1, T, h, mat);
const wallZ = (x, z1, z2, mat = wallMat) => box(x, (z1 + z2) / 2, T, z2 - z1, H, mat);
const block = (minX, maxX, minZ, maxZ) => colliders.push({ minX, maxX, minZ, maxZ });

const std = (o) => new THREE.MeshStandardMaterial(o);
const tile = std({ color: 0xe9e6df, roughness: 0.25, metalness: 0.1 });
const dark = std({ color: 0x23262e, roughness: 0.7 });
const stone = std({ color: 0x3a3e46, roughness: 0.8 });
const lightStone = std({ color: 0xd8d4c8, roughness: 0.6 });
const steel = std({ color: 0xc4cad2, metalness: 0.9, roughness: 0.15 });
const glass = std({ color: 0x9fc4e0, transparent: true, opacity: 0.35, metalness: 0.2, roughness: 0.05 });
const glow = new THREE.MeshBasicMaterial({ color: 0xffffff });
const yellow = new THREE.MeshBasicMaterial({ color: 0xffd21f });

box(0, 0, 160, 160, 0.1, std({ color: 0x55585e }), false, -0.05);
box(0, 25, 60, 18, 0.04, std({ color: 0x9a9a98 }), false, 0.02);
box(0, -7, 40, 14, 0.02, tile, false, 0.01);
box(0, 8, 16, 16, 0.02, tile, false, 0.01);
box(0, 1, 40, 30, 0.1, std({ color: 0x15171c }), false, H + 0.05);
box(0, 1, 42, 32, 0.2, stone, false, 6.6);

wallZ(-8, 0, 16, dark); wallZ(8, 0, 16, dark);
wallX(-20, -8, 16, stone, 3.5); wallX(8, 20, 16, stone, 3.5);
wallX(-8, -4, 16, lightStone); wallX(4, 8, 16, lightStone);
box(0, 16.1, 40, 0.8, 3, stone, false, 5);
block(-30, -20.2, -20, 34); block(20.2, 60, 0.2, 34); block(-30, 30, 34, 36);
for (const s of [-1, 1]) for (const x of [9.8, 12.6, 15.4, 18.2]) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.2), glass);
  w.position.set(s * x, 1.8, 16.22);
  scene.add(w);
}
const doors = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.4), glass);
doors.position.set(0, 1.7, 16);
scene.add(doors);
for (const x of [-4, -2, 0, 2, 4]) box(x, 16, 0.1, 0.1, 3.5, steel, false);
box(0, 16, 8, 0.1, 0.1, steel, false, 3.4);

{
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#e8c872'; g.font = 'bold 76px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('МИРЭА – РОССИЙСКИЙ ТЕХНОЛОГИЧЕСКИЙ УНИВЕРСИТЕТ', 1024, 68);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.125), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
  m.position.set(0, 5, 16.52);
  scene.add(m);
}

box(-18, 25, 12, 8, 0.1, std({ color: 0x3f7a35 }), false, 0.02);
box(-17, 21.5, 2.4, 0.5, 0.45, std({ color: 0x7a5a3a }));
box(-17, 21.2, 2.4, 0.1, 0.45, std({ color: 0x7a5a3a }), false, 0.7);
box(-12, 20, 0.2, 0.2, 4.5, std({ color: 0x777c84 }));
const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffee }));
lamp.position.set(-12, 4.6, 20);
scene.add(lamp);

for (const [x, z] of [[-5.5, 13], [5.5, 13], [-5.5, 4], [5.5, 4]]) box(x, z, 0.9, 0.9, H, steel);

for (const x of [-7, -5, -3, -1, 1, 3, 5, 7]) {
  box(x, 10, 0.25, 1.6, 1, steel);
  box(x, 10, 0.04, 1.4, 0.45, glass, false, 1.25);
}
for (let x = -7.5; x <= 7.5; x += 0.6) {
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), yellow);
  d.rotation.x = -Math.PI / 2;
  d.position.set(x, 0.04, 10);
  scene.add(d);
}

function strip(x1, z1, x2, z2) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.12), glow);
  m.position.set((x1 + x2) / 2, H - 0.08, (z1 + z2) / 2);
  m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  scene.add(m);
}
const paths = [
  [[-6, 15], [-3, 12], [3, 12], [6, 15]],
  [[-6, 7], [-3, 4], [3, 4], [6, 7]],
  [[0, 15], [0, 1]], [[-6, 15], [-6, 1]], [[6, 15], [6, 1]],
];
for (const p of paths) for (let i = 0; i < p.length - 1; i++) strip(...p[i], ...p[i + 1]);
for (let x = -6; x <= 6; x += 3) for (let z = 2; z <= 14; z += 3) {
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), glow);
  d.rotation.x = Math.PI / 2;
  d.position.set(x, H - 0.01, z);
  scene.add(d);
}

box(-7.2, 1.2, 0.4, 0.4, H, glow);
box(7.2, 1.2, 0.4, 0.4, H, glow);
box(0, 1.2, 15.2, 0.4, 0.4, glow, false, H - 0.2);

{
  const c = document.createElement('canvas');
  c.width = 1536; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 1536, 0);
  gr.addColorStop(0, '#0a3cff'); gr.addColorStop(1, '#0b1f8a');
  g.fillStyle = gr; g.fillRect(0, 0, 1536, 256);
  g.strokeStyle = '#e8c872'; g.fillStyle = '#e8c872'; g.lineWidth = 8;
  g.beginPath(); g.arc(150, 128, 80, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(150, 128, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.textBaseline = 'middle';
  g.font = 'bold 84px sans-serif'; g.fillText('ПОМОГИ РТУ МИРЭА СТАТЬ ЛУЧШЕ!', 290, 100);
  g.font = 'bold 64px sans-serif'; g.fillText('VOTE.MIREA.RU', 290, 190);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
  m.position.set(-7.78, 2.6, 7);
  m.rotation.y = Math.PI / 2;
  scene.add(m);
  const pl = new THREE.PointLight(0x3366ff, 20, 12);
  pl.position.set(-6, 2.8, 7);
  scene.add(pl);
}
wallX(-20, -8, 0); wallX(8, 20, 0);
wallZ(-20, -6, 0);
wallX(-20, -13, -6); wallX(-11, -1, -6); wallX(1, 11, -6); wallX(13, 20, -6);
for (const x of [-16, -8, -4, 4, 8, 16]) wallZ(x, -14, -6);
for (const x of [-12, 0, 12]) wallX(x - 4, x + 4, -14);

function sign(text, x, z) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#1e50a0'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#fff'; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 128, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
  m.position.set(x, 2.8, z);
  scene.add(m);
}
const rooms = [{ x: -12, n: '101' }, { x: 0, n: '203' }, { x: 12, n: '305' }];
rooms.forEach((r) => {
  sign(r.n, r.x, -5.75);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(r.x - 2 + i * 2, -9 + j * 2, 1.4, 0.7, 0.8, new THREE.MeshStandardMaterial({ color: 0x9c6b3b }));
});
box(0, -13.7, 6, 0.1, 2, new THREE.MeshStandardMaterial({ color: 0x1c3a2a }), false, 1.8).position.x = 12;

buildWingB({ scene, box, wallX, wallZ, std, H });

const npcs = [];
function npc(name, x, z, color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.3, 16), new THREE.MeshStandardMaterial({ color }));
  body.position.y = 0.65;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), new THREE.MeshStandardMaterial({ color: 0xf0c8a0 }));
  head.position.y = 1.5;
  g.add(body, head);
  g.position.set(x, 0, z);
  scene.add(g);
  const n = { name, group: g };
  npcs.push(n);
  colliders.push({ minX: x - 0.4, maxX: x + 0.4, minZ: z - 0.4, maxZ: z + 0.4 });
  return n;
}
const guard = npc('Охранник', -4, 7, 0x222222);
const teacher = npc('Преподаватель', 12, -12, 0x8a2a2a);
const student = npc('Студент ИПТИП', 28, -36, 0x2a6a8a);
const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.5, 4, 8), new THREE.MeshStandardMaterial({ color: 0x2a6a8a }));
arm.geometry.translate(0, 0.3, 0);
arm.position.set(-0.36, 1.1, 0);
student.group.add(arm);
const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0x552222 }));
smile.rotation.z = Math.PI;
smile.position.set(0, 1.46, 0.2);
student.group.add(smile);
for (const x of [-0.08, 0.08]) {
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0x222222 }));
  eye.position.set(x, 1.54, 0.2);
  student.group.add(eye);
}
const jokes = [
  'Привет! Ты чего такой серьёзный? Расслабься, сессия ещё не скоро... хотя она всегда «ещё не скоро».',
  'Знаешь, почему программисты путают Хэллоуин и Рождество? Потому что Oct 31 == Dec 25!',
  'Я в ИПТИП учусь. Тут даже кофе компилируется с первого раза. Ну, почти.',
  'Препод сказал: «Кто опоздает — тот не получит зачёт». Я пришёл вовремя, зато он опоздал.',
  'Что общего у студента и Wi-Fi в общаге? Оба пропадают в самый нужный момент.',
  'Мой код работает. Не знаю почему. Не трогай — вдруг перестанет.',
  'Лучший способ сдать экзамен — прийти на него. Остальное — детали!',
  'Спросили студента: «Сколько будет дважды два?» — «Зависит от того, в каком типе данных...»',
  'Если ты ищешь буфет — он где-то в корпусе А. Если ищешь смысл жизни — тоже там, но очередь.',
];
let jokeIdx = Math.floor(Math.random() * jokes.length), met = false;

let stage = 0;
const goals = [
  'Поговори с охранником на входе (клавиша E)',
  'Найди аудиторию 305 в коридоре и зайди внутрь',
  'Поговори с преподавателем в аудитории 305',
  'Задание выполнено! Ты успел на пару.',
];
const updateHud = () => (hud.innerHTML = `<b>Цель:</b> ${goals[stage]}`);
updateHud();

const talk = {
  [guard.name]: () => {
    if (stage === 0) { stage = 1; updateHud(); return 'Пропуск предъявлен? Ладно, проходи. Твоя пара в аудитории 305 — по коридору направо.'; }
    return 'Не задерживайся, пара уже началась!';
  },
  [student.name]: () => {
    if (!met) { met = true; return 'О, новое лицо! Добро пожаловать в корпус В, институт ИПТИП! Аудитории В-310…В-321 по обе стороны, а В-316 и В-317 — сразу слева, их соединяет дверь за шкафом коридора. И да, у меня для тебя есть пара шуток :)'; }
    jokeIdx = (jokeIdx + 1) % jokes.length;
    return jokes[jokeIdx];
  },
  [teacher.name]: () => {
    if (stage === 1 || stage === 2) { stage = 3; updateHud(); return 'Опаздываете... Но ладно, садитесь. Зачёт засчитан!'; }
    return 'Здравствуйте. Сначала, пожалуйста, получите пропуск у охранника.';
  },
};

const controls = new PointerLockControls(camera, renderer.domElement);
startEl.addEventListener('click', () => controls.lock());
controls.addEventListener('lock', () => (startEl.style.display = 'none'));
controls.addEventListener('unlock', () => (startEl.style.display = 'flex'));

const keys = {};
let dialogTimer = 0;
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE' && controls.isLocked) {
    const n = nearNpc();
    if (n) {
      dialogEl.style.display = 'block';
      dialogEl.innerHTML = `<b>${n.name}:</b> ${talk[n.name]()}`;
      clearTimeout(dialogTimer);
      dialogTimer = setTimeout(() => (dialogEl.style.display = 'none'), 5000);
    }
  }
});
addEventListener('keyup', (e) => (keys[e.code] = false));

function nearNpc() {
  return npcs.find((n) => n.group.position.distanceTo(new THREE.Vector3(camera.position.x, 0, camera.position.z)) < 2.5);
}

const R = 0.35;
const hits = (x, z) => colliders.some((c) => x > c.minX - R && x < c.maxX + R && z > c.minZ - R && z < c.maxZ + R);

const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (controls.isLocked) {
    const speed = (keys.ShiftLeft ? 7 : 4) * dt;
    const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
    const r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0; dir.normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const mv = dir.multiplyScalar(f).add(side.multiplyScalar(r));
    if (mv.lengthSq() > 0) mv.normalize().multiplyScalar(speed);
    const p = camera.position;
    if (!hits(p.x + mv.x, p.z)) p.x += mv.x;
    if (!hits(p.x, p.z + mv.z)) p.z += mv.z;
    if (stage === 1 && p.x > 8 && p.x < 16 && p.z < -6 && p.z > -14) { stage = 2; updateHud(); }
  }
  const sp = student.group.position, cp = camera.position;
  if (Math.hypot(cp.x - sp.x, cp.z - sp.z) < 8) {
    student.group.rotation.y = Math.atan2(cp.x - sp.x, cp.z - sp.z);
    arm.rotation.z = Math.PI - 0.6 + Math.sin(clock.elapsedTime * 8) * 0.4;
  } else arm.rotation.z = 0;
  student.group.position.y = Math.abs(Math.sin(clock.elapsedTime * 2)) * 0.03;
  const n = controls.isLocked ? nearNpc() : null;
  hint.textContent = n ? `[E] Поговорить: ${n.name}` : '';
  renderer.render(scene, camera);
}
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
