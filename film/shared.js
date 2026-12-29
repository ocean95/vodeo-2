// 모든 장면이 함께 쓰는 도구: 모리, 그림 속 방, 재생기
// (모듈이 아닌 일반 스크립트라서 파일을 더블클릭해도 열려요)
const clamp01 = v => Math.min(1, Math.max(0, v));
const ramp = (t, a, b) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
function makeRandom(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

/* ---------- 모리 ---------- */
// look: {colors, plain, hat} 을 주면 같은 몸으로 다른 사람(뒷모습의 고흐)을 만들어요
function createMori(THREE, look = {}) {
  const C = { skin:'#f1c29a', hair:'#d9622b', top:'#2f9e8f', topd:'#227468', pants:'#3d4766', boot:'#5a3b28',
    gog:'#4a4a52', lens:'#8fd8f5', bag:'#b9813f', bagd:'#8a5c2a', eye:'#2b2118', white:'#ffffff', mouth:'#a84b3c', ...look.colors };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const box = (p, w, h, d, color, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), color.isMaterial ? color : new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
  };
  const painted = (p, w, h, d, paint, x, y, z) => {
    const mats = [['right',d,h],['left',d,h],['top',w,d],['bottom',w,d],['front',w,h],['back',w,h]].map(([f, fw, fh]) => {
      const c = document.createElement('canvas'); c.width = fw * 2; c.height = fh * 2;
      const g = c.getContext('2d');
      for (let i = 0; i < fw * 2; i++) for (let j = 0; j < fh * 2; j++) {
        g.fillStyle = paint(f, (i + .5) / 2, (j + .5) / 2, fw, fh); g.fillRect(i, j, 1, 1);
        const n = ((Math.floor(i / 2) * 7 + Math.floor(j / 2) * 13) % 5) - 2;
        g.fillStyle = n > 0 ? `rgba(255,255,255,${n * .018})` : `rgba(0,0,0,${-n * .018})`; g.fillRect(i, j, 1, 1);
      }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
      return new THREE.MeshLambertMaterial({ map: t });
    });
    return box(p, w, h, d, mats[0], x, y, z).material = mats, p.children[p.children.length - 1];
  };
  const headPaint = (f, u, v, w) => {
    if (f === 'top') return C.hair;
    if (f === 'back') return (v < 7 || (u > 2 && u < 6)) ? C.hair : C.skin;
    if (f === 'left' || f === 'right') {
      const d = f === 'right' ? u : w - u;
      if (v < 2 || (d > 4 && v < 5) || (d > 6 && v < 7)) return C.hair;
      return (d > 3.5 && d < 5 && v > 4 && v < 6) ? '#d9ae8b' : C.skin;
    }
    if (f === 'bottom') return C.skin;
    const x = Math.floor(u);
    if (v < 2 || (x === 0 && v < 5) || (x === 7 && v < 4) || (v < 3 && (x === 1 || x === 2))) return C.hair;
    const eye = (u >= 1 && u < 3) || (u >= 5 && u < 7), pupil = (u >= 2 && u < 3) || (u >= 5 && u < 6);
    if (v >= 4 && v < 5 && eye) return pupil ? C.eye : C.white;
    if (v >= 6 && v < 7 && u >= 2.5 && u < 5.5) return C.mouth;
    return C.skin;
  };
  const bodyPaint = (f, u, v) => {
    if (v > 11 && f !== 'top') return C.boot;
    if (f === 'front') {
      if (v < 1 && u > 2 && u < 6) return C.skin;
      if (v < 2 && u > 1 && u < 7) return C.topd;
      if (v > 2 && v < 5 && ((u > 2 && u < 3) || (u > 5 && u < 6))) return C.white;
      if (v > 7 && v < 10 && u > 1 && u < 7) return C.topd;
    }
    return C.top;
  };
  const armPaint = (f, u, v) => f === 'bottom' ? C.skin : f === 'top' ? C.top : v > 9 ? C.skin : v > 8 ? C.topd : C.top;
  const legPaint = (f, u, v) => (f === 'bottom' || (v > 9 && f !== 'top')) ? C.boot : C.pants;

  const root = new THREE.Group(), hips = group(root);
  painted(hips, 8, 12, 4, bodyPaint, 0, 18, 0);
  if (!look.plain) {
  box(hips, 7, 9, 2.8, C.bag, 0, 18.5, -3.4); box(hips, 7.4, 3.3, 3.2, C.bagd, 0, 21.7, -3.6);
  box(hips, 1.6, 2, .4, '#f2cf4a', 0, 20, -5.4); box(hips, 5, 3, .6, C.bagd, 0, 16.3, -5.1);
  }
  const head = group(hips, 0, 24, 0);
  painted(head, 8, 8, 8, headPaint, 0, 4, 0);
  box(head, 8.8, 1.6, 8.8, C.hair, 0, 7.8, 0); box(head, 8.8, 4, .6, C.hair, 0, 5, -4.3); box(head, 4, .8, 3, C.hair, -1, 9, 1.5);

  // 고글: goggles.position.y 가 0이면 이마, -2.6이면 눈
  const goggles = group(head);
  const lens = new THREE.MeshLambertMaterial({ color: C.lens, emissive: '#ffffff', emissiveIntensity: 0 });
  box(goggles, 9.2, 1, .5, C.gog, 0, 6.1, 4.25);
  for (const x of [-4.55, 4.55]) box(goggles, .4, 1, 9, C.gog, x, 6.1, 0);
  for (const x of [-2, 2]) { box(goggles, 2.8, 2.2, .9, C.gog, x, 6.1, 4.55); box(goggles, 1.8, 1.2, .3, lens, x, 6.1, 5.15); }

  const limb = (px, py, cx, cy, paint) => { const g = group(hips, px, py, 0); painted(g, 4, 12, 4, paint, cx - px, cy - py, 0); return g; };
  const armR = limb(-5, 22, -6, 18, armPaint), armL = limb(5, 22, 6, 18, armPaint);
  const legR = limb(-2, 12, -2, 6, legPaint), legL = limb(2, 12, 2, 6, legPaint);

  // 랜턴: 오른손에 매달려 있어요
  const lantern = group(armR, -1, -10, 0), metal = '#4a4a52';
  const glass = new THREE.MeshLambertMaterial({ color: '#6b5a2c', emissive: '#ffb52e', emissiveIntensity: 0 });
  // 랜턴 뚜껑이 빛을 막아 모리가 까맣게 보이지 않도록 그림자를 꺼요
  for (const m of [box(lantern, .6, 3, .6, metal, 0, -1, 0), box(lantern, 4, 1, 4, metal, 0, -3, 0)]) m.castShadow = false;
  const pane = box(lantern, 3.2, 4, 3.2, glass, 0, -5.5, 0); pane.castShadow = false;
  const base = box(lantern, 4, 1, 4, metal, 0, -8, 0); base.castShadow = false;
  if (look.plain) goggles.visible = lantern.visible = false;
  if (look.hat) { box(head, 14, .9, 14, '#dcb54e', 0, 8.4, 0); box(head, 8.6, 3.2, 8.6, '#d0a640', 0, 10.2, 0); box(head, 8.8, 1, 8.8, '#6d4a2c', 0, 9.2, 0); }
  return { root, hips, head, goggles, lens, armR, armL, legR, legL, lantern, glass };
}

