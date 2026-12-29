SCENES[1] = THREE => {
const scene = new THREE.Scene();
scene.background = new THREE.Color('#020308');
scene.fog = new THREE.Fog('#020308', 120, 330);
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 1, 600);
const WALL = -60, PIC = { w: 76, h: 54, y: 50 };

/* ---------- 전시실 ---------- */
const rnd = makeRandom(5), unit = new THREE.BoxGeometry(1, 1, 1);
function blocks(list, rough = .9) {
  const m = new THREE.InstancedMesh(unit, new THREE.MeshStandardMaterial({ roughness: rough }), list.length), o = new THREE.Object3D();
  list.forEach(([x, y, z, w, h, d, c], i) => { o.position.set(x, y, z); o.scale.set(w, h, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(c)); });
  m.receiveShadow = true; scene.add(m); return m;
}
const pick = a => a[Math.floor(rnd() * a.length)], floor = [], wall = [], trim = [];
for (let x = -128; x <= 128; x += 8) for (let z = -56; z < 160; z += 24)
  floor.push([x, -1, z + (x / 8 % 2 ? 12 : 0), 7.8, 2, 23.8, pick(['#4b3324', '#543a29', '#432d20', '#5b402d'])]);
for (let x = -128; x <= 128; x += 16) for (let y = 8; y < (TALL ? 290 : 130); y += 16) wall.push([x, y, WALL - 4, 15.8, 15.8, 4 + rnd() * .8, pick(['#2c3350', '#2f3757', '#29304b'])]);
for (const s of [-1, 1]) for (let z = -56; z < 160; z += 16) for (let y = 8; y < (TALL ? 290 : 130); y += 16) wall.push([s * 134, y, z, 4, 15.8, 15.8, pick(['#262c46', '#2a304c'])]);
trim.push([0, 3, WALL, 260, 6, 5, '#1c2136']);
for (const x of [-92, 92]) { trim.push([x, 60, WALL + 2, 14, 120, 10, '#363f63'], [x, 6, WALL + 3, 20, 12, 14, '#40496f']); }
blocks(floor, .45); blocks(wall); blocks(trim);

/* ---------- 그림과 액자 ---------- */
const art = paintRoom();
const artMap = new THREE.CanvasTexture(art); artMap.colorSpace = THREE.SRGBColorSpace; artMap.anisotropy = 8;
const picture = new THREE.Mesh(new THREE.PlaneGeometry(PIC.w, PIC.h),
  new THREE.MeshStandardMaterial({ map: artMap, bumpMap: new THREE.CanvasTexture(art), bumpScale: 1.4, roughness: .7, emissive: '#ffffff', emissiveMap: artMap, emissiveIntensity: 0 }));
picture.position.set(0, PIC.y, WALL + 1.2); picture.receiveShadow = true; scene.add(picture);
const frame = [], gold = ['#a9782a', '#b98732', '#986a22'];
for (let x = -PIC.w / 2 - 2; x <= PIC.w / 2 + 2.1; x += 4) for (const s of [-1, 1]) frame.push([x, PIC.y + s * (PIC.h / 2 + 2), WALL + 1, 3.9, 4, 4 + rnd(), pick(gold)]);
for (let y = -PIC.h / 2 + 2; y < PIC.h / 2; y += 4) for (const s of [-1, 1]) frame.push([s * (PIC.w / 2 + 2), PIC.y + y, WALL + 1, 4, 3.9, 4 + rnd(), pick(gold)]);
blocks(frame, .4);

/* ---------- 모리와 빛 ---------- */
const mori = createMori(THREE);
mori.root.rotation.y = Math.PI; scene.add(mori.root);
mori.lens.emissiveMap = artMap;
const parts = []; mori.root.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m !== mori.lens && m !== mori.glass) parts.push(m); }); });
parts.forEach(m => m.emissive.set('#ffd98a'));

