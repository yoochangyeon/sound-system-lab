#!/bin/bash
# 릴스 상황판 배포(저장소 루트에서): bash video/studio/deploy.sh [api|web]  (둘 다 생략하면 둘 다)
# api: video/studio/api/index.mjs 를 zip 으로 올리고 course 저장소 infra/studio.yaml 스택(studio-api)을 갱신한다(course 저장소가 옆 폴더에 있어야 한다)
# web: video/studio/web/ + 글꼴(node_modules/pretendard) + 뮤 그림(video/shared/character/mue-base.svg)을 S3 sites/reels/ 에 올린다
set -euo pipefail
cd "$(dirname "$0")/../.."
PROFILE=(--profile claude-admin)
BUCKET=changyeon-sites-179686849380
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
what=${1:-all}

if [[ $what == all || $what == api ]]; then
  (cd video/studio/api && zip -qX "$TMP/studio.zip" index.mjs)
  key="deploy/studio-api-$(shasum -a 256 "$TMP/studio.zip" | cut -c1-12).zip"
  aws s3 cp "$TMP/studio.zip" "s3://$BUCKET/$key" "${PROFILE[@]}" --only-show-errors
  aws cloudformation deploy --region ap-northeast-2 --stack-name studio-api --template-file ../course/infra/studio.yaml \
    --capabilities CAPABILITY_IAM --parameter-overrides CodeKey="$key" "${PROFILE[@]}" --no-fail-on-empty-changeset
  echo "API: $key"
fi

if [[ $what == all || $what == web ]]; then
  mkdir -p "$TMP/web/fonts"
  # 올리는 파일은 여기 적은 것이 전부다. sw.js 의 SHELL 목록과 맞아야 한다(video/studio/web.test.mjs 가 검사한다)
  # 아이콘(icon.svg, icons/)은 python3 tools/make-brand.py --reels 가 만든다
  (cd video/studio/web && cp index.html app.js app.css sw.js manifest.webmanifest robots.txt icon.svg "$TMP/web/" && cp -R icons "$TMP/web/")
  cp video/shared/character/mue-base.svg "$TMP/web/mue.svg"
  cp node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2 "$TMP/web/fonts/"
  # 떠 있는 앱이 새 배포를 알아채는 표시(app.js 가 돌아올 때마다 견준다)
  (cd "$TMP/web" && cat index.html app.js app.css sw.js | shasum -a 256 | cut -c1-12 > version.txt)
  # 글꼴은 이름이 바뀌지 않으니 오래 둔다. 화면 파일은 바로 바뀌어야 하니 캐시하지 않는다
  aws s3 cp "$TMP/web/fonts/" "s3://$BUCKET/sites/reels/fonts/" --recursive "${PROFILE[@]}" --only-show-errors --cache-control "public, max-age=31536000, immutable"
  aws s3 sync "$TMP/web/" "s3://$BUCKET/sites/reels/" --delete --exclude "fonts/*" "${PROFILE[@]}" --only-show-errors --cache-control "no-cache"
  echo "화면: https://reels.changyeon.dev/"
fi
