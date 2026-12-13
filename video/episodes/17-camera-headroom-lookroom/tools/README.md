# 17편 사람 그림 다시 만들기

사람(목사님·싱어·인도자)은 Blender EEVEE 툰 그림 PNG다. PNG는 Git에 넣지 않으므로(`.gitignore`의 `video/episodes/*/assets/3d/*/`) 아래 두 줄로 다시 만든다. 외부 모델·텍스처는 쓰지 않는다(모두 `people.py` 안의 기본 도형).

```bash
cd video/episodes/17-camera-headroom-lookroom/tools
blender -b --factory-startup -noaudio --python people.py -- all ../assets/3d   # 약 4분, 벌 8개
python3 people-ts.py                                                           # 좌표 → remotion/src/episodes/17-camera-headroom-lookroom/people.ts
```

- 벌(set): `pA`·`pB`·`pC` 목사님 가까이 세 단계(입 m0·m1·m2, 깜빡임 bl), `sC` 싱어(고개 돌림 t0~t5, 노래 입 t0b·t5b), `lD`·`lW` 인도자 걸음 16장(w00~w15)과 선 모습(st), `aS`·`aP` 그림 A의 싱어·목사님(마이크 스탠드 포함)
- 한 벌만 다시 그리려면 `all` 대신 `pastor`·`singer`·`leader`·`stage`. 시안 세 장(정면·옆·걷기)은 `probe <폴더>`
- `people.ts`는 벌마다 그림 크기와 프레임별 눈·정수리·턱·발 자리(px)다. `Pics.tsx`의 `placePerson`이 이 값으로 「정수리~턱 = 1.19H」가 되게 줄이고 눈을 화면 자리에 맞춘다
