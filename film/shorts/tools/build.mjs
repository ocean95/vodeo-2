// 장면 파일 + 자막 디자인 → HyperFrames가 읽는 index.html, 자막 파일(captions.srt)
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './browser.mjs'; import { DESIGN } from '../captions.mjs';
const FILM = path.resolve(ROOT, '..'), out = path.join(ROOT, 'assets/film'); fs.mkdirSync(out, { recursive: true });
const files = ['shared.js', 'van-gogh-room/sets.js', ...[1, 2, 3, 4, 5, 6, 7].map(n => `van-gogh-room/scene${n}.js`), 'shorts/film.js'];
for (const f of files) fs.copyFileSync(path.join(FILM, f), path.join(out, path.basename(f)));
// 가로 영상용 재생기는 세로 영상에 필요 없어서 빼요
const shared = path.join(out, 'shared.js'), code = fs.readFileSync(shared, 'utf8'), a = code.indexOf('function createPlayer('), b = code.indexOf('/* ---------- 소리');
if (a < 0 || b < a) throw Error('shared.js 구조가 바뀌었어요'); fs.writeFileSync(shared, code.slice(0, a) + code.slice(b));
const lines = [], notes = []; let at = 0;
const str = s => s.replace(/\\n/g, ' ');
for (let n = 1; n <= 7; n++) {
  const src = fs.readFileSync(path.join(out, `scene${n}.js`), 'utf8'), from = at;
  for (const m of src.matchAll(/\{ from: ([\d.]+), to: ([\d.]+), text: '([^']*)'(, band: true)?/g)) lines.push({ from: from + +m[1], to: from + +m[2], text: str(m[3]), band: !!m[4] });
  const shots = [...src.matchAll(/id: '(\d-\d)', seconds: ([\d.]+)/g)];
  shots.forEach((s, i) => {
    const part = src.slice(s.index, shots[i + 1]?.index), note = part.match(/note: '([^']*)'/), secs = +s[2];
    for (const m of part.matchAll(/\[([\d.]+), ([\d.]+), '([^']*)'(, true)?\]/g)) if (n > 1) lines.push({ from: at + +m[1], to: at + +m[2], text: str(m[3]), band: !!m[4], shot: s[1], shotStart: at, shotEnd: at + secs });
    if (n === 1) for (const l of lines) if (l.from >= at && l.from < at + secs) Object.assign(l, { shot: s[1], shotStart: at, shotEnd: at + secs });
    if (note) notes.push({ from: at + .4, to: at + secs - .3, text: note[1], shot: s[1] });
    at += secs;
  });
}
const plain = d => d.replace(/\{\w:([^}]*)\}/g, '$1').replace(/\|/g, ' ');
const squash = s => s.replace(/\s/g, '');
if (DESIGN.length !== lines.length) throw Error(`자막 ${lines.length}개인데 디자인은 ${DESIGN.length}개예요`);
DESIGN.forEach((d, i) => { if (d[0] === '#') { DESIGN[i] = d.slice(1); lines[i].band = true; } });
fs.writeFileSync(path.join(ROOT, 'assets/lines.json'), JSON.stringify({ total: at, lines }));
// 더빙이 있으면 자막을 목소리에 맞춰요
const timing = path.join(ROOT, 'voice-timing.json');
if (fs.existsSync(timing) && !process.argv.includes('--no-voice')) { const v = JSON.parse(fs.readFileSync(timing, 'utf8')).lines;
  if (v.length !== lines.length || v.some((x, i) => x.text !== lines[i].text)) throw Error('자막 글이 더빙과 달라요. npm run dub 으로 더빙을 다시 만들어 주세요.');
  v.forEach((x, i) => { lines[i].from = x.from; lines[i].to = x.to; }); }
const r = n => +n.toFixed(3), words = (t, c) => t.split(/(?<= )/).filter(Boolean).map(w => `<span class="w${c}">${w}</span>`).join('');
const html = lines.map((l, i) => {
  if (squash(plain(DESIGN[i])) !== squash(l.text)) throw Error(`글이 달라요: "${l.text}" ↔ "${plain(DESIGN[i])}"`);
  const d = DESIGN[i].replace(/\{(\w):([^}|]*)\|([^}]*)\}/g, '{$1:$2}|{$1:$3}');
  const rows = d.split('|').map(row => `<span class="ln">${[...row.matchAll(/\{(\w):([^}]*)\}|([^{]+)/g)].map(m => m[1] ? words(m[2], ` em ${m[1]}`) : words(m[3], '')).join('')}</span>`).join('');
  return `    <div class="cap${l.band ? ' band' : ''}" id="cap-${i + 1}" data-from="${r(l.from)}" data-to="${r(l.to)}"><div class="box">${rows}</div></div>`;
}).concat(notes.map((l, i) => `    <div class="note${/^(2-1|4-4|6-4|6-5)$/.test(l.shot) ? ' band' : ''}" id="note-${i + 1}" data-from="${r(l.from)}" data-to="${r(l.to)}"><div class="box"><i></i><b>${l.text}</b></div></div>`));
const page = fs.readFileSync(path.join(ROOT, 'tools/template.html'), 'utf8').replace('__CAPTIONS__', html.join('\n')).replace('__SCRIPTS__', files.map(f => `<script src="assets/film/${path.basename(f)}"></script>`).join('\n')).replaceAll('__TOTAL__', at);
fs.writeFileSync(path.join(ROOT, 'index.html'), page);
const ts = s => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
fs.writeFileSync(path.join(ROOT, 'captions.srt'), lines.map((l, i) => `${i + 1}\n${ts(l.from)} --> ${ts(l.to)}\n${l.text}\n`).join('\n'));
console.log(`자막 ${lines.length}개, 설명 자막 ${notes.length}개, 길이 ${at}초`);
