SCENES[2] = THREE => ({
  title: '아를의 노란 집',
  ambience: (a, o) => pad(a, o, [45, 52, 57], .012),
  shots: [
    { id: '2-1', seconds: 8, note: '1888년, 프랑스 아를',
      lines: [[.8, 3.9, '1888년, 프랑스 남쪽 도시 아를.', true], [4.3, 7.5, '고흐는 노란 집에 살았어요.', true]],
      cues: [[.6, (a, o) => [2600, 3100, 2800].forEach((f, i) => tone(a, o, f, .012, .12, 'sine', i * .16))], [3.1, (a, o) => [2900, 3300].forEach((f, i) => tone(a, o, f, .012, .12, 'sine', i * .18))], ...arp(1, .9, [57, 64, 69, 73, 69, 64, 76]).map(c => [c.at, c.play])],
      make(K) {
        const S = K.stage({ fog: [260, 620], bg: '#33456e', hemi: ['#8fb0ff', '#3a3440', .75] }), sky = K.sky(S.scene); K.street(S.scene); K.house(S.scene);
        const sun = K.sun(S.scene, '#ffcf7a', 0, -150, 95, 190, 200); sun.target.position.set(0, 40, -40);
        const shade = K.box(S.scene, 900, 400, 2, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, 0, 80); shade.receiveShadow = false;
        const m = K.mori(S.scene); m.root.position.set(66, 0, 30); m.root.rotation.y = Math.PI + .55; m.head.rotation.x = -.35; S.look(0, 34, 168, 0, 48, -40, 42);
        return { ...S, update(s, t) { const k = ramp(s, 1, 6.6); sky('#1c2c5c', '#5d739f', '#5b97d6', '#ffd894', k); shade.position.y = mix(170, -30, k) - 200; sun.intensity = 3.6 * ramp(s, .6, 1.6); S.amb.intensity = mix(.6, 1.25, k); S.scene.fog.color.set('#33456e').lerp(new THREE.Color('#e8c48c'), k); m.light(t, mix(1, .25, k)); } };
      } },
    { id: '2-2', seconds: 6, cues: [[.7, (a, o) => hiss(a, o, { len: 2.4, vol: .05, freq: 2600 })], [4.4, (a, o) => bell(a, o, 81, .035)]],
      make(K) {
        const S = K.stage({ bg: '#07080d', hemi: ['#8c9ccc', '#2a2220', .7] }), wall = K.spreadMat('#6c6a70'); K.box(S.scene, 120, 90, 2, wall, 0, 0, -1);
        K.box(S.scene, 6, 90, 8, '#7c5a38', 27, 0, 2); K.point(S.scene, '#ffcf94', 15, 70, 34, 8, 20);
        const h = K.hand(S.scene); h.tilt.rotation.z = -.55;
        const pw = K.powder(h.g, 150, () => [(K.rnd() - .5) * 5, (K.rnd() - .5) * 8.6 + 1.6, 1.15 + K.rnd() * .2], .34), fall = K.powder(S.scene, 90, () => [(K.rnd() - .5) * 7, 0, 1 + K.rnd()], .22), born = fall.userData.list.map(() => K.rnd());
        const palm = K.point(S.scene, '#ffe2bd', 0, 50, 6, 6, 20); S.look(0, 0, 34, 0, 0, 0, 36);
        return { ...S, update(s) { const k = ramp(s, .6, 3.2), q = ramp(s, 3.4, 4.8); h.tilt.position.set(mix(1, 0, q), mix(mix(7, -4, k), 0, q), mix(1.3, 9, q)); h.g.rotation.y = Math.PI * (1 - q); pw.material.opacity = 1; pw.visible = q > .2; palm.intensity = 16 * q;
          K.move(fall, fall.userData.list, (l, i, o) => { const b = .7 + born[i] * 2.5, a = s - b; o.position.set(l[0] + 1 + Math.sin(a * 3 + i) * .4, mix(7, -4, ramp(b, .6, 3.2)) + 1 - Math.max(0, a) * 4, l[2]); if (a < 0 || a > 1.8) o.scale.setScalar(0); }); } };
      } },
    { id: '2-3', seconds: 7, lines: [[.6, 3, '친구 고갱을 기다리며,'], [3.3, 6.4, '손님방도 준비했죠.']], cues: arp(.6, .85, [54, 61, 66, 69, 66, 73]).map(c => [c.at, c.play]),
      make(K) {
        const S = K.stage({ hemi: ['#8390c0', '#4a362a', .8] }), r = K.room(S.scene, { wall: '#8d8a92', guest: true, pane: '#ffd890', door: true });
        const m = K.mori(S.scene); m.root.position.set(60, 0, 20); m.root.rotation.y = -2.0; K.point(S.scene, '#ffc896', 12, 60, 44, 34, 48); m.lantern.visible = false;
        const l = new THREE.SpotLight('#ffc873', 0, 300, .3, .7, 0); l.position.set(52, 74, -28); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); S.scene.add(l, l.target); K.point(S.scene, '#ffcf8a', 14, 120, 40, 46, -34);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(9, 17, 92, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd68c', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); S.scene.add(beam);
        const dust = K.points(S.scene, 160, () => [-60 + K.rnd() * 110, 10 + K.rnd() * 50, -50 + K.rnd() * 30], '#ffe2a8', .7), a = new THREE.Vector3(41, 52, -52), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); S.look(8, 46, 122, 6, 32, -40, 42);
        return { ...S, update(s, t) { const k = ramp(s, .8, 5.4); l.intensity = 5 * ramp(s, .4, 2); l.target.position.set(mix(6, -40, k), 14, -34); b.copy(l.target.position); const d = a.clone().sub(b); beam.position.copy(a).add(b).multiplyScalar(.5); beam.scale.y = d.length() / 92; beam.quaternion.setFromUnitVectors(up, d.normalize()); beam.material.opacity = .055 * ramp(s, .4, 2); dust.position.y = Math.sin(t * .3) * 2; dust.material.opacity = .6 * k; S.amb.intensity = mix(.75, 1.15, k); m.light(t, 0); } };
      } },
    { id: '2-4', seconds: 7, lines: [[.6, 2.7, '그러다 몸이 아파,'], [3, 6.4, '며칠을 침대에 누워 지냈어요.']], cues: arp(.6, 1.1, [52, 59, 64, 67, 64]).map(c => [c.at, c.play]),
      make(K) {
        const S = K.stage({ hemi: ['#8796c8', '#2a2028', .5] }), r = K.room(S.scene, { wall: '#7f7c8a' });
        r.window.position.set(-6, 52, r.Z + .6); r.g.children.forEach(o => { if (o.position.y > 54 && o.position.y < 63 && o.position.x === -34) o.visible = false; });
        // 등을 돌리고 누운 뒷모습
        K.box(r.bed, 9, 8, 8, '#b5562a', -23, 22.5, 1); K.box(r.bed, 5, 3, 6, '#f1c29a', -17.5, 20, 1); K.box(r.bed, 14, 9, 13, '#c23b2e', -8, 20, 1); K.box(r.bed, 22, 7.5, 12, '#c23b2e', 9, 19, 1); K.box(r.bed, 12, 5.5, 10, '#c23b2e', 25, 18, 1); K.box(r.bed, 5, 6, 9, '#3f6fa8', -15.4, 20, 1);
        const warm = K.sun(S.scene, '#ff9a5c', 0, -40, 90, 60, 120), moon = new THREE.SpotLight('#8fb4ff', 0, 300, .42, .8, 0); warm.castShadow = false; moon.position.set(-4, 86, 34); moon.target.position.set(-30, 14, -34); moon.castShadow = true; S.scene.add(moon, moon.target);
        const disk = K.box(S.scene, 5, 5, .3, new THREE.MeshBasicMaterial({ color: '#fff6d8' }), 0, 0, r.Z + 2.2), a = new THREE.Color('#ff9d5e'), b = new THREE.Color('#1c2f66'); S.look(-14, 40, 52, -20, 28, -42, 42);
        return { ...S, update(s) { const k = ramp(s, 1, 5.6); r.glass.color.copy(a).lerp(b, k); warm.intensity = 1.5 * (1 - k); moon.intensity = 2.6 * k; S.amb.intensity = mix(.65, .4, k); disk.position.set(-13, mix(34, 59, k), r.Z + 2.2); disk.visible = k > .45; } };
      } },
    { id: '2-5', seconds: 8, lines: [[.6, 3, '다시 일어난 고흐는,'], [3.4, 7.4, '자신이 쉬던 그 방을 그렸어요.']], cues: [[1.6, (a, o) => hiss(a, o, { len: 4.4, vol: .018, freq: 3800 })], ...arp(.5, .95, [57, 61, 64, 69, 73, 76, 81]).map(c => [c.at, c.play])],
      make(K) {
        const S = K.stage({ hemi: ['#cfd8ff', '#5a4030', .7] }); K.room(S.scene, { wall: '#8f8a94' }); const cx = 17, cy = 45, w = 46, h = 34, z = 0; K.easel(S.scene, cx, cy, z, w, h);
        const c = document.createElement('canvas'); c.width = 920; c.height = 680; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; K.sheet(S.scene, w, h, map, cx, cy, z, { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .35 });
        const P = [[210, 470], [205, 250], [250, 246], [262, 380], [450, 384], [640, 378], [650, 300], [690, 300], [692, 470]], seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), sum = seg.reduce((x, y) => x + y);
        const v = K.vincent(S.scene, true); v.root.position.set(-15, 0, 26); v.root.rotation.y = Math.PI - .25; K.sit(v, 1, 15); v.armR.visible = false; K.box(S.scene, 14, 13, 13, '#8a5c34', -15, 6.5, 26);
        const arm = K.box(S.scene, 1, 1, 1, '#3f6fa8', 0, 0, 0), fist = K.box(S.scene, 4, 4, 4, '#f1c29a', 0, 0, 0), brush = K.box(S.scene, 1, 1, 1, '#9b6b3a', 0, 0, 0), tip = K.box(S.scene, 1.3, 1.3, 1.6, '#f2bd2e', 0, 0, 0), A = new THREE.Vector3(-9.5, 27, 24), T = new THREE.Vector3(), H = new THREE.Vector3();
        const sun = K.sun(S.scene, '#ffdca6', 2.2, -70, 100, 90, 120); sun.shadow.normalBias = .3; S.look(-24, 54, 76, 7, 40, 0, 38);
        return { ...S, update(s) {
          const k = ramp(s, 1.5, 6.3) * sum; g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 920, 680); g.strokeStyle = '#eab02a'; g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); let left = k, at = P[0];
          for (let i = 0; i < seg.length && left > 0; i++) { const q = Math.min(1, left / seg[i]); at = [mix(P[i][0], P[i + 1][0], q), mix(P[i][1], P[i + 1][1], q)]; g.lineTo(...at); left -= seg[i]; } if (k > 0) g.stroke(); map.needsUpdate = true;
          const off = 2.5 * (1 - ramp(s, .9, 1.5)) + 3 * ramp(s, 6.4, 7.2); T.set(cx + (at[0] / 920 - .5) * w, cy - (at[1] / 680 - .5) * h, z + 1 + off); tip.position.copy(T); H.copy(T).add(new THREE.Vector3(-3.5, -4, 9)); fist.position.copy(H); K.reach(brush, T, H, .8); K.reach(arm, A, H); } };
      } }]
});
