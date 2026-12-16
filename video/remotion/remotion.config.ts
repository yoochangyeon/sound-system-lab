import {Config} from '@remotion/cli/config';

Config.setEntryPoint('./src/index.ts');
// 인스타그램 권장값(스킬 video-render 7단계). 색 공간 표기는 기본으로 빠지므로 적어 준다
Config.setVideoBitrate('16M');
Config.setColorSpace('bt709');
// 화면은 GPU(angle), 압축은 맥의 영상 칩에 맡긴다. CPU 일이 약 1/3로 줄고 화질은 같다(2026-12-16 19·22·23편 비교, 스킬 video-render 7단계)
Config.setChromiumOpenGlRenderer('angle');
Config.setHardwareAcceleration('if-possible');
