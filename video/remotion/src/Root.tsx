import React from 'react';
import {Composition, Still} from 'remotion';
import {Cover as Cover01v2} from './episodes/01-hz-eq-numbers-v2/Cover';
import {Episode as Episode01v2, SCRIPT as SCRIPT01v2} from './episodes/01-hz-eq-numbers-v2/Episode';
import {Cover as Cover04} from './episodes/04-gain-before-fader/Cover';
import {Episode as Episode04, SCRIPT as SCRIPT04} from './episodes/04-gain-before-fader/Episode';
import {Cover as Cover06} from './episodes/06-feedback-loop/Cover';
import {Episode as Episode06, SCRIPT as SCRIPT06} from './episodes/06-feedback-loop/Episode';
import {Cover as Cover07} from './episodes/07-monitor-pre-fader/Cover';
import {Episode as Episode07, SCRIPT as SCRIPT07} from './episodes/07-monitor-pre-fader/Episode';
import {Cover as Cover08v2} from './episodes/08-snare-polarity-v2/Cover';
import {Episode as Episode08v2, SCRIPT as SCRIPT08v2} from './episodes/08-snare-polarity-v2/Episode';
import {Cover as Cover09} from './episodes/09-mic-grip/Cover';
import {Episode as Episode09, SCRIPT as SCRIPT09} from './episodes/09-mic-grip/Episode';
import {Cover as Cover10} from './episodes/10-livestream-headphone-check/Cover';
import {Episode as Episode10, SCRIPT as SCRIPT10} from './episodes/10-livestream-headphone-check/Episode';
import {Cover as Cover11} from './episodes/11-masking-turn-down/Cover';
import {Episode as Episode11, SCRIPT as SCRIPT11} from './episodes/11-masking-turn-down/Episode';
import {Cover as Cover12} from './episodes/12-dca-keep-balance/Cover';
import {Episode as Episode12, SCRIPT as SCRIPT12} from './episodes/12-dca-keep-balance/Episode';
import {Cover as Cover13} from './episodes/13-two-mics-comb-filter/Cover';
import {Episode as Episode13, SCRIPT as SCRIPT13} from './episodes/13-two-mics-comb-filter/Episode';
import {Cover as Cover14} from './episodes/14-compressor-gr-meter/Cover';
import {Episode as Episode14, SCRIPT as SCRIPT14} from './episodes/14-compressor-gr-meter/Episode';
import {Cover as Cover15} from './episodes/15-phantom-power-48v/Cover';
import {Episode as Episode15, SCRIPT as SCRIPT15} from './episodes/15-phantom-power-48v/Episode';
import {Cover as Cover16} from './episodes/16-voice-eq-bands/Cover';
import {Episode as Episode16, SCRIPT as SCRIPT16} from './episodes/16-voice-eq-bands/Episode';
import {Cover as Cover17} from './episodes/17-camera-headroom-lookroom/Cover';
import {Episode as Episode17, SCRIPT as SCRIPT17} from './episodes/17-camera-headroom-lookroom/Episode';
import {Cover as Cover18} from './episodes/18-noise-gate/Cover';
import {Cover as Cover20} from './episodes/20-reverb-pre-delay/Cover';
import {Episode as Episode20, SCRIPT as SCRIPT20} from './episodes/20-reverb-pre-delay/Episode';
import {Cover as Cover19} from './episodes/19-di-box/Cover';
import {Episode as Episode19, SCRIPT as SCRIPT19} from './episodes/19-di-box/Episode';
import {Cover as Cover21} from './episodes/21-rehearsal-gain/Cover';
import {Episode as Episode21, SCRIPT as SCRIPT21} from './episodes/21-rehearsal-gain/Episode';
import {Cover as Cover22} from './episodes/22-jack-vs-xlr/Cover';
import {Episode as Episode22, SCRIPT as SCRIPT22} from './episodes/22-jack-vs-xlr/Episode';
import {Cover as Cover23} from './episodes/23-five-sunday-tips/Cover';
import {Episode as Episode23, SCRIPT as SCRIPT23} from './episodes/23-five-sunday-tips/Episode';
import {Cover as Cover24} from './episodes/24-deesser-ss-sound/Cover';
import {Episode as Episode24, SCRIPT as SCRIPT24} from './episodes/24-deesser-ss-sound/Episode';
import {Episode as Episode18, SCRIPT as SCRIPT18} from './episodes/18-noise-gate/Episode';
import {Cover as Cover25} from './episodes/25-gate-expander-word-ends/Cover';
import {Episode as Episode25, SCRIPT as SCRIPT25} from './episodes/25-gate-expander-word-ends/Episode';
import {Cover as Cover26} from './episodes/26-ring-out-narrow-cut/Cover';
import {Episode as Episode26, SCRIPT as SCRIPT26} from './episodes/26-ring-out-narrow-cut/Episode';
import {Cover as Cover27} from './episodes/27-edrum-module-outputs/Cover';
import {Episode as Episode27, SCRIPT as SCRIPT27} from './episodes/27-edrum-module-outputs/Episode';
import {Cover as Cover28} from './episodes/28-audience-absorption/Cover';
import {Episode as Episode28, SCRIPT as SCRIPT28} from './episodes/28-audience-absorption/Episode';
import {FPS, timeScenes} from './shared/timing';

