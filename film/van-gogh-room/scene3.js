SCENES[3] = THREE => {
  let page; // 편지 그림은 두 샷이 함께 써요
  const letter = K => {
    if (page) return;
    const rows = Array.from({ length: 13 }, (_, i) => 130 + i * 72);
    page = K.canvas(1600, 1100, (g, w, h) => { g.fillStyle = '#f1e6c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,110,60,${K.rnd() * .06})`; g.fillRect(K.rnd() * w, K.rnd() * h, 30 * K.rnd(), 3); } rows.forEach((y, i) => i !== 6 && K.scribble(g, 150 + (i ? 0 : 60), y, i % 5 === 4 ? 850 : 1230, 38, '#2b2622')); });
  };
  const row = (K, color, seed) => K.canvas(1600, 1100, g => { const q = makeRandom(seed), x0 = 150; g.strokeStyle = color; g.lineWidth = 4.6; g.lineCap = g.lineJoin = 'round'; let x = x0; while (x < 1380) { const len = 40 + q() * 110; g.beginPath(); g.moveTo(x, 562); for (let k = 0; k < len; k += 8) g.lineTo(x + k, 562 + (q() - .5) * (q() < .2 ? 50 : 21)); g.stroke(); x += len + 19; } });
  return {
    title: '편지 속의 다른 색',
    ambience: (a, o) => pad(a, o, [43, 50, 58], .013),
    shots: [
      { id: '3-1', seconds: 6, lines: [[.8, 5.4, '고흐는 동생 테오에게\n이 그림 이야기를 썼어요.']], cues: [[1, (a, o) => hiss(a, o, { len: 1.6, vol: .035, freq: 3200 })], ...arp(.5, 1.05, [55, 62, 67, 70, 74]).map(c => [c.at, c.play])],
        make(K) {
          letter(K); const S = K.stage({ bg: '#07060a', hemi: ['#7f8cc8', '#3a2820', 1.1] });
          K.box(S.scene, 300, 140, 4, K.spreadMat('#4b4a58'), 0, 70, -50); K.box(S.scene, 300, 2, 200, '#4b3324', 0, -1, 40);
          K.box(S.scene, 78, 3, 34, '#8a5a30', 14, 19, 0); for (const x of [-22, 50]) for (const z of [-13, 13]) K.box(S.scene, 3, 18, 3, '#6d4524', x, 9, z);
          K.box(S.scene, 3, 7, 3, '#f6ecd2', 44, 24, -6); K.box(S.scene, 7, 1, 7, '#b98732', 44, 21, -6); const fl = K.glow(S.scene, 13, '#ffc070', 44, 30, -6), cl = K.point(S.scene, '#ff9d4a', 34, 180, 44, 32, -4);
          K.box(S.scene, 11, 2, 8, '#6b3f55', 32, 21.5, 4); K.box(S.scene, 10, 1.6, 7, '#3f6a72', 32, 23.3, 4); const env = K.box(S.scene, 16, .6, 10, '#e8dab4', 10, 20.9, 3); K.box(S.scene, 1.8, .4, 1.8, '#a8372f', 10, 21.4, 3);
          const m = K.mori(S.scene); m.root.position.set(-24, 0, 6); m.root.rotation.y = 1.25; m.armR.rotation.x = -.7;
          // 세 번 접힌 편지
          const G = new THREE.Group(); S.scene.add(G); const W = 27, H = 18.6, dark = row(K, '#2b2622', 9);
          const third = (n, parent, map, z = 0) => { const geo = new THREE.PlaneGeometry(W, H / 3), uv = geo.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, (uv.getY(i) + n) / 3); const q = new THREE.Mesh(geo, K.std('#ffffff', { map, side: THREE.DoubleSide, transparent: !!z })); q.position.z = z; parent.add(q); return q; };
          third(1, G, page); third(1, G, dark, .05); const up = new THREE.Group(), lo = new THREE.Group(); up.position.y = H / 6; lo.position.y = -H / 6; G.add(up, lo); third(2, up, page).position.y = H / 6; third(0, lo, page).position.y = -H / 6;
          const front = K.point(S.scene, '#ffd9a0', 0, 60, 10, 40, 34); S.look(6, 36, 84, 8, 31, 0, 36);
          return { ...S, update(s, t) { const k = ramp(s, .9, 3.6), f = ramp(s, 2.4, 4.4); G.position.set(mix(10, 9, k), mix(20.8, 40, k) + Math.sin(t * 1.6) * .5 * k, mix(3, 6, k)); G.rotation.set(-Math.PI / 2 * (1 - k), -.25 * k, 0); G.scale.setScalar(mix(.55, 1, k)); up.rotation.x = 3 * (1 - f); lo.rotation.x = -2.9 * (1 - f); G.visible = s > .85; front.intensity = 8 + 12 * k; m.head.rotation.x = mix(.38, -.12, k); const fk = 1 + Math.sin(t * 13) * .05 + Math.sin(t * 7.1) * .05; cl.intensity = 34 * fk; fl.scale.setScalar(13 * fk); m.light(t, .8); } };
        } },
      { id: '3-2', seconds: 7, lines: [[.6, 2.9, '그런데 편지 속의 벽은,', true], [3.2, 6.5, '파란색이 아니었어요.', true]], cues: [[2.6, (a, o) => [70, 74, 77, 82].forEach((n, i) => bell(a, o, n, .03, i * .18))]],
        make(K) {
          letter(K); const S = K.stage({ bg: '#07060a', hemi: ['#ffe0b0', '#6b4a30', 1.1] }), lay = (map, z, o) => K.sheet(S.scene, 80, 55, map, 0, 0, z, o); lay(page, 0);
          const dark = lay(row(K, '#2b2622', 9), .05, { transparent: true }), vio = new THREE.Mesh(new THREE.PlaneGeometry(80, 55), new THREE.MeshBasicMaterial({ map: row(K, '#8436f0', 9), transparent: true, toneMapped: false })); vio.position.z = .1; S.scene.add(vio);
          const halo = K.sheet(S.scene, 80, 55, K.canvas(800, 550, g => { g.filter = 'blur(16px)'; g.fillStyle = '#9a55ff'; g.fillRect(70, 262, 625, 36); }), 0, 0, .07, { transparent: true, opacity: 0 }); halo.material.emissive.set('#8a4bff'); halo.material.emissiveIntensity = .6;
          const l = K.point(S.scene, '#ffb870', 26, 90, 26, 18, 26), vl = K.point(S.scene, '#8a4bff', 0, 40, 0, 0, 8);
          return { ...S, update(s, t) { const k = ramp(s, 2.4, 4.6); S.look(0, 0, mix(60, 57, s / 7), 0, 0, 0, 38); vio.material.opacity = k; dark.material.opacity = 1 - k; halo.material.opacity = k * (.55 + Math.sin(t * 2.4) * .08); vl.intensity = 9 * k; l.intensity = mix(26, 13, k); S.amb.intensity = mix(1.1, .75, k); } };
        } },
      { id: '3-3', seconds: 6, note: '편지에 적힌 벽: 옅은 보라색', lines: [[2.6, 5.5, '옅은 보라색이었죠.']], cues: [[2.6, (a, o) => [58, 65, 74].forEach((n, i) => piano(a, o, n, .05, i * .09))]],
        make(K) {
          const S = K.stage({ bg: '#0a0812', hemi: ['#7f74c0', '#1a1020', .45] }); K.box(S.scene, 300, 140, 4, K.spreadMat('#4b4a58'), 0, 60, -50);
          const m = K.mori(S.scene); m.root.position.set(0, 0, 0); m.root.rotation.y = -.2; const l = K.point(S.scene, '#a273ff', 24, 70, 4, 20, 17), w = K.point(S.scene, '#ffc896', 18, 90, -20, 36, 26);
          const face = (w, h, c, x, y, z) => K.box(m.head, w, h, .4, c, x, y, z), brows = [face(2.2, .6, '#b04e22', -2, 5.5, 4.2), face(2.2, .6, '#b04e22', 2, 5.5, 4.2)], o = face(1.7, 1.7, '#5c1f1c', 0, 1.3, 4.05), hide = face(3.2, 1.1, '#f1c29a', 0, 1.5, 3.86), eyes = [-2, 2].map(x => [face(2.1, 2.2, '#ffffff', x, 3.5, 3.95), face(1.1, 1.3, '#2b2118', x, 3.4, 4.05)]);
          const pg = K.box(S.scene, 26, 1, 16, '#c9aef2', 3, 12, 20, { emissive: '#8a4bff', emissiveIntensity: .5 }); S.look(3, 29, 38, 0, 27, 0, 34);
          return { ...S, update(s, t) { const k = ramp(s, 1.2, 2.5), e = ramp(s, 2.2, 2.7); m.head.rotation.x = mix(.55, -.04, k); brows.forEach(b => { b.position.y = 5 + .5 * e; b.visible = e > 0; }); o.visible = hide.visible = e > .3; eyes.flat().forEach(b => b.visible = e > .3); l.intensity = 24 + Math.sin(t * 2.4) * 2; m.light(t, .5); } };
        } }]
  };
};
