// 가로 영상의 장면을 그대로 가져와 세로(1080x1920) 구도로 다시 잡아요.
// [f, cx, cy] = 가로 화면에서 보여줄 폭의 비율, 가운데 위치(왼쪽 0 ~ 오른쪽 1), 세로 위치(위 0 ~ 아래 1)
// 움직이는 샷은 [시작, 끝, 움직이는 시각] 을 줘요.
const FRAMING = {
  '1-1': [.56, .5, .42], '1-2': [[.6, .5, .36], [.42, .5, .5], [.3, 5.8]], '1-3': [.6, .49, .46], '1-4': [.66, .47, .46],
  '2-1': [.72, .61, .42], '2-2': [.56, .5, .38], '2-3': [[.56, .74, .46], [.56, .36, .46], [1, 5]], '2-4': [.66, .42, .42], '2-5': [.64, .5, .36],
  '3-1': [[.54, .33, .46], [.62, .4, .28], [1, 4]], '3-2': [.64, .5, .32], '3-3': [.54, .5, .44],
  '4-1': [.54, .5, .52], '4-2': [[.5, .26, .5], [.5, .84, .5], [.5, 7.4]], '4-3': [.56, .5, .48], '4-4': [.4, .5, .5], '4-5': [.58, .5, .42],
  '5-1': [.56, .5, .42], '5-2': [.58, .5, .38], '5-3': [.66, .5, .34], '5-4': [[.62, .36, .46], [.6, .6, .36], [1, 3.6]], '5-5': [.66, .5, .34],
  '6-1': [.84, .5, .28], '6-2': [.52, .5, .34], '6-3': [.52, .5, .34], '6-4': [[.5, .5, .5], [.6, .67, .44], [.5, 7.8]], '6-5': [.62, .5, .4],
  '7-1': [.76, .4, .44], '7-2': [.54, .44, .5], '7-3': [.76, .5, .44], '7-4': [.66, .5, .48]
};
function buildFilm(THREE, W = 1080, H = 1920) {
  const kit = createKit(THREE), shots = [], cues = [], parts = [], fades = []; let at = 0;
  for (const id of Object.keys(SCENES).map(Number)) {
    const sc = SCENES[id](THREE), from = at; if (from) fades.push(from);
    for (const c of sc.cues || []) cues.push({ at: c.at + from, play: c.play });
    sc.shots.forEach((s, i) => {
      const made = s.make?.(kit), start = at; for (const [a, play] of s.cues || []) cues.push({ at: start + a, play });
      shots.push({ id: s.id, start, end: at += s.seconds, draw: made ? (r, l, t) => { made.update(l, t); r.reframe(made.camera); r.render(made.scene, made.camera); } : (r, l, t) => sc.draw({ renderer: r, shot: i, local: l, t: t - from }) });
    });
    parts.push({ from, to: at, ambience: sc.ambience });
  }
  function draw(renderer, t) {
    const s = shots.find(x => t < x.end) || shots.at(-1), l = Math.min(t, s.end - 1e-4) - s.start, F = FRAMING[s.id];
    const [f, cx, cy] = Array.isArray(F[0]) ? F[0].map((v, i) => mix(v, F[1][i], ramp(l, ...F[2]))) : F;
    renderer.reframe = c => { const n = c.near, y = n * Math.tan(c.fov * Math.PI / 360), x = y * 16 / 9, w = 2 * x * f, h = w * H / W, mx = (cx * 2 - 1) * x, my = (1 - cy * 2) * y; c.projectionMatrix.makePerspective(mx - w / 2, mx + w / 2, my + h / 2, my - h / 2, n, c.far); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); };
    s.draw(renderer, l, t);
    return { shot: s, dark: Math.max(0, ...fades.map(q => 1 - Math.abs(t - q) / .45)) };
  }
  return { shots, cues, parts, fades, draw, total: at };
}
// 배경음: 실시간 녹음 대신 정확한 시각에 맞춰 한 번에 계산해서 wav 파일 내용으로 돌려줘요
async function renderMusic(film, sr = 48000) {
  const o = new OfflineAudioContext(2, Math.ceil(film.total * sr), sr), master = o.createGain(), guard = o.createDynamicsCompressor();
  guard.threshold.value = -12; guard.ratio.value = 20; guard.attack.value = .002; master.connect(guard); guard.connect(o.destination);
  const at = t => ({ currentTime: t, sampleRate: sr, createOscillator: () => o.createOscillator(), createGain: () => o.createGain(), createBuffer: (...a) => o.createBuffer(...a), createBufferSource: () => o.createBufferSource(), createBiquadFilter: () => o.createBiquadFilter() });
  for (const p of film.parts) { const g = o.createGain(); g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, p.from); g.gain.linearRampToValueAtTime(1, p.from + 1); g.gain.setValueAtTime(1, p.to - 1); g.gain.linearRampToValueAtTime(0, p.to); g.connect(master); p.ambience?.(o, g); }
  for (const c of film.cues) c.play(at(c.at), master);
  const b = await o.startRendering(), n = b.length, ch = [0, 1].map(i => b.getChannelData(i)), buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf), s = (p, x) => [...x].forEach((q, i) => v.setUint8(p + i, q.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { const f = Math.min(1, (n - i) / (.8 * sr)); for (let c = 0; c < 2; c++) v.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, ch[c][i] * f)) * 32767, true); }
  return buf;
}