// 편마다 영상(<편 id>)과 커버(<편 id>-cover)를 한 줄씩 건다.
// 영상 길이는 timeScenes가 나레이션 길이로 정한다(durationInFrames 1은 자리만 채운 값)
export const Root: React.FC = () => (
  <>
    <Composition id="01-hz-eq-numbers-v2" component={Episode01v2} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT01v2, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="01-hz-eq-numbers-v2-cover" component={Cover01v2} width={1080} height={1920} />
    <Composition id="04-gain-before-fader" component={Episode04} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT04, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="04-gain-before-fader-cover" component={Cover04} width={1080} height={1920} />
    <Composition id="06-feedback-loop" component={Episode06} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT06, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="06-feedback-loop-cover" component={Cover06} width={1080} height={1920} />
    <Composition id="07-monitor-pre-fader" component={Episode07} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT07, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="07-monitor-pre-fader-cover" component={Cover07} width={1080} height={1920} />
    <Composition id="08-snare-polarity-v2" component={Episode08v2} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT08v2, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="08-snare-polarity-v2-cover" component={Cover08v2} width={1080} height={1920} />
    <Composition id="09-mic-grip" component={Episode09} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT09, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="09-mic-grip-cover" component={Cover09} width={1080} height={1920} />
    <Composition id="10-livestream-headphone-check" component={Episode10} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT10, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="10-livestream-headphone-check-cover" component={Cover10} width={1080} height={1920} />
    <Composition id="11-masking-turn-down" component={Episode11} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT11, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="11-masking-turn-down-cover" component={Cover11} width={1080} height={1920} />
    <Composition id="12-dca-keep-balance" component={Episode12} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT12, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="12-dca-keep-balance-cover" component={Cover12} width={1080} height={1920} />
    <Composition id="13-two-mics-comb-filter" component={Episode13} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT13, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="13-two-mics-comb-filter-cover" component={Cover13} width={1080} height={1920} />
    <Composition id="14-compressor-gr-meter" component={Episode14} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT14, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="14-compressor-gr-meter-cover" component={Cover14} width={1080} height={1920} />
    <Composition id="15-phantom-power-48v" component={Episode15} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT15, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="15-phantom-power-48v-cover" component={Cover15} width={1080} height={1920} />
    <Composition id="16-voice-eq-bands" component={Episode16} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT16, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="16-voice-eq-bands-cover" component={Cover16} width={1080} height={1920} />
    <Composition id="17-camera-headroom-lookroom" component={Episode17} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT17, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="17-camera-headroom-lookroom-cover" component={Cover17} width={1080} height={1920} />
    <Composition id="18-noise-gate" component={Episode18} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT18, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="18-noise-gate-cover" component={Cover18} width={1080} height={1920} />
    <Composition id="20-reverb-pre-delay" component={Episode20} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT20, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="20-reverb-pre-delay-cover" component={Cover20} width={1080} height={1920} />
    <Composition id="19-di-box" component={Episode19} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT19, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="19-di-box-cover" component={Cover19} width={1080} height={1920} />
    <Composition id="21-rehearsal-gain" component={Episode21} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT21, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="21-rehearsal-gain-cover" component={Cover21} width={1080} height={1920} />
    <Composition id="22-jack-vs-xlr" component={Episode22} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT22, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="22-jack-vs-xlr-cover" component={Cover22} width={1080} height={1920} />
    <Composition id="23-five-sunday-tips" component={Episode23} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT23, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="23-five-sunday-tips-cover" component={Cover23} width={1080} height={1920} />
    <Composition id="24-deesser-ss-sound" component={Episode24} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT24, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="24-deesser-ss-sound-cover" component={Cover24} width={1080} height={1920} />
    <Composition id="25-gate-expander-word-ends" component={Episode25} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT25, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="25-gate-expander-word-ends-cover" component={Cover25} width={1080} height={1920} />
    <Composition id="26-ring-out-narrow-cut" component={Episode26} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT26, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="26-ring-out-narrow-cut-cover" component={Cover26} width={1080} height={1920} />
    <Composition id="27-edrum-module-outputs" component={Episode27} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT27, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="27-edrum-module-outputs-cover" component={Cover27} width={1080} height={1920} />
    <Composition id="28-audience-absorption" component={Episode28} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{script: SCRIPT28, scenes: []}} calculateMetadata={timeScenes} />
    <Still id="28-audience-absorption-cover" component={Cover28} width={1080} height={1920} />
  </>
);
