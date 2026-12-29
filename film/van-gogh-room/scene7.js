SCENES[7] = THREE => {
  const dawn = (K, house) => { const S = K.stage({ bg: '#2a3866', fog: [240, 700], hemi: ['#8198dc', '#2a2838', .8] }); K.sky(S.scene)('#0a1233', '#40507f'); K.street(S.scene); const st = K.stars(S.scene); const m = K.mori(S.scene); return { S, m, st, h: house && K.house(S.scene) }; };
  const kneel = (m, k) => { m.hips.position.y = -9.5 * k; m.legR.rotation.x = m.legL.rotation.x = 1.45 * k; m.armR.rotation.x = mix(-.32, -1.15, k); m.armL.rotation.x = -.35 * k; m.head.rotation.x = .28 * k; };
  const spot = m => { m.root.position.set(-13, 0, -5); m.root.rotation.y = Math.PI / 2; };
  const ghostRoom = (K, S) => { const r = K.room(S.scene, { wall: VIOLET, pane: '#fff0c4', tall: false }); r.g.position.set(0, 1.2, 8); r.g.traverse(o => { o.castShadow = false; }); r.mats.forEach(q => { q.transparent = true; q.depthWrite = false; if (q.emissive) { q.emissive.set('#8a5cf0'); q.emissiveIntensity = .3; } }); return r; };
  return {
    title: '남아 있는 방',
    ambience: (a, o) => pad(a, o, [45, 52, 57, 61], .012),
    shots: [
      { id: '7-1', seconds: 8, note: '1944년 폭격으로 부서진 뒤 철거', lines: [[1, 3.2, '노란 집은 이제'], [3.4, 6.6, '남아 있지 않아요.']], cues: [[0, (a, o) => hiss(a, o, { len: 8, vol: .03, freq: 420, fade: 2 })], [2, (a, o) => [88, 84, 81, 79, 76, 72, 69].forEach((n, i) => bell(a, o, n, .022, i * .5))]],
        make(K) {
          const { S, m, h, st } = dawn(K, true), D = [h.list, h.glassList].map(L => L.map(l => [1.3 + (1 - l[1] / 115) * 2.6 + K.rnd() * 1, K.rnd() * 6.28, K.rnd()])); m.root.position.set(-66, 0, 32); m.root.rotation.y = Math.PI - .6; m.head.rotation.x = -.3; h.body.material.emissive.set('#ffae3a'); const g = K.point(S.scene, '#ffc45e', 0, 200, 0, 60, -6); S.look(0, 34, 168, 0, 48, -40, 42);
          const fly = (mesh, L, d, s) => K.move(mesh, L, (l, i, q) => { const [a, b, c] = d[i], k = clamp01((s - a) / 2.5), e = k * k; q.position.x += Math.cos(b + k * 3) * e * (18 + c * 26); q.position.y += e * (40 + c * 70); q.position.z += Math.sin(b + k * 3) * e * 24; q.rotation.set(k * 4 * c, k * 5, 0); q.scale.multiplyScalar(Math.max(0, 1 - k) * mix(1, .45, ramp(k, 0, .3))); });
          return { ...S, update(s, t) { fly(h.body, h.list, D[0], s); fly(h.panes, h.glassList, D[1], s); const k = ramp(s, .8, 3); h.body.material.emissiveIntensity = .28 * k; g.intensity = 26 * k * (1 - ramp(s, 4, 6.6)); st.material.opacity = mix(.35, 1, ramp(s, 4, 7)); m.light(t, 1); } };
        } },
      { id: '7-2', seconds: 7, lines: [[1, 3.2, '하지만 쉬고 싶던'], [3.4, 6.5, '한 사람의 마음은']], cues: [[.8, (a, o) => piano(a, o, 57)], [2.4, (a, o) => piano(a, o, 64)], [4, (a, o) => { piano(a, o, 69); tone(a, o, 240, .06, .1, 'triangle'); }], [5.4, (a, o) => piano(a, o, 73)]],
        make(K) { const { S, m } = dawn(K); spot(m); K.point(S.scene, '#9fb2ff', 16, 120, 20, 40, 50); S.look(8, 13, 58, -3, 16, 0, 40);
          return { ...S, update(s, t) { kneel(m, ramp(s, 1, 4.2)); m.light(t, 1.1); } }; } },
      { id: '7-3', seconds: 10, lines: [[4.4, 8.6, '그 방에 아직 남아 있어요.']], cues: [[1.2, (a, o) => [57, 61, 64, 69, 73, 76, 81, 85, 88].forEach((n, i) => bell(a, o, n, .028, i * .38))], [4.8, (a, o) => [45, 57, 64, 73].forEach((n, i) => piano(a, o, n, .06, i * .08))]],
        make(K) {
          const { S, m } = dawn(K); spot(m); kneel(m, 1); const r = ghostRoom(K, S), base = r.mats.map(q => q === r.wall ? .62 : .82), v = K.point(S.scene, '#a77dff', 0, 260, 0, 46, 10), sp = K.points(S.scene, 260, () => [(K.rnd() - .5) * 150, K.rnd() * 90, -48 + K.rnd() * 90], '#d9c4ff', 1.1); S.look(0, 46, 236, 0, 56, -20, 44);
          return { ...S, update(s, t) { const k = ramp(s, 1.2, 5.6); r.g.scale.set(mix(.12, 1, k), Math.max(.01, k), mix(.12, 1, k)); r.mats.forEach((q, i) => q.opacity = base[i] * ramp(s, 1.2, 4.6)); r.g.visible = s > 1.2; v.intensity = 34 * k; sp.material.opacity = .8 * k; sp.position.y = Math.sin(t * .4) * 3; m.head.rotation.x = mix(.28, -.12, ramp(s, 1.6, 3)); m.light(t, 1.1); } };
        } },
      { id: '7-4', seconds: 6, cues: [[.6, (a, o) => piano(a, o, 69, .05)], [2, (a, o) => piano(a, o, 64, .045)], [3.6, (a, o) => piano(a, o, 57, .045)]],
        make(K) {
          const { S, m } = dawn(K); spot(m); kneel(m, 1); m.head.rotation.x = -.12; const r = ghostRoom(K, S); r.mats.forEach(q => q.opacity = q === r.wall ? .62 : .82); K.point(S.scene, '#a77dff', 34, 260, 0, 46, 10); S.look(0, 76, 330, 0, 88, -20, 42); S.scene.add(S.camera);
          const veil = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, depthTest: false, fog: false })); veil.position.z = -5; veil.renderOrder = 90; S.camera.add(veil); const g = K.glow(S.scene, 26, '#ffd084'); g.renderOrder = 91; g.material.depthTest = false;
          return { ...S, update(s, t) { m.light(t, 1.1); g.position.copy(m.lamp.position); g.scale.setScalar(26 * (1 + Math.sin(t * 3) * .05)); veil.material.opacity = ramp(s, 1, 4.6); } };
        } }]
  };
};
