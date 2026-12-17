# 인프라

이 저장소의 AWS 구성도다. 자원 정의(CloudFormation)는 이 저장소가 아니라 `course` 저장소 `infra/`에 있다(`web.yaml`: CloudFront·S3·WAF·응답 머리글, `studio.yaml`: 릴스 상황판 API `studio-api`). 여러 `changyeon.dev` 사이트가 같은 구성을 나눠 쓴다.

| 파일 | 내용 |
|---|---|
| `architecture.svg` | 구성도 정본(학습 사이트 sound.changyeon.dev + 릴스 상황판 reels.changyeon.dev) |
| `architecture.png` | 위 그림을 찍은 것(2배) |

구성이 바뀌면(주소, 경로, 함수, 표의 항목 종류, 배포 방식) 같은 작업에서 SVG를 고치고 PNG를 다시 찍는다. `course/infra/architecture.svg`도 같이 맞춘다.

```bash
cd infra && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=1440,960 --screenshot="$PWD/architecture.png" "file://$PWD/architecture.svg"
```

배포 명령: 사이트는 루트 `CLAUDE.md` 「배포」, 상황판은 릴스 저장소(`../reels-studio`)의 `bash engine/studio/deploy.sh [api|web]`.