/* ---------- 그림 속 방: 새로 디자인한 방을 짧은 붓질로 칠해요 ---------- */
function paintRoom(wall = '#4a86d8', width = 2432) {
  const W = 760, H = 540, rnd = makeRandom(11);
  const a = document.createElement('canvas'); a.width = W; a.height = H;
  const g = a.getContext('2d', { willReadFrequently: true });
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  R(wall, 0, 0, W, H);
  P('#a8623f', [0, 390], [W, 372], [W, H], [0, H]);                                   // 바닥
  for (let i = 0; i < 9; i++) P('#8f4f33', [i * 95, 388], [i * 95 + 6, 388], [i * 130 - 130, H], [i * 130 - 142, H]);
  R('#e9dcc0', 0, 376, W, 12);
  // 침대 (왼쪽, 옆모습)
  R('#c98a1e', 30, 215, 26, 225); R('#c98a1e', 322, 300, 22, 140); R('#e3a92e', 56, 235, 14, 130);
  R('#e3a92e', 40, 372, 296, 34); R('#f3ead2', 58, 318, 268, 58); R('#c23b2e', 142, 306, 186, 72);
  R('#fbf6e6', 62, 292, 78, 38); R('#e2705c', 142, 306, 186, 12);
  // 아치 창 (오른쪽)
  g.fillStyle = '#6d4a2c'; g.beginPath(); g.arc(585, 150, 72, Math.PI, 0); g.rect(513, 150, 144, 130); g.fill();
  g.fillStyle = '#f6dc84'; g.beginPath(); g.arc(585, 152, 58, Math.PI, 0); g.rect(527, 152, 116, 114); g.fill();
  P('#8fb05a', [527, 266], [527, 226], [575, 210], [643, 232], [643, 266]);
  R('#6d4a2c', 581, 92, 8, 176); R('#6d4a2c', 527, 176, 116, 8);
  // 둥근 탁자, 물병, 책
  g.fillStyle = '#d99a2b'; g.beginPath(); g.ellipse(590, 372, 84, 20, 0, 0, 7); g.fill();
  P('#a8701a', [580, 380], [600, 380], [606, 468], [574, 468]);
  P('#2f7f79', [556, 364], [548, 330], [558, 306], [580, 306], [590, 330], [582, 364]);
  R('#7a3b5e', 606, 350, 48, 12); R('#d8b04a', 610, 340, 40, 10);
  // 모자와 줄무늬 깔개
  R('#6d4a2c', 118, 118, 56, 7); g.fillStyle = '#dcb54e'; g.beginPath(); g.ellipse(146, 156, 42, 12, 0, 0, 7); g.fill(); R('#dcb54e', 124, 126, 44, 30);
  for (let i = 0; i < 6; i++) P(i % 2 ? '#e8cf8a' : '#3f7a58', [380 + i * 24, 448], [404 + i * 24, 448], [396 + i * 28, 516], [368 + i * 28, 516]);

  const src = g.getImageData(0, 0, W, H).data, k = width / W;
  const b = document.createElement('canvas'); b.width = width; b.height = Math.round(H * k);
  const q = b.getContext('2d'); q.drawImage(a, 0, 0, b.width, b.height); q.lineCap = 'round';
  for (let i = 0; i < 26000; i++) {
    const x = rnd() * W, y = rnd() * H, n = (Math.floor(y) * W + Math.floor(x)) * 4, v = (rnd() - .5) * 44;
    const ang = y > 385 ? .1 + (rnd() - .5) * .5 : Math.sin(x / 90) * .9 + Math.cos(y / 70) * .8 + (rnd() - .5) * .5, l = 4 + rnd() * 7;
    q.strokeStyle = `rgb(${src[n] + v},${src[n + 1] + v},${src[n + 2] + v * .8})`; q.lineWidth = (1.6 + rnd() * 2) * k;
    q.beginPath(); q.moveTo((x - Math.cos(ang) * l) * k, (y - Math.sin(ang) * l) * k); q.lineTo((x + Math.cos(ang) * l) * k, (y + Math.sin(ang) * l) * k); q.stroke();
  }
  return b;
}

function glowTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(.2, 'rgba(255,200,100,.55)'); r.addColorStop(1, 'rgba(255,170,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* ---------- 재생기: 화면 + 자막을 한 장으로 합쳐 보여주고 녹화해요 ---------- */
// shots: [{id, seconds}], lines: [{from, to, text}], notes: [{from, to, text}], cues: [{at, play(audio, out)}]
function createPlayer({ THREE, title, fileName, shots, lines = [], notes = [], cues = [], ambience, draw, onTime, fades = [], warm = [], nav = '' }) {
  const W = 1920, H = 1080, total = shots.reduce((s, x) => s + x.seconds, 0);
  document.body.innerHTML = `<canvas id="screen" width="${W}" height="${H}"></canvas><div id="bar"><button id="play">▶ 재생</button>
    <input id="seek" type="range" min="0" max="${total}" step="0.01" value="0" aria-label="재생 위치"><span id="time"></span>
    <span id="shots"></span><button id="rec">● 영상 저장</button></div><p id="msg" role="status"></p><nav>${nav}</nav>`;
  const css = document.createElement('style');
  css.textContent = `body{margin:0;background:#111418;color:#e8ebee;font:15px 'Malgun Gothic',sans-serif}
    #screen{display:block;width:min(100vw,calc((100vh - 96px)*16/9));margin:auto;background:#000}
    #bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;max-width:1100px;margin:10px auto 0;padding:0 14px}
    #seek{flex:1;min-width:160px} button{font:inherit;padding:7px 12px;border:1px solid #4a535c;border-radius:8px;background:#232a31;color:#fff;cursor:pointer}
    button.on{background:#2f9e8f;border-color:#2f9e8f} #rec{background:#a8372f;border-color:#a8372f} #shots{display:flex;flex-wrap:wrap;gap:6px} nav{text-align:center;padding:4px} nav a{color:#9fd8cf;margin:0 6px} #msg{margin:8px 14px;text-align:center;color:#b6bec6}`;
  document.head.append(css); document.title = title;
  const $ = id => document.getElementById(id), g = $('screen').getContext('2d');
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  let t = 0, playing = false, last = 0, audio, out, tape, recorder;
  const starts = []; shots.reduce((s, x) => (starts.push(s), s + x.seconds), 0);
  shots.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.id; b.onclick = () => { if (recorder) return; t = starts[i]; paint(); }; $('shots').append(b); });

  function words(list, size, x, y, align) {
    const now = list.find(l => t >= l.from && t < l.to); if (!now) return;
    g.save(); g.globalAlpha = Math.min(1, (t - now.from) / .25, (now.to - t) / .25);
    g.font = `700 ${size}px 'Malgun Gothic','Apple SD Gothic Neo',sans-serif`; g.textAlign = align; g.textBaseline = 'bottom';
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 14; g.shadowOffsetY = 3; g.fillStyle = '#fff'; g.lineWidth = size / 9; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineJoin = 'round';
    const rows = now.text.split('\n');
    if (now.band) {   // 밝은 화면에서는 글씨 뒤에 어두운 띠를 깔아요
      const w = Math.max(...rows.map(r => g.measureText(r).width)) + size * 1.2, h = rows.length * size * 1.35 + size * .5;
      g.save(); g.shadowColor = 'transparent'; g.fillStyle = 'rgba(8,10,18,.68)'; g.beginPath(); g.roundRect(x - w / 2, y - h + size * .3, w, h, size * .3); g.fill(); g.restore();
    }
    rows.forEach((r, i) => { const yy = y - (rows.length - 1 - i) * size * 1.35; g.strokeText(r, x, yy); g.fillText(r, x, yy); });
    g.restore();
  }
  function paint() {
    let i = shots.length - 1; while (i && t < starts[i]) i--;
    draw({ renderer, shot: i, local: t - starts[i], t });
    g.drawImage(renderer.domElement, 0, 0);
    const dark = Math.max(0, ...fades.map(f => 1 - Math.abs(t - f) / .45));   // 장면이 바뀔 때 잠깐 어두워져요
    if (dark) { g.fillStyle = `rgba(0,0,0,${dark})`; g.fillRect(0, 0, W, H); }
    if (audio) onTime?.(t, audio);
    words(lines, 54, W / 2, H - 70, 'center'); words(notes, 34, 70, 110, 'left');
    $('seek').value = t; $('time').textContent = t.toFixed(1) + ' / ' + total + '초';
    [...$('shots').children].forEach((b, n) => b.classList.toggle('on', n === i));
  }
  function sound() {
    if (!audio) {
      audio = new AudioContext(); out = audio.createGain(); tape = audio.createMediaStreamDestination();
      // 갑자기 큰 소리가 나지 않게 막아요
      const guard = audio.createDynamicsCompressor(); guard.threshold.value = -12; guard.ratio.value = 20; guard.attack.value = .002;
      out.connect(guard); guard.connect(audio.destination); guard.connect(tape); out.gain.value = 0; ambience?.(audio, out);
    }
    audio.resume();
  }
  function setPlaying(on) {
    if (on) { sound(); if (t >= total - .01) t = 0; }
    playing = on; last = performance.now(); $('play').textContent = on ? '❚❚ 멈춤' : '▶ 재생';
    out?.gain.setTargetAtTime(on ? 1 : 0, audio.currentTime, .08);
  }
  $('play').onclick = () => recorder || setPlaying(!playing);   // 녹화 중에는 버튼을 눌러도 멈추지 않아요
  $('seek').oninput = e => { if (recorder) return; t = +e.target.value; paint(); };
  addEventListener('keydown', e => { if (e.code === 'Space' && !recorder && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPlaying(!playing); } });

  function record() {
    return new Promise(done => {
      sound(); setPlaying(false); t = 0; paint();
      const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x)), parts = [];
      const stream = new MediaStream([...$('screen').captureStream(30).getTracks(), ...tape.stream.getTracks()]);
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 9e6 });
      recorder.ondataavailable = e => parts.push(e.data);
      recorder.onstop = () => { recorder = null; done(new Blob(parts, { type })); };
      recorder.start(500); setPlaying(true);
      $('msg').textContent = '영상을 저장하는 중이에요. 이 창을 그대로 두세요.';
    });
  }
  $('rec').onclick = async () => {
    if (recorder) return;
    const blob = await record(), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fileName + (blob.type.includes('mp4') ? '.mp4' : '.webm'); a.click();
    $('msg').textContent = a.download + ' 파일을 저장했어요. 다운로드 폴더를 확인해 주세요.';
  };
  renderer.setAnimationLoop(now => {
    if (!playing) return;
    const before = t; t = Math.min(total, t + Math.min(.1, (now - last) / 1000)); last = now;
    cues.forEach(c => { if (c.at >= before && c.at < t) c.play(audio, out); });
    paint();
    if (t >= total) { setPlaying(false); if (recorder) setTimeout(() => recorder.stop(), 250); }
  });
  warm.forEach(x => { t = x; paint(); }); t = 0;   // 모든 샷을 한 번씩 그려 두어 녹화 중에 끊기지 않게 해요
  paint();
  window.player = { record, seek: v => { t = v; paint(); }, total };
}

