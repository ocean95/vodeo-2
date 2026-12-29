// 고흐 편의 공용 세트: 노란 집, 침실, 전시실, 손, 이젤
const BLUE = '#4a86d8', VIOLET = '#a78fdc', WHITE = '#f4f1ea';
const TALL = !!globalThis.VERTICAL; // 세로 영상에서는 벽과 바닥을 더 길게 지어요
const VINCENT = { plain: true, colors: { hair: '#b5562a', top: '#3f6fa8', topd: '#2f5583', pants: '#6b5a48', boot: '#3d2c20' } };

function createKit(THREE) {
  const rnd = makeRandom(77), unit = new THREE.BoxGeometry(1, 1, 1), pick = a => a[Math.floor(rnd() * a.length)], K = { rnd, pick, unit };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });
  K.std = std;

  // 무대: 배경, 카메라, 은은한 빛
  K.stage = ({ bg = '#05060c', fog, hemi = ['#8fa5e0', '#141018', .5] } = {}) => {
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 16 / 9, 1, 4000);
    scene.background = new THREE.Color(bg); if (fog) scene.fog = new THREE.Fog(bg, ...fog);
    const amb = new THREE.HemisphereLight(...hemi); scene.add(amb);
    return { scene, camera, amb, look(px, py, pz, tx, ty, tz, fov = 38) { camera.position.set(px, py, pz); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(tx, ty, tz); } };
  };
  K.box = (p, w, h, d, color, x, y, z, o) => { const m = new THREE.Mesh(unit, color.isMaterial ? color : std(color, o)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  K.blocks = (p, list, o = {}) => {
    const m = new THREE.InstancedMesh(unit, std('#ffffff', o), list.length), t = new THREE.Object3D(), c = new THREE.Color();
    list.forEach(([x, y, z, w, h, d, col], i) => { t.position.set(x, y, z); t.scale.set(w, h, d); t.updateMatrix(); m.setMatrixAt(i, t.matrix); m.setColorAt(i, c.set(col)); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; p.add(m); return m;
  };
  K.canvas = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  K.sheet = (p, w, h, map, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map, ...o })); m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m; };
  const arts = {}; K.art = (wall = BLUE) => arts[wall] ||= (() => { const t = new THREE.CanvasTexture(paintRoom(wall, 1520)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();

  K.point = (p, color, power, range, x, y, z, shadow) => { const l = new THREE.PointLight(color, power, range, 1); l.position.set(x, y, z); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.radius = 5; } p.add(l); return l; };
  K.sun = (p, color, power, x, y, z, size = 170) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.001; l.shadow.normalBias = .6; l.shadow.radius = 4; Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 900 }); p.add(l, l.target); return l; };
  const glowMap = glowTexture(THREE);
  K.glow = (p, size, color = '#ffffff', x = 0, y = 0, z = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.set(size, size, 1); s.position.set(x, y, z); p.add(s); return s; };
  K.points = (p, n, place, color, size, o = {}) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(place(i), i * 3); const m = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(a, 3)), new THREE.PointsMaterial({ color, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o })); m.frustumCulled = false; p.add(m); return m; };
  K.stars = (p, n = 500) => K.points(p, n, () => { const a = rnd() * 6.28, h = .06 + rnd() * .9, r = Math.sqrt(1 - h * h); return [Math.cos(a) * r * 900, h * 900, Math.sin(a) * r * 900]; }, '#dfe8ff', 2.6, { sizeAttenuation: false });

  // 하늘: 위 색과 아래 색을 바꿀 수 있어요
  const rgb = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3(n >> 16 & 255, n >> 8 & 255, n & 255).divideScalar(255); };
  K.sky = p => {
    const u = { a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() } };
    const m = new THREE.Mesh(new THREE.SphereGeometry(1200, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
      vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 v;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,.55,normalize(v).y)),1.);}' }));
    p.add(m);
    return (top1, low1, top2 = top1, low2 = low1, k = 0) => { u.a.value.copy(rgb(top1)).lerp(rgb(top2), k); u.b.value.copy(rgb(low1)).lerp(rgb(low2), k); };
  };

  /* 벽: 한 점에서 새 색이 번질 수 있어요 */
  const plaster = K.canvas(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 2600; i++) { const v = 222 + rnd() * 33, x = rnd() * w, y = rnd() * h, a = rnd() * 6.28; g.strokeStyle = `rgba(${v},${v},${v},.6)`; g.lineWidth = 3 + rnd() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke(); } });
  plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
  K.spreadMat = color => {
    const m = std(color, { map: plaster }), u = { uC: { value: new THREE.Vector3() }, uR: { value: -20 }, uT: { value: new THREE.Color(VIOLET) } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec3 uC,uT;uniform float uR;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat e=sin(vW.x*.3+vW.y*.2)*2.+sin(vW.y*.55-vW.x*.17+vW.z*.3)*1.8;diffuseColor.rgb=mix(uT*diffuseColor.rgb,diffuseColor.rgb,smoothstep(uR-12.,uR,distance(vW,uC)+e));');
    };
    m.userData.spread = u; return m;
  };

  /* 침실: 그림과 같은 배치. 앞쪽은 카메라가 볼 수 있게 열려 있어요 */
  K.room = (p, { wall = VIOLET, guest = false, pane = '#ffe6a6', door = false, tall = TALL } = {}) => {
    const g = new THREE.Group(), W = 156, H = 84, Z = -55; p.add(g);
    const wm = K.spreadMat(wall), back = K.box(g, W, H, 4, wm, 0, H / 2, Z - 2);
    const left = K.box(g, 4, H, 120, wm, -W / 2 - 2, H / 2, Z + 58), right = K.box(g, 4, H, 120, wm, W / 2 + 2, H / 2, Z + 58);
    if (tall) for (const b of [K.box(g, W, 150, 4, wm, 0, H + 75, Z - 2), K.box(g, 4, 150, 120, wm, -W / 2 - 2, H + 75, Z + 58), K.box(g, 4, 150, 120, wm, W / 2 + 2, H + 75, Z + 58)]) b.castShadow = false;
    const fl = []; for (let x = -W / 2 + 4; x < W / 2; x += 8) for (let i = 0; i < 6; i++) fl.push([x, -1, Z + 10 + i * 24 - (x / 8 % 2 ? 12 : 0), 7.7, 2, 23.6, pick(['#a8623f', '#9a5838', '#b06a45', '#935334'])]);
    const floor = K.blocks(g, fl), skirt = K.box(g, W, 4, 1, '#e9dcc0', 0, 2, Z + .5);
    // 침대: 머리 쪽이 왼쪽이에요
    const B = new THREE.Group(); B.position.set(-32, 0, Z + 20); g.add(B);
    const wood = guest ? '#a9743c' : '#dd9f2a', dark = guest ? '#8d5e2f' : '#c98a1e';
    K.box(B, 3, 34, 32, dark, -34, 17, 0); K.box(B, 3, 22, 32, dark, 34, 11, 0); K.box(B, 66, 5, 32, wood, 0, 8, 0);
    K.box(B, 65, 5, 29, '#f3ead2', 0, 13, 0); K.box(B, 13, 4, 22, '#fbf6e6', -25, 17, 0);
    const cover = K.box(B, 44, 5.6, 31, guest ? '#d9cfae' : '#c23b2e', 11, 13.6, 0); K.box(B, 3, 5.9, 31.2, guest ? '#ece4c8' : '#e2705c', -11.5, 13.7, 0);
    // 창문: 계단처럼 쌓은 아치
    const N = new THREE.Group(); N.position.set(42, 47, Z + .6); g.add(N);
    const glass = new THREE.MeshBasicMaterial({ color: pane });
    for (const [w, h, y] of [[28, 30, 0], [22, 4, 17], [14, 3, 20.5]]) { K.box(N, w + 5, h + 4, 1.6, '#6d4a2c', 0, y, 0); const q = K.box(N, w, h, .6, glass, 0, y - .2, 1.2); q.castShadow = false; }
    K.box(N, 1.6, 37, 1, '#6d4a2c', 0, 3.5, 1.9); K.box(N, 28, 1.6, 1, '#6d4a2c', 0, 2, 1.9);
    // 둥근 탁자와 물병, 모자, 깔개
    const T = new THREE.Group(); T.position.set(48, 0, Z + 24); g.add(T);
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 2, 16), std('#d99a2b')); disk.position.y = 21; disk.castShadow = disk.receiveShadow = true; T.add(disk);
    K.box(T, 4, 20, 4, '#a8701a', 0, 10, 0); K.box(T, 13, 2, 13, '#a8701a', 0, 1, 0); K.box(T, 5, 8, 5, '#2f7f79', -4, 26, 0); K.box(T, 3, 3, 3, '#2f7f79', -4, 31, 0); K.box(T, 8, 2, 6, '#7a3b5e', 5, 23, 1); K.box(T, 7, 1.6, 5, '#d8b04a', 5, 24.8, 1);
    if (!guest) { K.box(g, 10, 1.4, 1.4, '#6d4a2c', -34, 62, Z + 1.5); K.box(g, 13, 1.6, 5, '#dcb54e', -34, 55, Z + 3); K.box(g, 7, 5, 4, '#dcb54e', -34, 58, Z + 3); for (let i = 0; i < 6; i++) K.box(g, 6, .5, 20, i % 2 ? '#e8cf8a' : '#3f7a58', -2 + i * 6, .3, Z + 72); }
    if (door) { K.box(g, 1, 52, 30, '#6d4a2c', W / 2 - .3, 26, Z + 82); K.box(g, 1, 48, 25, '#201812', W / 2 - .7, 24, Z + 82); }
    const mats = new Set(); g.traverse(o => o.material && mats.add(o.material));
    return { g, wall: wm, spread: wm.userData.spread, back, left, right, glass, bed: B, cover, table: T, window: N, mats: [...mats], floor, skirt, Z };
  };

  /* 노란 집: 블록 목록을 돌려줘서 하나씩 흩어지게 할 수 있어요 */
  K.house = (p, { x = 0, z = -60, lit = 0 } = {}) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const L = [], glassL = [], yel = ['#e8b83a', '#efc348', '#e2ae30', '#f0c955', '#e6b544'];
    for (let y = 3; y < 90; y += 6) for (let i = -45; i <= 45; i += 6) for (const s of [1, -1]) L.push([i, y, s * 27, 5.9, 5.9, 5.9 + rnd() * .5, y < 6 ? '#b99a5e' : pick(yel)]);
    for (let y = 3; y < 90; y += 6) for (let k = -21; k <= 21; k += 6) for (const s of [1, -1]) L.push([s * 45, y, k, 5.9 + rnd() * .5, 5.9, 5.9, y < 6 ? '#b99a5e' : pick(yel)]);
    for (let r = 0; r < 5; r++) for (let i = -51 + r * 6; i <= 51 - r * 6; i += 6) for (let k = -33 + r * 6; k <= 33 - r * 6; k += 6) if (r === 4 || Math.abs(i) > 40 - r * 6 || Math.abs(k) > 22 - r * 6) L.push([i, 92 + r * 5, k, 5.9, 5, 5.9, pick(['#b5603c', '#a85535', '#c06a44'])]);
    const win = (wx, wy) => { L.push([wx, wy, 30.4, 14, 20, 1.4, '#f6ead0']); glassL.push([wx, wy, 31.2, 10, 16, 1, '#ffffff']); L.push([wx, wy, 31.9, 1.2, 16, .8, '#f6ead0']); for (const s of [-1, 1]) L.push([wx + s * 10.5, wy, 31.2, 6, 20, 1.6, pick(['#3f8a5c', '#377d52'])]); };
    [-29, 0, 29].forEach(w => win(w, 66)); [-29, 29].forEach(w => win(w, 28));
    L.push([0, 21, 30.6, 20, 42, 1.6, '#f6ead0'], [0, 20, 31.6, 15, 39, 1.4, '#3a7f56'], [5, 20, 32.6, 1.6, 1.6, 1, '#f2cf4a'], [0, 45, 33, 26, 2.4, 7, '#b5603c']);
    const body = K.blocks(g, L), panes = K.blocks(g, glassL, { color: '#56718f', emissive: '#ffc45e', emissiveIntensity: lit, roughness: .3 });
    return { g, body, panes, list: L, glassList: glassL };
  };
  K.street = (p, zmax = TALL ? 420 : 170) => {
    const base = K.box(p, 900, 1, zmax + 176, '#5f594f', 0, -4, (zmax - 164) / 2);
    const L = []; for (let x = -300; x <= 300; x += 12) for (let z = -170; z <= zmax; z += 12) L.push([x + (z / 12 % 2 ? 6 : 0), -2 + rnd() * .5, z, 11.6, 4, 11.6, pick(['#8d8577', '#978f80', '#857d70', '#9c9485'])]);
    const B = []; for (const [bx, bw, bh, c] of [[-128, 74, 78, '#c9b8a0'], [130, 78, 66, '#bfae9c'], [-214, 84, 104, '#b5a693'], [220, 86, 92, '#c4b4a2']]) { B.push([bx, bh / 2, -72, bw, bh, 50, c], [bx, bh + 3, -72, bw + 8, 7, 58, '#9c5b41']); for (let i = -1; i <= 1; i += 2) for (let y = 24; y < bh - 8; y += 34) B.push([bx + i * bw / 4, y, -46.6, 11, 17, 1.4, '#4c5b70']); }
    for (const [tx, tz, th] of [[-76, -46, 74], [82, -44, 62]]) { B.push([tx, 6, tz, 4, 14, 4, '#6b4a30']); for (let y = 12; y < th; y += 6) { const w = 15 * Math.sin(Math.PI * (y + 6) / (th + 14)) + 2; B.push([tx, y, tz, w, 6, w, pick(['#3e6b45', '#457550', '#37613f'])]); } }
    const out = [K.blocks(p, L), K.blocks(p, B), base]; out[0].userData.ground = base.userData.ground = true; return out;
  };

  /* 전시실: 장면 1과 같은 벽과 바닥 */
  K.gallery = (p, pics) => {
    const fl = [], wl = [], fr = [], gold = ['#a9782a', '#b98732', '#986a22'];
    for (let x = -152; x <= 152; x += 8) for (let z = -56; z < 160; z += 24) fl.push([x, -1, z + (x / 8 % 2 ? 12 : 0), 7.8, 2, 23.8, pick(['#4b3324', '#543a29', '#432d20', '#5b402d'])]);
    for (let x = -160; x <= 160; x += 16) for (let y = 8; y < (TALL ? 290 : 130); y += 16) wl.push([x, y, -64, 15.8, 15.8, 4 + rnd() * .8, pick(['#2c3350', '#2f3757', '#29304b'])]);
    wl.push([0, 3, -60, 320, 6, 5, '#1c2136']); K.blocks(p, fl, { roughness: .5 }); K.blocks(p, wl);
    return pics.map(({ x, y = 50, w, h, map }) => {
      const m = K.sheet(p, w, h, map, x, y, -58.8, { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .1, roughness: .7 });
      const L = []; for (let i = -w / 2 - 2; i <= w / 2 + 2.1; i += 4) for (const s of [-1, 1]) L.push([x + i, y + s * (h / 2 + 2), -59, 3.9, 4, 4 + rnd(), pick(gold)]);
      for (let i = -h / 2 + 2; i < h / 2; i += 4) for (const s of [-1, 1]) L.push([x + s * (w / 2 + 2), y + i, -59, 4, 3.9, 4 + rnd(), pick(gold)]); K.blocks(p, L, { roughness: .4 });
      return m;
    });
  };

  /* 가까이 보이는 손: 손바닥이 +z, 손가락이 위를 봐요. curl(0)=펴기, curl(1)=쥐기 */
  K.hand = (p, { sleeve = '#2f9e8f', cuff = '#227468', skin = '#f1c29a', flip = 1 } = {}) => {
    const tilt = new THREE.Group(), g = new THREE.Group(); p.add(tilt); tilt.add(g);
    K.box(g, 5.6, 5.2, 2.2, skin, 0, 0, 0); K.box(g, 5, 3, 2.4, skin, 0, -3.6, 0); K.box(g, 6.6, 3, 3.6, cuff, 0, -6, 0); K.box(g, 6, 40, 3.2, sleeve, 0, -27, 0);
    const fingers = [-2.1, -.7, .7, 2.1].map((x, i) => { const f = new THREE.Group(); f.position.set(x, 2.5, 0); g.add(f); K.box(f, 1.25, 2.4 + (i % 3 ? .5 : 0), 1.6, skin, 0, 1.2, 0); const e = new THREE.Group(); e.position.y = 2.5; f.add(e); K.box(e, 1.2, 2, 1.5, skin, 0, .9, 0); return [f, e]; });
    const thumb = new THREE.Group(); thumb.position.set(-2.7 * flip, -1.2, .2); g.add(thumb); K.box(thumb, 1.5, 3.8, 1.6, skin, -.5 * flip, 1.4, .2);
    const curl = k => { fingers.forEach(([f, e], i) => { const q = clamp01(k * 1.25 - i * .06); f.rotation.x = 1.6 * q; e.rotation.x = 1.45 * q; }); thumb.rotation.z = mix(.75, -.55, k) * flip; thumb.rotation.x = k * .75; }; curl(0);
    return { tilt, g, curl };
  };
  K.powder = (p, n, place, size = .35) => { const L = Array.from({ length: n }, () => [...place(), 0, 0, 0, '#ffffff']); L.forEach(l => { const s = size * (.5 + rnd()); l[3] = l[4] = l[5] = s; }); const m = K.blocks(p, L, { emissive: '#ffffff', emissiveIntensity: .35 }); m.castShadow = false; m.userData.list = L; return m; };
  // 여러 블록을 한꺼번에 움직여요: move(위치정보, i, 임시물체)
  const tmp = new THREE.Object3D();
  K.move = (m, list, fn) => { list.forEach((l, i) => { tmp.position.set(l[0], l[1], l[2]); tmp.rotation.set(0, 0, 0); tmp.scale.set(l[3], l[4], l[5]); fn(l, i, tmp); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); }); m.instanceMatrix.needsUpdate = true; };
  // 두 점을 잇는 팔
  K.reach = (m, a, b, thick = 4) => { m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); m.scale.set(thick, thick, a.distanceTo(b)); };
  K.easel = (p, x, y, z, w, h) => { for (const s of [-1, 1]) { const l = K.box(p, 2, y + h / 2 + 8, 2, '#8a5c34', x + s * w * .32, (y + h / 2 + 8) / 2, z - 3); l.rotation.z = s * .08; } K.box(p, w * .9, 2, 5, '#8a5c34', x, y - h / 2 - 1.5, z); K.box(p, w, h, 1.4, '#e4dccb', x, y, z - .9); };
  // 읽을 수 없는 글씨
  K.scribble = (g, x, y, w, size, color) => { g.strokeStyle = color; g.lineWidth = size * .11; g.lineCap = g.lineJoin = 'round'; let q = x; while (q < x + w) { const len = size * (1 + rnd() * 3); g.beginPath(); g.moveTo(q, y); for (let k = 0; k < len; k += size * .22) g.lineTo(q + k, y + (rnd() - .5) * size * (rnd() < .2 ? 1.3 : .55)); g.stroke(); q += len + size * .5; } };
  K.mori = p => { const m = createMori(THREE); p.add(m.root); m.goggles.position.y = 0; m.armR.rotation.set(-.32, 0, -.06); m.lamp = K.point(p, '#ffb65c', 26, 200, 0, 0, 0, true); m.halo = K.glow(p, 18, '#ffffff');
    m.light = (t, k = 1) => { m.lantern.rotation.x = -m.armR.rotation.x + Math.sin(t * 1.3) * .03; m.root.updateMatrixWorld(true); m.lantern.localToWorld(m.lamp.position.set(0, -5.5, 0)); m.halo.position.copy(m.lamp.position); m.glass.emissiveIntensity = 2.2 * k; m.lamp.intensity = 26 * k * (1 + Math.sin(t * 11) * .025); m.halo.material.opacity = .55 * k; m.head.rotation.z = 0; };
    m.walk = (ph, a = .6) => { m.legR.rotation.x = Math.sin(ph) * a; m.legL.rotation.x = -Math.sin(ph) * a; m.armL.rotation.x = Math.sin(ph) * a * .8; m.root.position.y = Math.abs(Math.cos(ph)) * .8 * (a / .6); }; return m; };
  K.vincent = (p, hat) => { const v = createMori(THREE, { ...VINCENT, hat }); p.add(v.root); return v; };
  K.sit = (m, k, seat = 16) => { m.hips.position.y = mix(0, seat - 10, k); m.legR.rotation.x = m.legL.rotation.x = -Math.PI / 2 * k; };
  return K;
}
