# 뮤트 좀 풀어주세요

교회 방송실 봉사자가 음향을 6주 동안 배우는 무료 학습 사이트. 공개 주소는 https://sound.changyeon.dev 다.

- 주마다 15분짜리 휴대폰 레슨 3편과 주간 퀴즈 10문제가 있고, 6주를 마치면 종합 퀴즈 30문제를 푼다(레슨 18편, 약 6시간). 과정 구성의 정본은 [docs/curriculum.md](docs/curriculum.md)다.
- 레슨은 그림 위주의 카드로 배우고 퀴즈로 확인한다. 과정 밖의 처리기(컴프, 게이트, 리버브 등)는 「심화(선택)」 레슨으로 남아 있고, 위젯으로 직접 만지고 들어 볼 수 있다.
- 모든 소리는 브라우저 안(Web Audio, AudioWorklet)에서 처리한다. 서버·로그인·결제는 없다.
- 레슨 내용으로 인스타그램 릴스 영상도 만든다(`video/`, 사이트 빌드와 따로 돈다).

```bash
npm install
npx playwright install chromium webkit   # 브라우저 테스트용, 처음 한 번
npm run dev        # http://localhost:4321
npm test           # unit(Node) + browser(Chromium·WebKit)
npm run build
```

| 문서 | 내용 |
|---|---|
| [CLAUDE.md](CLAUDE.md) | 구조와 작업 규칙, 배포 |
| [docs/curriculum.md](docs/curriculum.md) | 6주 과정 정본: 주차별 목표·개념·그림·퀴즈·수료 기준 |
| [docs/prd.md](docs/prd.md) | 서비스 기획서(대상, 범위, 화면, 디자인 가이드) |
| [video/CLAUDE.md](video/CLAUDE.md) | 릴스 영상 작업 규칙 |
| [docs/research/console-params.md](docs/research/console-params.md) | X32·dLive 파라미터 조사 기록(레슨 주석에서 인용) |
| [public/audio/SOURCES.md](public/audio/SOURCES.md) | 음원 출처와 이용 조건 |
| [docs/audio-pipeline.md](docs/audio-pipeline.md) | 곡 추가하는 방법(음원 라이브러리) |
