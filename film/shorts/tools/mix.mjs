// 소리 합치기: 배경음 + 효과음(PlinkFX) + 더빙(Supertonic) → assets/mix.wav. 말할 때는 배경음과 효과음이 저절로 작아져요.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync, spawn } from 'node:child_process'; import { ROOT } from './browser.mjs'; import { SOUNDS } from '../sounds.mjs';
const A = path.join(ROOT, 'assets'), ff = path.resolve(ROOT, '../tools/ffmpeg/ffmpeg.exe'), dir = path.join(A, 'sfx'); fs.mkdirSync(dir, { recursive: true });
const start = {}; let total = 0;
for (let n = 1; n <= 7; n++) for (const m of fs.readFileSync(path.join(A, `film/scene${n}.js`), 'utf8').matchAll(/id: '(\d-\d)', seconds: ([\d.]+)/g)) { start[m[1]] = total; total += +m[2]; }
const file = (n, v) => path.join(dir, `${n}-${v}.wav`), need = [...new Map(SOUNDS.map(([, , n, , o = {}]) => [`${n}-${o.variant || 0}`, [n, o.variant || 0]])).values()].filter(([n, v]) => !fs.existsSync(file(n, v)));
const cli = path.join(ROOT, 'node_modules/plinkfx', JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/plinkfx/package.json'), 'utf8')).bin.plinkfx);
while (need.length) await Promise.all(need.splice(0, 6).map(([n, v]) => new Promise((ok, no) => spawn(process.execPath, [cli, 'render', n, '--variant', v, '-o', file(n, v)], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', c => c || !fs.existsSync(file(n, v)) ? no(Error(`효과음 ${n} 을 만들지 못했어요`)) : ok()))));
const args = ['-i', path.join(A, 'music.wav'), '-i', path.join(A, 'voice.wav')], f = [];
SOUNDS.forEach(([shot, at, name, vol, o = {}], i) => {
  if (!(shot in start)) throw Error(`샷 ${shot} 이 없어요`); const v = o.variant || 0, ms = Math.round((start[shot] + at) * 1000);
  args.push(...(o.len ? ['-stream_loop', '-1', '-t', String(o.len)] : []), '-i', file(name, v));
  f.push(`[${i + 2}:a]aresample=48000,${o.rate ? `asetrate=${48000 * o.rate},aresample=48000,` : ''}${o.len ? `afade=t=in:d=${o.fade || .3},afade=t=out:st=${o.len - (o.fade || .3)}:d=${o.fade || .3},` : ''}aformat=channel_layouts=stereo,volume=${vol},adelay=${ms}:all=1[s${i}]`);
});
f.push(`${SOUNDS.map((_, i) => `[s${i}]`).join('')}amix=inputs=${SOUNDS.length}:normalize=0,apad=whole_dur=${total}[sfx]`, `[0:a]volume=.42[m]`, `[m][sfx]amix=inputs=2:normalize=0[bed]`,
  `[1:a]aresample=48000,highpass=f=70,aformat=channel_layouts=stereo,loudnorm=I=-17:TP=-2:LRA=11,aresample=48000,asplit[v1][v2]`, `[bed][v1]sidechaincompress=threshold=.03:ratio=4:attack=60:release=500[duck]`, `[duck][v2]amix=inputs=2:normalize=0[x]`);
const pass = (tail, out) => { const r = spawnSync(ff, ['-hide_banner', '-y', ...args, '-filter_complex', [...f, `[x]${tail},aresample=48000,atrim=0:${total}[o]`].join(';'), '-map', '[o]', ...out], { encoding: 'utf8', maxBuffer: 1e8 }); if (r.status) throw Error(r.stderr.slice(-1500)); return JSON.parse(r.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]); };
const N = 'loudnorm=I=-15:TP=-1.5:LRA=14', m = pass(`${N}:print_format=json`, ['-f', 'null', '-']);
const e = pass(`${N}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true:print_format=json`, [path.join(A, 'mix.wav')]);
console.log(`효과음 ${SOUNDS.length}번, 전체 크기 ${e.output_i} LUFS, 최고 ${e.output_tp} dB`);