/* ---------- 소리: 모두 직접 만들어요 ---------- */
function tone(audio, out, freq, vol, len, type = 'sine', delay = 0) {
  const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + delay;
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + len);
  o.connect(g).connect(out); o.start(at); o.stop(at + len + .05);
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
function piano(audio, out, note, vol = .06, delay = 0) {
  tone(audio, out, hz(note), vol, 3.2, 'triangle', delay); tone(audio, out, hz(note) * 2, vol * .3, 1.6, 'sine', delay); tone(audio, out, hz(note) * 3, vol * .1, .8, 'sine', delay);
}
function bell(audio, out, note, vol = .04, delay = 0) { tone(audio, out, hz(note), vol, 3.5, 'sine', delay); tone(audio, out, hz(note) * 2.76, vol * .35, 1.5, 'sine', delay); }
// 바람, 비, 종이 소리: 잡음을 걸러서 만들어요
function hiss(audio, out, { len, vol, freq, q = .7, type = 'bandpass', fade = .3 }) {
  const n = Math.ceil(audio.sampleRate * len), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0);
  for (let i = 0, r = 7; i < n; i++) { r = (r * 16807) % 2147483647; d[i] = r / 1073741823.5 - 1; }
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(), at = audio.currentTime;
  s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + fade); g.gain.setValueAtTime(vol, at + len - fade); g.gain.linearRampToValueAtTime(0, at + len);
  s.connect(f).connect(g).connect(out); s.start(at);
}
function pad(audio, out, notes, vol = .02) {
  notes.forEach((m, i) => { const o = audio.createOscillator(), g = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain();
    o.frequency.value = hz(m); g.gain.value = vol; l.frequency.value = .06 + i * .04; lg.gain.value = vol * .5; l.connect(lg).connect(g.gain); o.connect(g).connect(out); o.start(); l.start(); });
}
// 화음 목록을 한 음씩 천천히 쳐요
const arp = (from, step, notes, play = piano, vol = .05) => notes.map((n, i) => n ? { at: from + i * step, play: (a, o) => play(a, o, n, vol) } : null).filter(Boolean);
