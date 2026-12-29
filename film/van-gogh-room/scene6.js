SCENES[6] = THREE => {
  // 6-2와 6-3이 함께 쓰는 손과 가루
  const palm = (K, bg) => { const S = K.stage({ bg, hemi: ['#b9c6f0', '#2c2430', .75] }), h = K.hand(S.scene); K.box(S.scene, 60, 160, 4, '#1d6a60', 0, -14, -26); for (const x of [-7, 7]) K.box(S.scene, 2.4, 66, 1, '#cfd6d4', x, 26, -23); h.tilt.rotation.z = -.16; h.tilt.position.set(0, -2, 0); K.point(S.scene, '#ffd9ae', 32, 90, 12, 18, 26); return { S, h, pw: K.powder(h.g, 190, () => [(K.rnd() - .5) * 5, (K.rnd() - .5) * 8 + 1.2, 1.2 + K.rnd() * .5], .36) }; };
  const wallLight = r => { r.wall.emissive.set('#ffffff'); r.wall.emissiveIntensity = .2; };
  return {
    title: '하얀 가루의 비밀',
    ambience: (a, o) => pad(a, o, [48, 55], .009),
    shots: [
      { id: '6-1', seconds: 7, note: '암스테르담 · 시카고 · 파리', lines: [[1, 3, '지금 세 그림은'], [3.3, 6.4, '서로 다른 도시에 있어요.']], cues: [[1.2, (a, o) => [64, 67, 71].forEach((n, i) => bell(a, o, n, .035, i * .5))]],
        make(K) {
          const S = K.stage({ bg: '#05060e', hemi: ['#8a9ce0', '#241c28', .6] }), P = K.gallery(S.scene, [{ x: -70, w: 56, h: 40, map: K.art(BLUE) }, { x: 0, w: 56, h: 40, map: K.art('#5c92d6') }, { x: 66, w: 44, h: 32, map: K.art('#6a9bd2') }]);
          const m = K.mori(S.scene); m.root.position.set(0, 0, 6); m.root.rotation.y = Math.PI; m.armL.rotation.x = -.9; m.halo.visible = false; m.lantern.visible = false; const L = P.map(p => K.point(S.scene, '#bcd2ff', 0, 190, p.position.x, 50, -46)), key = K.point(S.scene, '#cfdcff', 0, 260, 0, 58, -48, true); S.look(0, 34, 128, 0, 42, -60, 40);
          return { ...S, update(s, t) { const k = ramp(s, 1, 3.6); m.light(t, 0); P.forEach(p => p.material.emissiveIntensity = mix(.05, .5, k)); L.forEach(l => l.intensity = 13 * k); key.intensity = 30 * k; } };
        } },
      { id: '6-2', seconds: 6, lines: [[.8, 5.3, '그런데 이 하얀 가루는\n뭐였을까요?', true]], cues: [[2.6, (a, o) => bell(a, o, 79, .04)]],
        make(K) { const { S, h, pw } = palm(K, '#07080f'), sp = K.points(h.g, 40, () => [(K.rnd() - .5) * 7, (K.rnd() - .3) * 9, 2 + K.rnd() * 3], '#ffffff', .5); S.look(0, 0, 32, 0, -.5, 0, 38);
          return { ...S, update(s, t) { const k = ramp(s, 1.4, 3.2); h.curl(1 - k); pw.visible = k > .35; sp.material.opacity = k * (.5 + Math.sin(t * 5) * .3); } }; } },
      { id: '6-3', seconds: 7, lines: [[.7, 3.3, '고흐는 노란 집 안쪽이', true], [3.5, 6.5, '하얗다고 편지에 적었어요.', true]], cues: [[.8, (a, o) => hiss(a, o, { len: 5, vol: .04, freq: 1400, fade: 1.6 })], [4.6, (a, o) => bell(a, o, 84, .05)]],
        make(K) {
          const { S, h, pw } = palm(K, '#07080f'), D = pw.userData.list.map(() => [K.rnd(), K.rnd() * 6.28, K.rnd()]), F = Array.from({ length: 900 }, () => { const z = K.rnd() * 14, q = .3 + K.rnd() * .7; return [(K.rnd() - .5) * 34, (K.rnd() - .5) * 20, z, q, q, q, '#ffffff', K.rnd()]; }), f = K.blocks(S.scene, F, { emissive: '#ffffff', emissiveIntensity: .7 }); f.castShadow = f.receiveShadow = false;
          const veil = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, toneMapped: false })); veil.position.z = 15.5; S.scene.add(veil);
          return { ...S, update(s, t) { S.look(0, mix(0, 1, s / 7), mix(26, 23, s / 7), 0, .6, 0, 38); pw.visible = true; K.move(pw, pw.userData.list, (l, i, q) => { const [a, b, c] = D[i], k = ramp(s, .8 + a * 2, 3 + a * 2.4); q.position.set(l[0] + Math.cos(b + k * 4) * k * 9, l[1] + k * (7 + c * 9), l[2] + k * 8 * c); q.rotation.set(k * 5 + b, k * 4, 0); }); K.move(f, F, (l, i, q) => { const k = ramp(s, 1.8 + l[7] * 3, 3.2 + l[7] * 3); q.position.x += Math.sin(t * .8 + i) * .8; q.position.y += Math.cos(t * .6 + i) * .8; q.rotation.set(i + t * .4, i, 0); q.scale.multiplyScalar(k * 2.2); }); veil.material.opacity = ramp(s, 4, 6.5); } };
        } },
      { id: '6-4', seconds: 9, note: '고흐의 편지를 바탕으로 한 추정', lines: [[.7, 4.4, '진짜 방의 벽은\n파란색도 보라색도 아닌,', true], [4.8, 8.4, '하얀색이었던 듯해요.', true]], cues: [[.6, (a, o) => piano(a, o, 72, .05)], [2.4, (a, o) => piano(a, o, 76, .05)], [4.8, (a, o) => [60, 67, 76, 79].forEach((n, i) => piano(a, o, n, .05, i * .07))]],
        make(K) {
          const S = K.stage({ bg: '#e9e6df', hemi: ['#ffffff', '#cbb9a6', 1.7] }), r = K.room(S.scene, { wall: WHITE, door: true, pane: '#fff3cf' }); wallLight(r); K.sun(S.scene, '#fff1d6', 1.4, 60, 120, 100, 130); const m = K.mori(S.scene); m.root.position.set(61, 0, 20); m.root.rotation.y = -2; m.lantern.visible = false; m.head.rotation.x = -.1;
          return { ...S, update(s, t) { const k = ramp(s, .5, 7.8); S.look(mix(4, 8, k), mix(58, 46, k), mix(-42, 122, k), mix(4, 6, k), mix(58, 32, k), -55, 42); r.wall.emissiveIntensity = mix(.5, .2, k); m.light(t, 0); } };
        } },
      { id: '6-5', seconds: 10, note: '화가의 선택으로 보는 풀이예요', lines: [[.6, 3.8, '보라색은 눈에 보인 색이 아니라,', true], [4.1, 9.2, '고흐가 고른 쉼의 색이었을지도 몰라요.', true]], cues: [[1.4, (a, o) => hiss(a, o, { len: 1.4, vol: .025, freq: 3600 })], ...arp(1.6, .8, [53, 60, 65, 69, 72, 76, 77, 81, 84]).map(c => [c.at, c.play])],
        make(K) {
          const S = K.stage({ bg: '#e9e6df', hemi: ['#ffffff', '#b9a6a0', 1.45] }), r = K.room(S.scene, { wall: WHITE, pane: '#fff3cf' }); wallLight(r); K.sun(S.scene, '#fff1d6', 1.4, 60, 120, 100, 130); const v = K.vincent(S.scene, true); v.root.position.set(16, 0, -40.5); v.root.rotation.y = Math.PI; v.armR.rotation.x = -1.95; v.armR.rotation.z = -.1;
          const T = new THREE.Vector3(22, 28.5, -55), H = new THREE.Vector3(21.5, 26, -51), br = K.box(S.scene, 1, 1, 1, '#9b6b3a', 0, 0, 0); K.reach(br, H, T, .9); K.box(S.scene, 1.6, 1.6, 1.6, VIOLET, 22, 28.4, -54.3); r.spread.uC.value.copy(T); const g = K.point(S.scene, '#b08cff', 0, 160, 22, 34, -30), a = new THREE.Color('#ffffff'), b = new THREE.Color('#cdbcff'); S.look(6, 44, 104, 4, 33, -50, 42);
          return { ...S, update(s) { const k = clamp01((s - 1.5) / 6.4); r.spread.uR.value = mix(-14, 185, k * k * (2 - k)); g.intensity = 12 * k; S.amb.color.copy(a).lerp(b, k * .7); r.wall.emissive.copy(S.amb.color); r.wall.emissiveIntensity = mix(.2, .08, k); } };
        } }]
  };
};
