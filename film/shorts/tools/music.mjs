// 배경음 만들기 → assets/music.wav (크기는 온라인 영상에 흔히 쓰는 -16 LUFS로 맞춰요)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { open, ROOT } from './browser.mjs';
const raw = path.join(ROOT, 'assets/raw.wav'), out = path.join(ROOT, 'assets/music.wav'), ff = path.resolve(ROOT, '../tools/ffmpeg/ffmpeg.exe');
const { page, close } = await open(); const fd = fs.openSync(raw, 'w');
await page.exposeFunction('save', b => { fs.writeSync(fd, Buffer.from(b, 'base64')); });
await page.evaluate(async () => { const a = new Uint8Array(await renderMusic(film)); for (let i = 0; i < a.length; i += 3e6) { const u = a.subarray(i, i + 3e6); let s = ''; for (let j = 0; j < u.length; j += 32768) s += String.fromCharCode(...u.subarray(j, j + 32768)); await save(btoa(s)); } });
fs.closeSync(fd); await close();
const run = f => spawnSync(ff, ['-hide_banner', '-y', '-i', raw, '-af', f, '-ar', '48000', out], { encoding: 'utf8' }).stderr, N = 'loudnorm=I=-16:TP=-1.5:LRA=14';
const m = JSON.parse(run(N + ':print_format=json').match(/\{[\s\S]*\}/)[0]);
const end = JSON.parse(run(`${N}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true:print_format=json`).match(/\{[\s\S]*\}/)[0]);
fs.unlinkSync(raw); console.log(`배경음: 처음 ${m.input_i} LUFS(최고 ${m.input_tp}) → ${end.output_i} LUFS(최고 ${end.output_tp})`);
