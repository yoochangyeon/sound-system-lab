import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';
import {staticFile} from 'remotion';

export const FPS = 30;
// 장면 길이 = LEAD + 나레이션 + (시험음이 있으면 TONE_GAP + 시험음) + TAIL. 프레임으로 올림한다
const LEAD = 0.25;
const TAIL = 0.35;
const TONE_GAP = 0.2;

/** 장면 하나. 나레이션이 없는 장면(끝 화면)은 length(초)로 길이를 준다. 파일 경로는 public/ 기준 */
export type SceneSpec = {id: string; voice?: string; tone?: string; toneVolume?: number; length?: number};
/** 프레임 단위 시간표. from·voiceFrom·toneFrom은 영상 처음부터 센다 */
export type SceneTime = SceneSpec & {from: number; frames: number; voiceFrom: number; toneFrom: number};
export type TimedProps = {script: SceneSpec[]; scenes: SceneTime[]};

/** 소리 파일 길이(초) */
export const seconds = (file: string) => new Input({formats: ALL_FORMATS, source: new UrlSource(staticFile(file))}).computeDuration();

/** <Composition calculateMetadata>에 건다. 나레이션·시험음 길이를 재서 장면 시간표와 전체 길이를 정한다 */
export const timeScenes = async <T extends TimedProps>({props}: {props: T}) => {
  const scenes: SceneTime[] = [];
  let from = 0;
  for (const sc of props.script) {
    const voiceSec = sc.voice ? await seconds(sc.voice) : 0;
    const toneSec = sc.tone ? TONE_GAP + (await seconds(sc.tone)) : 0;
    const frames = Math.ceil((sc.length ?? LEAD + voiceSec + toneSec + TAIL) * FPS);
    const voiceFrom = from + Math.round(LEAD * FPS);
    scenes.push({...sc, from, frames, voiceFrom, toneFrom: voiceFrom + Math.round((voiceSec + TONE_GAP) * FPS)});
    from += frames;
  }
  console.log('시간표(초)', scenes.map((s) => `${s.id} ${(s.from / FPS).toFixed(2)}+${(s.frames / FPS).toFixed(2)}`).join(' · '));
  return {durationInFrames: from, props: {...props, scenes}};
};
