# 더빙: 자막 글을 Supertonic 목소리로 읽어 assets/voice.wav 를 만들고, 자막이 목소리에 맞게 뜰 시각을 voice-timing.json 에 적어요.
#   목소리 바꾸기:  npm run dub -- F5      (남성 M1~M5, 여성 F1~F5)
import json, os, sys
import numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ST = os.path.join(ROOT, '..', 'tools', 'supertonic'); sys.path.insert(0, os.path.join(ST, 'py'))
from helper import load_text_to_speech, load_voice_style
VOICE = sys.argv[1] if len(sys.argv) > 1 else 'M5'; SPEED = .92; STEPS = 16
READ = {'1888년': '천팔백팔십팔 년'}   # 숫자는 소리 나는 대로 적어 줘요
info = json.load(open(os.path.join(ROOT, 'assets/lines.json'), encoding='utf-8')); lines = info['lines']
tts = load_text_to_speech(os.path.join(ST, 'assets/onnx')); sr = tts.sample_rate
style = load_voice_style([os.path.join(ST, f'assets/voice_styles/{VOICE}.json')])
def say(text, speed, seed):
    for a, b in READ.items(): text = text.replace(a, b)
    np.random.seed(seed); w, d = tts(text, 'ko', style, STEPS, speed); w = w[0, :int(sr * d[0])]
    loud = np.where(np.abs(w) > .012)[0]; return w[max(0, loud[0] - int(.03 * sr)):loud[-1] + int(.08 * sr)]
def level(w, n=.02):
    k = int(n * sr); return np.array([np.sqrt(np.mean(w[i:i + k] ** 2)) for i in range(0, max(1, len(w) - k), k // 2)]), k // 2
# 한 샷 안에서 이어지는 문장은 한 번에 읽어야 말투가 자연스러워요
groups = []
for i, l in enumerate(lines):
    if groups and lines[i - 1]['shot'] == l['shot'] and lines[i - 1]['text'][-1] not in '.?!': groups[-1].append(i)
    else: groups.append([i])
out = np.zeros(int((info['total'] + 1) * sr), np.float32); times = [None] * len(lines); warn = []
for gi, g in enumerate(groups):
    first, end = lines[g[0]], lines[g[0]]['shotEnd'] - .25
    if gi + 1 < len(groups): end = min(end, lines[groups[gi + 1][0]]['from'] - .2) if lines[groups[gi + 1][0]]['shot'] == first['shot'] else end
    text = ' '.join(lines[i]['text'] for i in g); speed = SPEED
    w = say(text, speed, 7 + gi)
    while len(w) / sr > end - first['from'] and speed < 1.25: speed += .05; w = say(text, speed, 7 + gi)
    start = first['from']; parts = [w]
    if len(w) / sr > end - start: start = max(first['shotStart'] + .15, end - len(w) / sr); warn.append(f'{text}: 자리가 좁아 {first["from"] - start:.2f}초 일찍 시작')
    if len(g) == 2:                                 # 두 자막 사이: 글자 수 비율 근처에서 가장 조용한 곳
        lv, hop = level(w); a, b = (len(lines[i]['text'].replace(' ', '')) for i in g); mid = a / (a + b); n = len(lv)
        lo, hi = int(n * max(.12, mid - .16)), int(n * min(.9, mid + .16)) + 1; sm = np.convolve(lv, np.ones(5) / 5, 'same')
        cut = (lo + int(np.argmin(sm[lo:hi]))) * hop + hop; room = end - start - len(w) / sr
        gap = min(.35, max(0, room)) if lines[g[0]]['text'][-1] == ',' else 0
        parts = [w[:cut], np.zeros(int(gap * sr), np.float32), w[cut:]]
        f = min(len(parts[0]), len(parts[2]), int(.008 * sr))
        if gap: parts[0] = parts[0].copy(); parts[2] = parts[2].copy(); parts[0][-f:] *= np.linspace(1, 0, f); parts[2][:f] *= np.linspace(0, 1, f)
    full = np.concatenate(parts); p = int(start * sr); out[p:p + len(full)] += full; stop = start + len(full) / sr
    limit = lines[g[0]]['shotEnd'] - .05
    if gi + 1 < len(groups): limit = min(limit, lines[groups[gi + 1][0]]['from'] - .1) if lines[groups[gi + 1][0]]['shot'] == first['shot'] else limit
    if len(g) == 2: m = start + (len(parts[0]) + len(parts[1])) / sr; times[g[0]] = [start, m - .02]; times[g[1]] = [m, min(limit, max(stop + .5, lines[g[1]]['to']))]
    else: times[g[0]] = [start, min(limit, max(stop + .5, first['to']))]
    assert len(g) < 3, '한 문장이 자막 3개에 걸쳐 있어요'
    print(f'{first["shot"]} {start:6.2f}~{stop:6.2f} 빠르기 {speed:.2f}  {text}')
sf.write(os.path.join(ROOT, 'assets/voice.wav'), out[:int(info['total'] * sr)], sr)
json.dump({'voice': VOICE, 'lines': [{'text': l['text'], 'from': round(t[0], 3), 'to': round(t[1], 3)} for l, t in zip(lines, times)]}, open(os.path.join(ROOT, 'voice-timing.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('목소리', VOICE, '가장 큰 소리', round(float(np.abs(out).max()), 2)); print('\n'.join(warn))
