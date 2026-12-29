SCENES[4] = THREE => {
  const cone = new THREE.ConeGeometry(1, 4, 5).translate(0, 2, 0), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), o = new THREE.Object3D(), c = new THREE.Color();
  // 수정 무리: [자리, 자라는 방향, 크기, 색]
  const crystals = (K, p, list, glow = 0, tint = '#8a5cf0') => {
    const m = new THREE.InstancedMesh(cone, K.std('#ffffff', { roughness: .22, metalness: .05, flatShading: true, emissive: tint, emissiveIntensity: glow }), list.length);
    list.forEach(([x, y, z, dx, dy, dz, s, col], i) => { o.position.set(x, y, z); o.quaternion.setFromUnitVectors(up, v.set(dx, dy, dz).normalize()); o.scale.set(s, s * (1 + K.rnd() * .9), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(col)); });
    m.frustumCulled = false; m.receiveShadow = true; p.add(m); return m;
  };
  const drip = (a, o) => { tone(a, o, 1500, .03, .09); tone(a, o, 900, .025, .3, 'sine', .07); tone(a, o, 900, .01, .4, 'sine', .42); };
  return {
    title: '물감 속 동굴',
    ambience: (a, o) => pad(a, o, [41, 48, 55], .014),
    shots: [
      { id: '4-1', seconds: 7, lines: [[.5, 2, '정말일까요?', true], [2.4, 6.3, '물감 조각 속으로\n들어가 볼게요.', true]], cues: [[.4, (a, o) => bell(a, o, 77)], [1.4, (a, o) => bell(a, o, 81)], [4.6, drip]],
        make(K) {
          const S = K.stage({ bg: '#0a1530', fog: [200, 520], hemi: ['#a9c8ff', '#1c2a58', .75] }), L = [], blue = ['#3f7fd6', '#4a8be0', '#3672c8', '#5a99e8', '#2f66b8', '#6aa6ec'];
          const gap = y => 9 + Math.sin(y * .09) * 4 + (y > 95 ? (y - 95) * -.4 : 0), mid = y => Math.sin(y * .05) * 9;
          for (let y = 4; y < 210; y += 9) for (let x = -230; x <= 230; x += 15) { const g = gap(y), d = 14 + Math.sin(x * .05 + y * .06) * 9 + K.rnd() * 7, q = x + (y / 9 % 2 ? 7 : 0); if (Math.abs(q - mid(y)) > Math.max(g, 0) + 6) L.push([q, y, -40, 15.6, 9.4, d * 2, K.pick(blue)]); }
          K.blocks(S.scene, L, { roughness: .38 }); K.box(S.scene, 600, 260, 2, '#050914', 0, 120, -130); K.box(S.scene, 700, 4, 400, '#2c5aa6', 0, -2, 60, { roughness: .4 });
          const sun = K.sun(S.scene, '#e6efff', 2.1, -120, 190, 130, 240), inner = K.point(S.scene, '#ffb84a', 0, 120, 2, 22, -62), g = K.glow(S.scene, 1, '#ffb040', 0, 20, -46);
          const m = K.mori(S.scene); m.root.scale.setScalar(.62); m.goggles.position.y = -2.6; m.root.rotation.y = Math.PI; S.look(0, 40, 196, 0, 47, -40, 44);
          return { ...S, update(s, t) { const k = clamp01((s - .8) / 4.2), z = mix(48, -84, k), a = k > 0 && k < 1 ? 1 : 0; m.walk(s * 8, .6 * a); m.root.position.x = 1; m.root.position.z = z; m.root.visible = z > -82; m.light(t, .8); const q = ramp(s, 3.4, 5.4); inner.intensity = 55 * q; g.scale.setScalar(1 + 62 * q); g.material.opacity = .75 * q; m.halo.visible = z > -40; sun.intensity = 2.1; } };
        } },
      { id: '4-2', seconds: 9, lines: [[.5, 4, '빛을 받은 겉은\n우리가 아는 파란색이에요.'], [4.6, 8.5, '하지만 빛이 닿지 않은\n안쪽은요?']], cues: [[1, drip], [3.7, drip], [6.4, drip], ...[[.6, 72], [2, 76], [3.4, 79], [5, 75], [6.6, 72]].map(([t, n]) => [t, (a, o) => bell(a, o, n, .025)])],
        make(K) {
          const S = K.stage({ bg: '#03040a', hemi: ['#7fa8ff', '#0a0c1a', .16] }), L = [], col = x => K.pick(x < 30 ? ['#7fc4ff', '#5fa8f5', '#9ad4ff', '#4a90e4'] : ['#6a62b8', '#5a58a8']);
          for (let i = 0; i < 900; i++) { const x = -150 + K.rnd() * 300, w = K.rnd(); if (w < .5) L.push([x, 4 + K.rnd() * 82, -44, (K.rnd() - .5) * 1.4, (K.rnd() - .5) * 1.4, 1, 2 + K.rnd() * 3, col(x)]); else if (w < .75) L.push([x, 88, -44 + K.rnd() * 60, (K.rnd() - .5) * .6, -1, (K.rnd() - .5) * .6, 2.5 + K.rnd() * 3.4, col(x)]); else L.push([x, 0, -44 + K.rnd() * 26, (K.rnd() - .5) * .8, 1, .2, 1.6 + K.rnd() * 2.6, col(x)]); }
          crystals(K, S.scene, L); K.box(S.scene, 400, 120, 4, '#24406e', 0, 45, -47); K.box(S.scene, 400, 4, 140, '#27426c', 0, -2, 10); K.box(S.scene, 400, 4, 140, '#1c3358', 0, 92, 10); K.box(S.scene, 8, 100, 110, '#0b0c16', 104, 45, -10);
          const day = K.point(S.scene, '#dcecff', 150, 170, -112, 62, 26), fill = K.point(S.scene, '#a6d0ff', 62, 125, -66, 40, 34); K.glow(S.scene, 150, '#7ab4ff', -130, 60, -20).material.opacity = .5;
          const m = K.mori(S.scene); m.goggles.position.y = -2.6; m.root.rotation.y = Math.PI / 2; m.lamp.distance = 60; const near = K.point(S.scene, '#ffd2a0', 13, 44, 0, 34, 34), dust = K.points(S.scene, 220, () => [-140 + K.rnd() * 170, K.rnd() * 86, -36 + K.rnd() * 60], '#cfe8ff', .7); S.look(0, 38, 116, 0, 40, -20, 44);
          return { ...S, update(s, t) { const k = clamp01((s - .5) / 6.9), a = k > 0 && k < 1 ? 1 : 0; m.walk(s * 7.2, .55 * a); m.root.position.x = mix(-60, 60, k); m.root.position.z = 6; near.position.x = m.root.position.x + 10; m.light(t, .7); dust.position.y = Math.sin(t * .4) * 2; } };
        } },
      { id: '4-3', seconds: 10, lines: [[5.6, 9.2, '보라색이었어요.']], cues: [[2, (a, o) => hiss(a, o, { len: 3, vol: .02, freq: 900 })], [3.4, (a, o) => [60, 67, 72, 76, 79, 84, 88, 91].forEach((n, i) => bell(a, o, n, .032, i * .24))], [5.6, (a, o) => [48, 55, 64, 71].forEach((n, i) => piano(a, o, n, .055, i * .05))]],
        make(K) {
          const S = K.stage({ bg: '#020206', hemi: ['#9a86ff', '#120a20', .1] }), rings = Array.from({ length: 7 }, () => []), vio = ['#9a6cf0', '#b48cff', '#8450e0', '#c7a4ff', '#7a48d2', '#a97df5'];
          for (let i = 0; i < 1700; i++) { const a = -.12 + K.rnd() * 3.38, z = 34 - K.rnd() * 190, r = (76 + K.rnd() * 14) * (z < -110 ? 1 - (-110 - z) / 90 : 1), x = Math.cos(a) * r * 1.25, y = Math.sin(a) * r; rings[Math.min(6, Math.floor(Math.hypot(x, y - 30, z) / 26))].push([x, y, z, -x + (K.rnd() - .5) * 60, 34 - y + (K.rnd() - .5) * 60, (K.rnd() - .4) * 60, 2.4 + K.rnd() * (z > -20 ? 2 : 3.6), K.pick(vio)]); }
          for (let i = 0; i < 260; i++) { const x = (K.rnd() - .5) * 180, z = 30 - K.rnd() * 160; if (Math.hypot(x, z) < 26 || (z > 0 && Math.abs(x) < 60)) continue; rings[Math.min(6, Math.floor(Math.hypot(x, 30, z) / 26))].push([x, 0, z, (K.rnd() - .5), 1.4, (K.rnd() - .5), 1.4 + K.rnd() * 3.4, K.pick(vio)]); }
          const M = rings.map(r => crystals(K, S.scene, r)); K.box(S.scene, 420, 4, 320, '#3b2a66', 0, -2, -40, { roughness: .35 }); const back = K.box(S.scene, 300, 160, 4, '#4b3488', 0, 60, -160);
          const m = K.mori(S.scene); m.goggles.position.y = -2.6; m.root.rotation.y = Math.PI; m.lamp.distance = 0; const pts = [[-60, 66, -30], [60, 66, -30], [0, 72, -100]].map(q => K.point(S.scene, '#a47cff', 0, 170, ...q)), big = K.glow(S.scene, 70, '#ffd9ff'), sp = K.points(S.scene, 420, () => [(K.rnd() - .5) * 180, K.rnd() * 90, 30 - K.rnd() * 160], '#e6d4ff', .9);
          S.look(0, 30, 96, 0, 43, -30, 50);
          return { ...S, update(s, t) { const k = ramp(s, 1.6, 4.6); m.armR.rotation.x = mix(-.32, -3.02, k); m.head.rotation.x = -.3 * k; m.light(t, 1); m.lamp.intensity = mix(5, 70, ramp(s, 2.4, 5)); m.lamp.distance = mix(40, 260, k); big.position.copy(m.lamp.position); big.material.opacity = .6 * ramp(s, 3, 5); M.forEach((q, i) => q.material.emissiveIntensity = (.13 + Math.sin(t * 1.8 + i) * .03) * ramp(s, 2.6 + i * .32, 4 + i * .32)); pts.forEach((p, i) => p.intensity = 48 * ramp(s, 3 + i * .4, 5.2 + i * .4)); sp.material.opacity = .8 * ramp(s, 3.5, 6); sp.position.y = Math.sin(t * .35) * 2; S.amb.intensity = mix(.06, .5, k); } };
        } },
      { id: '4-4', seconds: 8, note: '알갱이는 이해를 돕는 그림이에요', lines: [[.5, 3.8, '붉은 물감이\n오랜 빛에 바래고,', true], [4.3, 7.6, '파란 기운만\n남은 거예요.', true]], cues: [1.4, 2.4, 3.4, 4.4, 5.4].map((t, i) => [t, (a, o) => bell(a, o, 84 - i * 3, .025)]),
        make(K) {
          const S = K.stage({ bg: '#8d78c8', hemi: ['#ffffff', '#8c86b0', 1.3] }), R = [], B = [], bg = K.box(S.scene, 220, 130, 2, '#9a80d4', 0, 0, -10);
          for (let y = -34; y <= 34; y += 4.4) for (let x = -58; x <= 58; x += 4.4) { const z = 2.2 + K.rnd() * 2.6; (K.rnd() < .45 ? R : B).push([x + (K.rnd() - .5) * 1.6, y + (K.rnd() - .5) * 1.6, K.rnd() * 5 - 3, z, z, z, '#ffffff']); }
          const red = K.blocks(S.scene, R, { color: '#e0486e', transparent: true, roughness: .4 }), blue = K.blocks(S.scene, B, { color: '#4f9be8', roughness: .4 }), seed = R.map(() => K.rnd()), spin = B.map(() => K.rnd() * 6);
          K.sun(S.scene, '#fff3d8', 1.7, 40, 60, 90, 80); const ray = K.point(S.scene, '#fff0c0', 0, 120, 30, 26, 40), a = new THREE.Color('#9a80d4'), b = new THREE.Color('#8cc4f4'); S.look(0, 0, 74, 0, 0, 0, 40);
          return { ...S, update(s, t) { ray.intensity = 34 * ramp(s, .5, 2) * (1 - .5 * ramp(s, 5, 7)); K.move(red, R, (l, i, q) => { const k = ramp(s, 1.2 + seed[i] * 3.2, 2.6 + seed[i] * 3.2); q.rotation.set(t * .2 + i, i, 0); q.position.z += k * 4; q.scale.multiplyScalar(1 - k * .98); }); red.material.opacity = 1 - .75 * ramp(s, 1.4, 5.6); K.move(blue, B, (l, i, q) => { q.rotation.set(t * .12 + spin[i], spin[i] * 2, 0); }); const k = ramp(s, 1.5, 6); bg.material.color.copy(a).lerp(b, k); S.scene.background.copy(bg.material.color); } };
        } },
      { id: '4-5', seconds: 8, note: '색의 진하기는 추정이에요', lines: [[1.6, 4.2, '처음 이 방은'], [4.4, 7.5, '이런 빛깔에\n가까웠을 거예요.', true]], cues: arp(.6, .85, [53, 60, 65, 69, 72, 77, 81]).map(q => [q.at, q.play]),
        make(K) {
          const S = K.stage({ bg: '#05060e', hemi: ['#8a9ce0', '#141018', .4] }), [a] = K.gallery(S.scene, [{ x: 0, w: 76, h: 54, map: K.art(BLUE) }]), b = K.sheet(S.scene, 76, 54, K.art(VIOLET), 0, 50, -58.7, { transparent: true, emissive: '#ffffff', emissiveMap: K.art(VIOLET), emissiveIntensity: .3 }); a.material.emissiveIntensity = .3;
          const m = K.mori(S.scene); m.root.position.set(0, 0, -8); m.root.rotation.y = Math.PI; m.head.rotation.x = -.14; const l = new THREE.SpotLight('#f3f0ff', 1.5, 260, .55, .8, 0); l.position.set(0, 78, 30); l.target = a; S.scene.add(l); const back = K.point(S.scene, '#9fb0ff', 14, 110, -40, 62, 40), v = K.point(S.scene, '#a57cff', 0, 110, 0, 50, -40); S.look(0, 26, 88, 0, 41, -60, 38);
          return { ...S, update(s, t) { const k = ramp(s, 1.2, 5.6); b.material.opacity = k; v.intensity = 14 * k; m.light(t, 1); } };
        } }]
  };
};
