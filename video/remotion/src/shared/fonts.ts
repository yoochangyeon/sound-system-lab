import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

// video/shared/theme.css의 @font-face와 같은 값. 폰트가 올 때까지 렌더를 멈추고, 못 받으면 렌더를 멈춘다(대체 글꼴로 찍히지 않게)
export const FONT = 'Pretendard Variable';
const handle = delayRender(`폰트 ${FONT}`);
const face = new FontFace(FONT, `url('${staticFile('shared/fonts/PretendardVariable.woff2')}') format('woff2')`, {weight: '45 920', display: 'block'});
face
  .load()
  .then(() => {
    document.fonts.add(face);
    continueRender(handle);
  })
  .catch((err) => cancelRender(err));
