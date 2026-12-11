// 3장 실전 퀴즈. 쉬운 믹서와 3장 레슨 원고를 기준으로 한다.
import type { Quiz } from './types';

const M1 = 'w3/01-channel-strip';

export const MIXER: Quiz[] = [
  // ---------- 1. 믹서 둘러보기 ----------
  {
    id: 'tour-first-look',
    lesson: M1,
    level: 1,
    title: '처음 보는 콘솔 앞에서',
    scene: '다른 교회 수련회에 지원을 갔다. 콘솔 회사도 화면도 낯설다. 보컬 EQ를 손봐 달라는 부탁을 받았다.',
    steps: [
      {
        prompt: 'EQ 손잡이를 돌리기 전에 먼저 확인할 것은?',
        options: [
          { text: '메인 페이더 위치', feedback: '메인은 EQ와 관계없다.' },
          { text: '지금 어느 채널이 선택되어 있는지', correct: true, feedback: '디지털 믹서는 선택한 채널을 따라 화면의 손잡이가 바뀐다. 엉뚱한 채널을 만질 수 있다.' },
          { text: '모니터 GEQ', feedback: '보컬 채널 EQ와는 다른 곳이다.' },
        ],
        clue: '손대기 전에 선택된 채널부터',
      },
    ],
    takeaway: '처음 보는 믹서는 "지금 선택된 채널"부터 찾는다.',
  },
  {
    id: 'tour-guitar-silent',
    lesson: M1,
    level: 2,
    title: '미터는 움직이는데 기타가 안 들린다',
    scene: '일렉 기타 채널 미터는 연주에 맞춰 움직인다. 그런데 회중석 스피커에서는 기타 소리가 안 들린다.',
    steps: [
      {
        prompt: '채널 줄에서 무엇을 볼까?',
        options: [
          { text: '끄기(뮤트)와 메인 보내기', correct: true, feedback: '신호는 채널까지 왔다. 채널 줄의 끄기 → 메인 → 페이더 순서로 훑는다.' },
          { text: '입력 연결', feedback: '미터가 움직이니 입력은 들어오고 있다.' },
          { text: '모니터로 보내는 양', feedback: '회중석(메인) 문제다. 모니터는 다른 갈래다.' },
        ],
        clue: '미터는 움직임 → 채널 줄(끄기·메인·페이더)',
      },
      {
        prompt: '메인 보내기를 켜서 회중석은 해결됐다. 그런데 밴드 모니터(모니터 2)에서만 기타가 안 들린다고 한다.',
        options: [
          { text: '기타 채널 상세의 모니터 탭에서 모니터 2로 보내는 양', correct: true, feedback: '모니터마다 보내는 양이 따로 있다.' },
          { text: '메인 페이더', feedback: '메인 페이더는 회중석 소리다. 모니터 2로 가는 양은 채널마다 따로 정한다.' },
          { text: '모니터 2의 GEQ를 평평하게', feedback: 'GEQ는 이미 나가는 소리를 다듬는다. 기타가 아예 안 가는 문제와 다르다.' },
        ],
        clue: '모니터 2 → 그 채널의 모니터 2 보내는 양',
      },
    ],
    takeaway: '회중석은 메인 갈래, 무대는 모니터 갈래. 각각 따로 확인한다.',
  },
  {
    id: 'tour-escape-sends',
    lesson: M1,
    level: 3,
    title: '이상하게 움직이는 페이더',
    scene: '다른 교회 콘솔에서 보컬 페이더를 올렸는데 회중석 소리는 그대로다. 대신 무대 위 인도자가 "모니터가 갑자기 커졌어요!"라고 한다.',
    steps: [
      {
        prompt: '콘솔을 살펴본다.',
        inspect: [
          { label: '화면 위쪽 표시', reading: '"Sends on Faders: 모니터 1"' },
          { label: '메인 미터', reading: '페이더를 올려도 그대로다' },
          { label: '무대 웨지', reading: '페이더를 올릴 때마다 커진다' },
        ],
        options: [
          { text: '페이더가 지금 모니터 1로 보내는 양을 조절하는 모드다', correct: true, feedback: 'Sends on Faders는 페이더를 "각 채널이 이 모니터로 보내는 양"으로 바꾸는 기능이다.' },
          { text: '보컬 채널의 메인 보내기가 꺼져 있다', feedback: '그렇다면 모니터가 커질 이유가 없다. 화면 표시가 결정적 단서다.' },
          { text: '콘솔이 고장 났다', feedback: '정상 기능이다. 모드가 바뀌어 있을 뿐이다.' },
        ],
        clue: '화면 표시 → Sends on Faders 모드',
      },
      {
        prompt: '어떻게 되돌릴까?',
        options: [
          { text: '모드를 끄고 채널 페이더(메인) 보기로 돌아간 뒤, 올려 버린 모니터 1 보내는 양을 원래대로 맞춘다', correct: true, feedback: '모드를 되돌리고, 그사이 바뀐 모니터 크기도 정리한다.' },
          { text: '메인 페이더를 올린다', feedback: '모든 채널이 커질 뿐, 모드는 그대로다.' },
          { text: '모니터 1을 끈다', feedback: '인도자가 자기 소리를 못 듣는다.' },
        ],
        clue: '채널 페이더 모드로 돌아가고 모니터 1 보내는 양 정리',
      },
      {
        prompt: '다음에 처음 보는 콘솔에서 페이더를 만지기 전에 할 일은?',
        options: [
          { text: '모든 페이더를 0 dB에 맞춘다', feedback: '다른 봉사자의 믹스를 지워 버린다.' },
          { text: '화면 모드(지금 페이더가 무엇을 조절하는지)와 선택된 채널을 확인한다', correct: true, feedback: '페이더가 이상하게 움직이면 모드부터 본다.' },
          { text: '전원을 껐다 켠다', feedback: '예배 중에는 위험하고, 원인을 모르는 채로 남는다.' },
        ],
        clue: '처음 보는 콘솔: 모드와 선택 채널부터',
      },
    ],
    takeaway: '페이더가 이상하면 "지금 페이더가 무엇을 움직이는가"부터 본다.',
  },
];
