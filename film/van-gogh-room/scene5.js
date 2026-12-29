SCENES[5] = THREE => {
  const cuff = { sleeve: '#3f6fa8', cuff: '#2f5583' };
  // 물에 젖어 얼룩지고 물감이 벗겨진 첫 그림
  const stained = K => K.canvas(1520, 1080, g => { g.drawImage(K.art(VIOLET).image, 0, 0, 1520, 1080); for (let i = 0; i < 26; i++) { const x = K.rnd() * 1520, y = 1080 - K.rnd() * K.rnd() * 900, r = 40 + K.rnd() * 130, q = g.createRadialGradient(x, y, r * .4, x, y, r); q.addColorStop(0, 'rgba(92,74,52,.26)'); q.addColorStop(.86, 'rgba(70,54,36,.36)'); q.addColorStop(1, 'rgba(70,54,36,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.fillStyle = '#e6ddca'; for (let i = 0; i < 70; i++) { const x = K.rnd() * 1520, y = 1080 - K.rnd() * 420, w = 6 + K.rnd() * 30; g.fillRect(x, y, w, w * (.4 + K.rnd())); } });
  const topHand = (K, p, x, z, flip) => { const h = K.hand(p, { ...cuff, flip }); h.tilt.scale.setScalar(1.5); h.g.rotation.set(-Math.PI / 2, Math.PI, 0); h.tilt.position.set(x, 0, z); h.tilt.rotation.y = -flip * .28; h.curl(.12); return h; };
  return {
    title: '쉼을 그린 사람',
    ambience: (a, o) => pad(a, o, [45, 52, 60, 64], .013),
    shots: [
      { id: '5-1', seconds: 8, lines: [[.4, 3.7, '고흐가 색으로 담고 싶었던 건\n쉼이었어요.'], [4, 7.7, '보는 사람의 마음까지\n쉬게 하는 방이요.']], cues: arp(.4, .95, [57, 64, 69, 72, 76, 72, 69]).map(c => [c.at, c.play]),
        make(K) {
          const S = K.stage({ hemi: ['#e4dcff', '#5a4058', 1] }); K.room(S.scene, { wall: VIOLET }); K.sun(S.scene, '#ffe2b0', 1.5, 70, 100, 90, 130); K.point(S.scene, '#c9a8ff', 26, 170, -20, 66, 10);
          const m = K.mori(S.scene); m.lantern.visible = false; m.root.rotation.y = .12; S.look(6, 40, 92, -8, 29, -30, 42);
          return { ...S, update(s, t) { const k = ramp(s, 1.4, 3.6); K.sit(m, k, 16); m.root.position.set(-6, 0, mix(-8, -18, k)); m.armL.rotation.x = m.armR.rotation.x = mix(0, -.95, k); m.head.rotation.x = .1 * k + Math.sin(t * 1.2) * .015; m.light(t, 0); } };
        } },
      { id: '5-2', seconds: 7, lines: [[.6, 2.7, '하지만 강물이 넘쳐,'], [3, 6.5, '그림은 습기에 상하고 말았어요.']], cues: [[0, (a, o) => hiss(a, o, { len: 7, vol: .07, freq: 1800, q: .3, fade: .8 })], [1, (a, o) => piano(a, o, 45, .06)], [3.2, (a, o) => piano(a, o, 41, .06)]],
        make(K) {
          const S = K.stage({ bg: '#121c38', fog: [170, 560], hemi: ['#6a86c8', '#1a2238', .85] }), sky = K.sky(S.scene); sky('#0a1024', '#223158'); const town = new THREE.Group(); S.scene.add(town); const ghost = new THREE.Group(); S.scene.add(ghost); K.house(town, { z: -70, lit: 1.5 }); K.house(ghost, { z: -70, lit: 1.5 }); K.street(town, 24); K.street(ghost, 24).forEach((q, i) => q.visible = i === 1);
                    const quay = K.box(S.scene, 900, 30, 6, '#6a6a76', 0, -15.1, 33); const water = K.box(S.scene, 1200, 1, 900, '#22406e', 0, 0, 200, { transparent: true, opacity: .74, roughness: .12, metalness: .3 }); water.castShadow = false;
          K.point(S.scene, '#ffc766', 26, 130, 0, 40, -10); const moon = K.sun(S.scene, '#8fa8ff', .7, -100, 150, 120, 200); moon.castShadow = false;
          const N = 700, pos = new Float32Array(N * 6), seed = Array.from({ length: N }, () => [(K.rnd() - .5) * 320, K.rnd() * 170, 150 - K.rnd() * 230]), rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: '#a9c2f0', transparent: true, opacity: .34 })); rain.frustumCulled = false; S.scene.add(rain);
          const foam = Array.from({ length: 90 }, () => [(K.rnd() - .5) * 420, 0, 130 - K.rnd() * 190, 8 + K.rnd() * 22, .3, .7, '#7f9fd0']), fm = K.blocks(S.scene, foam, { transparent: true, opacity: .45 }); S.look(0, 36, 182, 0, 34, -60, 44);
          return { ...S, update(s, t) { const y = mix(-13, 5, ramp(s, .8, 5.8)) + Math.sin(t * 1.5) * .3; water.position.y = y - .5; ghost.scale.y = -1; ghost.position.y = 2 * y; const flood = ramp(y, .3, 2.2), soak = ramp(y, 2.2, 4.4); ghost.visible = y > 2.2; town.children.forEach(q => { if (q.userData.ground) q.visible = y < 2.2; }); quay.visible = y < 2.2; water.material.opacity = mix(mix(.8, 1, flood), .66, soak); seed.forEach(([x, q, z], i) => { const yy = ((q - s * 190 + i) % 170 + 170) % 170 - 8; pos.set([x, yy, z, x + .8, yy + 7, z], i * 6); }); rain.geometry.attributes.position.needsUpdate = true; K.move(fm, foam, (l, i, q) => { q.position.set(l[0] + Math.sin(t * .7 + i) * 7, y + .2, l[2]); q.visible = true; }); } };
        } },
      { id: '5-3', seconds: 6, lines: [[.5, 2.9, '신문지를 덮어 말렸지만,', true], [3.2, 5.6, '잉크가 번졌어요.', true]], cues: [[1.1, (a, o) => hiss(a, o, { len: 1.9, vol: .05, freq: 3400 })], [3.2, (a, o) => piano(a, o, 52, .05)]],
        make(K) {
          const S = K.stage({ bg: '#1a1210', hemi: ['#d9d4ea', '#4a3426', .8] }); for (let i = -6; i <= 6; i++) K.box(S.scene, 11.7, 2, 280, K.pick(['#7a4e2c', '#855632', '#6f4627']), i * 12, -1, 0);
          K.sheet(S.scene, 54, 38, stained(K), 0, .4, -2).rotation.x = -Math.PI / 2; const news = K.canvas(1200, 860, (g, w, h) => { g.fillStyle = '#d8d1bd'; g.fillRect(0, 0, w, h); K.scribble(g, 90, 80, 1000, 74, '#38332c'); g.fillStyle = '#38332c'; g.fillRect(60, 135, w - 120, 5); for (let c = 0; c < 4; c++) { for (let y = 175; y < 820; y += 21) if (c !== 1 || y > 440) K.scribble(g, 60 + c * 275, y, 215, 13, '#4a443b'); } g.fillStyle = '#8f8876'; g.fillRect(335, 170, 235, 235); });
          const P = new THREE.Group(); S.scene.add(P); const n = K.sheet(P, 62, 45, news, 0, 0, 0, { side: THREE.DoubleSide }); n.rotation.x = -Math.PI / 2; n.castShadow = true; const L = topHand(K, P, -25, 10, 1), R = topHand(K, P, 25, 10, -1); L.tilt.position.y = R.tilt.position.y = 2; K.sun(S.scene, '#ffe0b0', 2, -60, 110, -50, 80); S.look(0, 84, 5, 0, 0, 0, 38);
          return { ...S, update(s) { const k = ramp(s, .9, 3); P.position.set(0, mix(17, .9, k), mix(-30, -2, k)); P.rotation.x = mix(.42, 0, k); } };
        } },
      { id: '5-4', seconds: 8, note: '1889년', lines: [[.6, 4.2, '이듬해 고흐는\n같은 방을 다시 그렸어요.'], [4.9, 7.3, '그리고 한 번 더.']], cues: arp(.5, .9, [53, 60, 65, 69, 72, 77, 81]).map(c => [c.at, c.play]),
        make(K) {
          const S = K.stage({ hemi: ['#e8e4ff', '#5c4434', .9] }); K.box(S.scene, 260, 300, 4, K.spreadMat('#77748a'), 0, 150, -42); const f = []; for (let x = -124; x <= 124; x += 8) for (let z = -36; z < 80; z += 24) f.push([x, -1, z + (x / 8 % 2 ? 12 : 0), 7.7, 2, 23.6, K.pick(['#8a5534', '#7f4c2e', '#935c3a'])]); K.blocks(S.scene, f);
          const old = K.sheet(S.scene, 46, 33, stained(K), -52, 17.4, -33); old.rotation.x = -.2; const ob = K.box(S.scene, 47.5, 34.5, 1.4, '#c9bda4', -52, 17.4, -34.2); ob.rotation.x = -.2; K.easel(S.scene, 14, 45, -10, 60, 43); K.sheet(S.scene, 60, 43, K.canvas(8, 8, g => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 8, 8); }), 14, 45, -10, { emissive: '#ffffff', emissiveIntensity: .12 });
          // 붓질처럼 칸칸이 나타나요
          const W = 30, H = 22, order = Array.from({ length: W * H }, (_, i) => (i / W / H) * .72 + K.rnd() * .28), c = document.createElement('canvas'); c.width = 1200; c.height = 853; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const img = K.art('#a18ad8').image; K.sheet(S.scene, 60, 43, map, 14, 45, -9.8, { transparent: true, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .12 });
          K.box(S.scene, 22, 2, 14, '#8a5c34', 64, 24, -12); K.box(S.scene, 3, 24, 3, '#6d4524', 64, 12, -12); ['#a78fdc', '#dd9f2a', '#c23b2e', '#3f7a58'].forEach((q, i) => K.box(S.scene, 3, 2, 3, q, 57 + i * 4.6, 26, -12)); K.sun(S.scene, '#ffe3b4', 2, 90, 110, 80, 130); S.look(-6, 42, 92, -5, 38, -20, 42);
          return { ...S, update(s) { const k = ramp(s, 1.2, 6) * 1.12; g.clearRect(0, 0, 1200, 853); order.forEach((q, i) => { const a = clamp01((k - q) * 9); if (!a) return; const x = i % W, y = Math.floor(i / W); g.globalAlpha = a; g.drawImage(img, x * img.width / W, y * img.height / H, img.width / W, img.height / H, x * 40, y * 853 / H, 40.5, 853 / H + .5); }); g.globalAlpha = 1; map.needsUpdate = true; } };
        } },
      { id: '5-5', seconds: 9, lines: [[.8, 3, '가장 작은 그림은,'], [3.4, 7.8, '어머니와 여동생을 위한\n것이었어요.']], cues: arp(.6, 1.05, [57, 61, 64, 69, 73, 69, 76]).map(c => [c.at, c.play]),
        make(K) {
          const S = K.stage({ bg: '#1a1210', hemi: ['#ffe9cc', '#4a3426', .75] }); for (let i = -6; i <= 6; i++) K.box(S.scene, 11.7, 2, 280, K.pick(['#8f5d36', '#9a663d', '#84542f']), i * 12, -1, 0); const P = new THREE.Group(); S.scene.add(P);
          K.sheet(P, 32, 23, K.art('#9f8ada'), 0, .9, 0).rotation.x = -Math.PI / 2; for (const s of [-1, 1]) { K.box(P, 36, 2, 2, '#b98732', 0, .4, s * 12.4); K.box(P, 2, 2, 23, '#b98732', s * 17, .4, 0); } K.box(P, 34, 1, 24, '#6d4a2c', 0, -.3, 0); const hands = [topHand(K, S.scene, 0, 0, 1), topHand(K, S.scene, 0, 0, -1)];
          const sun = K.sun(S.scene, '#ffdf9e', 2.6, -70, 100, -60, 80); for (const [w, h, x, z] of [[2, 160, 0, 0], [160, 2, 0, 0]]) { const b = K.box(S.scene, w, 1, h, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), x - 42, 60, z - 36); b.receiveShadow = false; } S.look(0, 78, 10, 0, 0, 0, 36);
          return { ...S, update(s) { const k = ramp(s, .8, 3.8), q = ramp(s, 4.6, 6.8); P.position.set(0, mix(22, 1, k), mix(6, -2, k)); hands.forEach((h, i) => { const d = i ? 1 : -1; h.tilt.position.set(d * (18.5 + 9 * q), P.position.y + 1.4 + 5 * Math.sin(q * Math.PI), P.position.z + 9 + 62 * q); }); } };
        } }]
  };
};