const night = new THREE.HemisphereLight('#6d86c8', '#0a0c16', .16); scene.add(night);
const rim = new THREE.DirectionalLight('#7f9cf0', .9); rim.position.set(-70, 90, 50); scene.add(rim);
const lamp = new THREE.PointLight('#ffb65c', 0, 260, 1); lamp.castShadow = true;
lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.004; lamp.shadow.camera.near = 1; lamp.shadow.radius = 5; scene.add(lamp);
const onArt = new THREE.SpotLight('#eef1ff', 0, 260, .55, .8, 0); onArt.position.set(0, 74, 30); onArt.target = picture; scene.add(onArt);
const bounce = new THREE.PointLight('#6fa8ff', 0, 90, 1); bounce.position.set(-6, 36, -34); scene.add(bounce);
const warm = new THREE.PointLight('#ffc182', 0, 90, 1); warm.position.set(14, 22, -30); scene.add(warm);   // 1-3에서 얼굴을 비추는 랜턴 빛
const glowMap = glowTexture(THREE);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); scene.add(glow);

// 공기 중의 먼지
const dustPos = new Float32Array(420 * 3).map((_, i) => i % 3 === 0 ? (rnd() - .5) * 150 : i % 3 === 1 ? rnd() * 90 : WALL + 6 + rnd() * 140);
const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dustPos, 3)),
  new THREE.PointsMaterial({ color: '#ffd9a0', size: .28, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);

// 모리가 흩어질 때의 빛 조각
const N = 420, bits = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial({ color: '#ffd684', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), N);
bits.frustumCulled = false; scene.add(bits);
const seeds = Array.from({ length: N }, () => ({ x: (rnd() - .5) * 15, y: rnd() * 32, z: (rnd() - .5) * 6, d: rnd() * .9, a: rnd() * 6.28, r: 5 + rnd() * 12, s: .5 + rnd() * .8 }));
const SPOT = new THREE.Vector3(0, 41, -44), o3 = new THREE.Object3D(), v = new THREE.Vector3();

function look(px, py, pz, tx, ty, tz, fov) {
  camera.position.set(px, py, pz); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(tx, ty, tz);
}

function draw({ renderer, shot, local: s, t }) {
  // 기본 자세
  const flick = 1 + Math.sin(t * 11) * .025 + Math.sin(t * 17.3) * .02, breath = Math.sin(t * 1.7);
  let on = 1, eyes = shot === 3 ? 1 : 0, body = 1, spread = 0, charge = 0;
  mori.root.position.set(0, 0, shot === 3 ? -36 : 0);
  mori.head.rotation.set(-.14 + breath * .01, 0, 0);
  mori.armL.rotation.set(breath * .02, 0, .03); mori.armR.rotation.set(-.32, 0, -.06);
  bounce.intensity = 0; warm.intensity = 0; mori.lens.emissiveIntensity = 0;

  if (shot === 0) {                       // 1-1 랜턴이 켜져요
    on = s < 1.9 ? 0 : s < 2.02 ? .55 : s < 2.2 ? .08 : mix(.25, 1, ramp(s, 2.2, 4.2));
    look(0, 24, 100, 0, 38, WALL, 38);
  } else if (shot === 1) {                // 1-2 카메라가 다가가요
    const k = ramp(s, .3, 5.8);
    look(mix(21, -3.8, k), mix(37, 65, k), mix(70, WALL + 17, k), mix(2, -3.8, k), mix(46, 65.4, k), WALL, mix(40, 38, k));
  } else if (shot === 2) {                // 1-3 고글을 내려요
    eyes = ramp(s, 1.5, 3.1);
    mori.armL.rotation.set(mix(-2.42, -2.12, eyes), 0, -.22);
    if (s > 4) mori.armL.rotation.x = -2.12;
    look(23, 31, -27, -.6, 28.2, -4, 30);
    bounce.intensity = 14; warm.intensity = 42 * flick; mori.lens.emissiveIntensity = ramp(s, 2.4, 3.8) * .9;
  } else {                                // 1-4 작은 빛으로 바뀌어요
    charge = ramp(s, .7, 1.7); body = s < 1.75 ? 1 : 0; spread = clamp01((s - 1.7) / 2.6);
    look(33, 33, 40, -3, 43, WALL + 6, 38);
    mori.lens.emissiveIntensity = .5;
  }

  mori.goggles.position.y = -2.6 * eyes;
  mori.lantern.rotation.x = -mori.armR.rotation.x + Math.sin(t * 1.3) * .03;
  mori.root.visible = !!body;
  parts.forEach(m => m.emissiveIntensity = charge * 1.6);
  mori.glass.emissiveIntensity = on * 2.2 * flick;

  // 빛의 자리: 랜턴 → 떠 있는 점
  mori.root.updateMatrixWorld(true);
  mori.lantern.localToWorld(v.set(0, -5.5, 0));
  if (!body) { const k = ramp(spread, .1, 1); v.lerp(SPOT, k); v.y += Math.sin(t * 2) * .6 * k; }
  lamp.position.copy(v); lamp.intensity = on * flick * (body ? 34 : 30);
  glow.position.copy(v); const gs = (body ? 20 : mix(34, 15, spread)) * flick; glow.scale.set(gs, gs, 1); glow.material.opacity = on * (body ? .6 : 1);
  onArt.intensity = on * 1.5 * flick; picture.material.emissiveIntensity = on * .3 * flick; rim.intensity = .12 + on * .8; dust.material.opacity = on * .55;
  dust.position.set(Math.sin(t * .2) * 3, Math.sin(t * .13) * 2, 0);

  bits.visible = spread > 0 && spread < 1;
  if (bits.visible) {
    seeds.forEach((p, i) => {
      const k = ramp(spread * 1.9, p.d, p.d + 1), swirl = Math.sin(k * Math.PI) * p.r, a = p.a + k * 5;
      o3.position.set(mix(p.x, SPOT.x, k) + Math.cos(a) * swirl, mix(p.y, SPOT.y, k) + Math.sin(a) * swirl * .6, mix(-36 + p.z, SPOT.z, k) + Math.sin(a) * swirl * .5);
      o3.scale.setScalar(p.s * (1 - k * .75)); o3.rotation.set(a, a, 0); o3.updateMatrix(); bits.setMatrixAt(i, o3.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;
  }
  (renderer.reframe || (() => {}))(camera);
  renderer.render(scene, camera);
}

return {
  title: '어둠 속의 파란 방', draw,
  shots: [{ id: '1-1', seconds: 7 }, { id: '1-2', seconds: 6 }, { id: '1-3', seconds: 6 }, { id: '1-4', seconds: 6 }],
  lines: [
    { from: 3.4, to: 6.4, text: '아주 유명한 방이 하나 있어요.' },
    { from: 7.4, to: 9.5, text: '고흐가 그린 침실.' }, { from: 9.7, to: 12.6, text: '벽은 온통 파란색이죠.' },
    { from: 14.6, to: 18.4, text: '그런데 이 파란색에는\n비밀이 있어요.' },
    { from: 20.2, to: 23.6, text: '그림이 태어난 날로\n가 볼게요.', band: true }],
  ambience(audio, out) {
    [[55, .05], [82.5, .028], [110.4, .016]].forEach(([f, vol], i) => {
      const o = audio.createOscillator(), g = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain();
      o.frequency.value = f; g.gain.value = vol; l.frequency.value = .07 + i * .05; lg.gain.value = vol * .5;
      l.connect(lg).connect(g.gain); o.connect(g).connect(out); o.start(); l.start();
    });
  },
  cues: [
    { at: 1.9, play: (a, o) => { tone(a, o, 1900, .05, .09, 'triangle'); tone(a, o, 1400, .05, .1, 'triangle', .28); } },
    { at: 2.3, play: (a, o) => [220, 330, 440].forEach((f, i) => tone(a, o, f, .05, 3.5, 'sine', i * .12)) },
    { at: 16, play: (a, o) => tone(a, o, 620, .05, .12, 'triangle') },
    { at: 20.6, play: (a, o) => [523, 659, 784, 988, 1175, 1568].forEach((f, i) => tone(a, o, f, .045, 2.6, 'sine', i * .28)) }]
};
};
