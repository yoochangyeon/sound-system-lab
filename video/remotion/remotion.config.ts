import {Config} from '@remotion/cli/config';

Config.setEntryPoint('./src/index.ts');
// 인스타그램 권장값(video/CLAUDE.md 「렌더」). 색 공간 표기는 기본으로 빠지므로 적어 준다
Config.setVideoBitrate('16M');
Config.setColorSpace('bt709');
