// 한 번에 만들기: 자막 넣기 → 안전선 검사 → (통과했을 때만) HyperFrames로 세로 영상 뽑기
import path from 'node:path'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { ROOT } from './browser.mjs';
const bin = path.resolve(ROOT, '../tools/ffmpeg'), env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1', DO_NOT_TRACK: '1', HYPERFRAMES_FFMPEG_PATH: path.join(bin, 'ffmpeg.exe'), HYPERFRAMES_FFPROBE_PATH: path.join(bin, 'ffprobe.exe') };
const node = (...a) => { if (spawnSync(process.execPath, a, { cwd: ROOT, stdio: 'inherit', env }).status) { console.log('여기서 멈췄어요. 위의 내용을 고친 뒤 다시 실행해 주세요.'); process.exit(1); } };
node('tools/build.mjs'); node('tools/safe-check.mjs');
if (!fs.existsSync(path.join(ROOT, 'assets/music.wav'))) node('tools/music.mjs');
node('tools/mix.mjs');
node('node_modules/hyperframes/bin/hyperframes.mjs', 'render', '--output', 'renders/van-gogh-shorts.mp4', ...process.argv.slice(2));
