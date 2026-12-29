# 세로 영상(1080×1920) 만들기

이 폴더에서 아래 명령을 쓰면 돼요. 글꼴과 3D 도구를 불러오므로 인터넷이 필요해요.

| 명령 | 하는 일 |
|---|---|
| `npm run film` | 자막 넣기 → 안전선 검사 → 통과하면 영상 뽑기 (`renders/van-gogh-shorts.mp4`) |
| `npm run safe` | 안전선 검사만 하고, 안전선을 그린 확인 그림을 `renders/safe-1~4.jpg`로 저장 |
| `npm run dub` | 더빙 다시 만들기. 목소리는 `npm run dub -- F5`처럼 바꿔요 (남성 M1~M5, 여성 F1~F5) |
| `npm run mix` | 배경음 + 효과음 + 더빙 합치기 (`npm run film`에도 들어 있어요) |
| `npm run music` | 배경음 다시 만들기 (소리를 고쳤을 때) |

- 자막의 글과 시각은 `../van-gogh-room/scene1~7.js`에서 고쳐요.
- 줄 나눔, 강조색, 어두운 바탕은 `captions.mjs`에서 고쳐요.
- 효과음의 종류, 시각, 크기는 `sounds.mjs`에서 고쳐요.
- 자막 글을 고쳤다면 `npm run dub`을 먼저 해요. 자막은 목소리에 맞춰 떠요.
- 글자 크기와 자리는 `tools/template.html`에서 고쳐요.
- 처음 쓰는 컴퓨터라면 `npm install`을 하고, `../tools/ffmpeg/`에 `ffmpeg.exe`와 `ffprobe.exe`를 넣어야 해요.
- 안전선 숫자는 HyperFrames가 정리한 앱별 광고 안내(2026-10-13 확인본)예요. 앱 화면이 바뀌면 `tools/safe-check.mjs`의 `ZONES`를 고쳐요.

## 이용 조건
- 더빙: [Supertonic 3](https://github.com/supertone-oss-archive/supertonic). 코드는 MIT, 목소리 모델은 OpenRAIL-M이에요. **AI로 만든 목소리라고 꼭 알려야 하고**, 다른 사람인 척하는 데 쓰면 안 돼요. `../tools/supertonic/`에 설치돼 있어요.
- 효과음: [PlinkFX](https://maximilianfeix.github.io/plinkfx/). CC0라서 출처를 적지 않아도 돼요.
