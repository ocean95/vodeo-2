// 자막 안전선 검사: 모든 자막을 나오는 동안 0.1초마다 재서, 앱의 버튼·설명에 가려지는 곳으로 나가면 알려줘요.
//   node tools/safe-check.mjs           검사만 (벗어나면 실패로 끝나요)
//   node tools/safe-check.mjs --sheet   안전선을 그린 확인 그림도 renders/safe-*.jpg 로 저장
import fs from 'node:fs'; import path from 'node:path'; import { open, ROOT } from './browser.mjs';
// HyperFrames packages/core/src/safeAreas.ts 의 값(2026-10-13 확인본)을 1080x1920으로 바꾼 것: [위, 아래, 왼쪽, 오른쪽]
export const ZONES = {
  '유튜브 쇼츠': [[288, 1248, 48, 888]],
  '인스타 릴스': [[268.8, 1248, 64.8, 1015.2]],
  '틱톡': [[240, 840, 120, 960], [840, 1260, 120, 780]] };
const MAX_LINES = 2, MIN_SIZE = { cap: 56, note: 32 }, MAX_SPEED = 9; // 줄 수, 글자 크기(px), 1초에 읽을 글자 수
const sheet = process.argv.includes('--sheet'), { page, close } = await open(sheet ? undefined : () => { window.CAPTIONS_ONLY = true; });
const fontsOk = await page.evaluate(async () => { await Promise.all([document.fonts.load('700 74px "Gowun Batang"', '고흐'), document.fonts.load('36px "Gowun Dodum"', '고흐')]); return [...document.fonts].some(f => f.family.includes('Batang') && f.status === 'loaded'); });
const data = await page.evaluate(() => {
  const tl = window.__timelines.main, all = [...document.querySelectorAll('.cap, .note')], got = [];
  const rect = el => { const q = [...el.querySelectorAll('.w, b, i')].map(x => x.getBoundingClientRect()); if (el.matches('.band')) { const b = el.querySelector('.box'), k = b.getBoundingClientRect(), s = getComputedStyle(b, '::before'), n = v => parseFloat(v); q.push({ left: k.left + n(s.left), right: k.right - n(s.right), top: k.top + n(s.top), bottom: k.bottom - n(s.bottom) }); }
    return { left: Math.min(...q.map(x => x.left)), right: Math.max(...q.map(x => x.right)), top: Math.min(...q.map(x => x.top)), bottom: Math.max(...q.map(x => x.bottom)) }; };
  const on = el => getComputedStyle(el).visibility === 'visible' && +getComputedStyle(el).opacity > .01;
  for (const el of all) {
    const a = +el.dataset.from, z = +el.dataset.to, boxes = [], clash = new Set(); let seen = false;
    for (let t = a; t < z - .01; t += .1) { tl.seek(t + .001, false); if (!on(el)) continue; seen = true; const r = rect(el); boxes.push([+t.toFixed(2), r]);
      for (const o of all) if (o !== el && on(o)) { const q = rect(o); if (r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) clash.add(o.id); } }
    got.push({ id: el.id, kind: el.matches('.cap') ? 'cap' : 'note', text: el.innerText.replace(/\s+/g, ' ').trim(), from: a, to: z, boxes, clash: [...clash], seen, lines: el.querySelectorAll('.ln').length, size: Math.min(...[...el.querySelectorAll('.w, b')].map(x => parseFloat(getComputedStyle(x).fontSize))) });
  }
  return got;
});
const bad = [], EDGE = { left: '왼쪽으로', right: '오른쪽으로', top: '위로', bottom: '아래로' };
if (!fontsOk) bad.push('자막 글꼴을 불러오지 못했어요. 크기를 믿을 수 없으니 인터넷을 확인해 주세요.');
for (const c of data) {
  const say = m => bad.push(`${c.id} (${c.from}초) "${c.text}": ${m}`), worst = {};
  if (!c.seen) say('화면에 나타나지 않아요');
  for (const [t, b] of c.boxes) for (const [app, bands] of Object.entries(ZONES)) {
    const put = (e, px) => { if (px > .5 && px > (worst[app + e]?.px || 0)) worst[app + e] = { app, e, px, t }; };
    put('top', bands[0][0] - b.top); put('bottom', b.bottom - bands.at(-1)[1]);
    for (const [top, bottom, left, right] of bands) if (b.bottom > top && b.top < bottom) { put('left', left - b.left); put('right', b.right - right); }
  }
  for (const w of Object.values(worst)) say(`${w.app} 안전선 ${EDGE[w.e]} ${Math.ceil(w.px)}px 벗어나요 (${w.t}초)`);
  if (c.clash.length) say(`${c.clash.join(', ')} 와 겹쳐요`);
  if (c.lines > MAX_LINES) say(`${c.lines}줄이에요 (최대 ${MAX_LINES}줄)`);
  if (c.size < MIN_SIZE[c.kind]) say(`글자가 ${c.size}px로 작아요`);
  if (c.kind === 'cap' && c.text.replace(/\s/g, '').length / (c.to - c.from) > MAX_SPEED) say('읽을 시간이 짧아요');
}
if (sheet) {
  fs.mkdirSync(path.join(ROOT, 'renders'), { recursive: true });
  await page.evaluate(z => { const s = document.createElement('div'); s.style.cssText = 'position:absolute;inset:0;z-index:9'; const c = ['#ff5050', '#ffa030', '#30ffd0'];
    s.innerHTML = Object.values(z).flatMap((b, i) => b.map(([t, m, l, r]) => `<div style="position:absolute;box-sizing:border-box;left:${l}px;top:${t}px;width:${r - l}px;height:${m - t}px;border:4px solid ${c[i]}"></div>`)).join(''); document.getElementById('root').append(s); }, ZONES);
  const caps = data.filter(c => c.kind === 'cap'), shots = [];
  for (const c of caps) { await page.evaluate(t => { renderAt(t); window.__timelines.main.seek(t, false); }, Math.min(c.to - .3, c.from + 1.6)); shots.push(await page.screenshot({ type: 'jpeg', quality: 80, encoding: 'base64' })); }
  for (let p = 0; p * 16 < shots.length; p++) {
    const jpg = await page.evaluate(async list => { const W = 270, H = 480, c = document.createElement('canvas'); c.width = W * 8; c.height = H * Math.ceil(list.length / 8); const g = c.getContext('2d'); for (const [i, b] of list.entries()) { const m = new Image(); m.src = 'data:image/jpeg;base64,' + b; await m.decode(); g.drawImage(m, i % 8 * W, Math.floor(i / 8) * H, W - 3, H - 3); } return c.toDataURL('image/jpeg', .88).split(',')[1]; }, shots.slice(p * 16, p * 16 + 16));
    fs.writeFileSync(path.join(ROOT, `renders/safe-${p + 1}.jpg`), Buffer.from(jpg, 'base64'));
  }
}
await close();
const n = data.reduce((s, c) => s + c.boxes.length, 0), ends = k => data.flatMap(c => c.boxes.map(b => b[1][k]));
console.log(`자막 ${data.length}개를 ${n}번 쟀어요. 글자가 놓인 곳: 가로 ${Math.min(...ends('left')).toFixed(0)}~${Math.max(...ends('right')).toFixed(0)}, 세로 ${Math.min(...ends('top')).toFixed(0)}~${Math.max(...ends('bottom')).toFixed(0)}`);
if (!n) bad.push('잰 자막이 하나도 없어요');
if (bad.length) { console.log(`❌ 문제 ${bad.length}개\n- ` + bad.join('\n- ')); process.exit(1); }
console.log('✅ 모든 자막이 유튜브 쇼츠, 인스타 릴스, 틱톡 안전선 안에 있어요');
