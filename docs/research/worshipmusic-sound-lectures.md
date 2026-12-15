# 예배음악매거진 음향 강좌 색인

2026-12-16 조사. 사용자가 릴스 주제를 정할 때 레퍼런스로 쓰라고 지정한 곳이다: http://www.worshipmusic.co.kr/category/lec/lec_sound

교회 음향을 다루는 월간 연재 96편이다(19쪽, 2014년 9월호~150호). 읽은 기사의 필자는 김건수이고, 자기 책 『찬양 예배를 위한 사운드 시스템 가이드북』의 쪽을 실은 글이 많다.

- 읽음: **19편** · 아직 안 읽음: **77편**
- 여기서 뽑은 주제 후보 5개는 `video/topics.json`에 있다(2026-12-16)

## 쓰는 법

1. 주제를 찾을 때 「아직 안 읽은 기사」에서 봉사자가 겪는 일에 가까운 제목부터 고른다. 목록을 다시 긁지 않는다. 151호부터만 첫 쪽에서 확인한다
2. 읽은 기사는 「읽은 기사」 표로 옮긴다(다루는 것, 쓰임, 겹치는 편)
3. 주제만 참고한다. 문장·그림·표를 옮기지 않는다. 사실·수치는 레슨이 기준이고, 다르면 레슨을 따른다
4. `topics.json` 레퍼런스는 `platform`을 `web`, `account`를 「예배음악매거진」으로 적는다

## 읽는 법

- `https`는 인증서가 자체 서명이라 열리지 않는다. `http` 주소만 된다. Aside에서는 오류 화면이 뜬다(2026-12-16, 두 번). 그래서 `curl`로 받는다. 로그인은 필요 없다
- 읽은 것 가운데 103호부터는 본문이 글자가 아니라 **화면 캡처 그림**이다. 기사 HTML에서 `wp-content/uploads/` 아래 `Screen-Shot` 그림(뒤의 `-696x380` 같은 크기 표시를 뗀 원본)을 스크래치 폴더에 받아 Read로 연다. 저장소에 넣지 않는다. 73호·92호는 글자로 되어 있다
- 조회수·댓글 같은 반응은 확인하지 않았다

## 읽은 기사

| 기사 | 다루는 것 | 쓰임 |
|---|---|---|
| [142호 올바른 게인 스테이지의 세팅](http://www.worshipmusic.co.kr/19328) | 믹서와 앰프의 게인 단계 맞추기 | 04·21편과 겹친다. 앰프 쪽은 전문가에게 맡기라고 한다 |
| [139호 예배 장소의 튜닝](http://www.worshipmusic.co.kr/19309) | 예배당 튜닝 장비: RTA, 측정 마이크, 그래픽 EQ | 업체에 맡기는 일이라 봉사자 할 일이 없다 |
| [138호 실전 대응 (2) – 문제 발생 및 해결 방법](http://www.worshipmusic.co.kr/18918) | 하울링, 안 들리는 자리, 앞은 크고 뒤는 작음, 모니터 요청 | 주제 `walk-the-room`. 비상용 전체 뮤트(뮤트 그룹)는 레슨 w6/01과 이어지는 후보감 |
| [137호 실전 대응 (1)- 실전 예제](http://www.worshipmusic.co.kr/18913) | 예배 중 대처 여덟 가지: 늦게 푼 뮤트, 예배 중 큰 변화 피하기, 무대 주시 | 주제 `late-unmute-fade-in`. 「소리가 안 난다고 페이더부터 올리지 말고 무대를 본다」도 후보감 |
| [136호 모니터 시스템의 운영](http://www.worshipmusic.co.kr/18908) | 모니터 믹스 나누기, 싱어마다 자기 소리를 키워 달라고 할 때 | 07·11편과 겹친다 |
| [131호 조화로운 믹싱](http://www.worshipmusic.co.kr/18631) | 싱어 여럿의 균형, 악기를 하나씩 더하는 순서, 예배 종류별 음압 | 주제 `solo-find-noisy-channel`·`walk-the-room`. 모니터를 메인보다 먼저 맞추는 순서는 레슨 w6/02(메인 다음 모니터)와 다르다. 레슨이 기준 |
| [129호 사운드 체크](http://www.worshipmusic.co.kr/18480) | 사운드 체크 도입, 모니터 전용 콘솔 | 할 일이 없다(도입부) |
| [123호 장비 운영의 보기 – 예배의 믹스](http://www.worshipmusic.co.kr/17894) | 스테레오와 모노, 한쪽 스피커로만 보낸 소리 | 주제 `pan-center-voice` |
| [121호 장비의 관리 – 마이크](http://www.worshipmusic.co.kr/17181) | 마이크 보관 | 할 일이 약하다 |
| [120호 장비의 관리 – 케이블](http://www.worshipmusic.co.kr/17174) | 켜고 끄는 순서, 케이블 감는 법, 양 끝 라벨, 고장 난 선 빼기 | 순서는 버린 `amp-power-order`와 겹친다. 케이블 감기는 그림으로 풀기 좋지만 레슨이 없다 |
| [113호 악기들의 마이크-어쿠스틱 기타](http://www.worshipmusic.co.kr/16035) | 통기타 마이크와 픽업, 통기타 하울링 | 통기타 하울링은 레슨이 없다 |
| [112호 악기들의 마이크-신디사이저, 전자피아노](http://www.worshipmusic.co.kr/16029) | 건반의 스테레오 출력과 모노 출력, DI 박스 | 19편과 일부 겹친다. 건반 선을 하나만 꽂을 때는 레슨이 없다 |
| [109호 보컬, 성가대 마이크 세팅](http://www.worshipmusic.co.kr/16013) | 보컬·성가대 마이크, 천장 마이크 | 성가대 마이크는 레슨이 없다 |
| [108호 목사님 마이크 세팅](http://www.worshipmusic.co.kr/16008) | 연설대 마이크, 마이크 두 대와 콤 필터 | 13편과 겹친다 |
| [105호 모니터 스피커 시스템 꾸미는 법](http://www.worshipmusic.co.kr/15982) | AUX 센드의 프리·포스트 | 07편과 겹친다 |
| [104호 장비의 배치와 무대 꾸미기- 스피커의 방향 설정](http://www.worshipmusic.co.kr/15974) | 스피커가 덮는 범위, 모니터 자리, 마이크 종류별로 덜 받는 방향 | 주제 `stay-behind-main-speaker`. 마이크 종류마다 모니터 놓을 자리가 다르다는 것은 레슨 본문에 없다(출처 주석에만 있다) |
| [103호 장비의 배치와 무대 꾸미기- 하우스 스피커의 배치](http://www.worshipmusic.co.kr/15965) | 메인 스피커 자리: 마이크보다 앞, 사람 키보다 높게, 쌓기와 매달기 | 주제 `stay-behind-main-speaker` |
| [92호 아웃보드(6)딜레이(Delay)](http://www.worshipmusic.co.kr/14582) | 딜레이의 손잡이와 템포 | 심화 레슨 03에 딜레이가 있다 |
| [73호 무선 마이크](http://www.worshipmusic.co.kr/12909) | 무선 마이크의 종류, UHF·VHF, 다이버시티 | 무선 마이크 점검 편은 사용자가 폐지했다(`wireless-mic-check`) |

## 아직 안 읽은 기사

제목만 봤다.

- [150호 디지털 스피커 매니지먼트 시스템](http://www.worshipmusic.co.kr/20059)
- [149호 디지털 시스템의 강점과 약점](http://www.worshipmusic.co.kr/19970)
- [148호 대표적인 디지털 라이브 콘솔 제조업체](http://www.worshipmusic.co.kr/19964)
- [147호 디지털 믹서를 사용한 사운드 시스템 운영의 장점](http://www.worshipmusic.co.kr/19559)
- [146호 디지털 믹서](http://www.worshipmusic.co.kr/19554)
- [145호 디지털 오디오의 레코딩과 재생](http://www.worshipmusic.co.kr/19550)
- [144호 아날로그와 디지털](http://www.worshipmusic.co.kr/19545)
- [143호 장비의 디지털화](http://www.worshipmusic.co.kr/19490)
- [141호 측정 방법](http://www.worshipmusic.co.kr/19321)
- [140호 핑크 노이즈(Pink Noise)](http://www.worshipmusic.co.kr/19315)
- [135호 케이스 3(Case Three) 연구 (3)](http://www.worshipmusic.co.kr/18904)
- [134호 케이스 3(Case Three) 연구 (2)](http://www.worshipmusic.co.kr/18898)
- [133호 케이스 3(Case Three) 연구 (1)](http://www.worshipmusic.co.kr/18819)
- [132호 케이스 2(Case Two) 연구](http://www.worshipmusic.co.kr/18638)
- [130호 케이스 1(Case One) 연구](http://www.worshipmusic.co.kr/18540)
- [128호 드럼에 컴프레서와 이큐 적용 (2)](http://www.worshipmusic.co.kr/17923)
- [127호 드럼에 컴프레서와 이큐 적용 (1)](http://www.worshipmusic.co.kr/17918)
- [126호 기타에 컴프레서와 이큐 적용](http://www.worshipmusic.co.kr/17911)
- [125호 보컬과 피아노에 컴프레서와 이큐 적용](http://www.worshipmusic.co.kr/17905)
- [124호 보컬과 악기에 컴프레서와 이큐 적용](http://www.worshipmusic.co.kr/17899)
- [122호 악기 보관 방법](http://www.worshipmusic.co.kr/17888)
- [119호 악기들의 마이크 – 드럼 (5)](http://www.worshipmusic.co.kr/17169)
- [118호 악기들의 마이크 – 드럼 (4)](http://www.worshipmusic.co.kr/17162)
- [117호 악기들의 마이크 – 드럼 (3)](http://www.worshipmusic.co.kr/17156)
- [116호 악기들의 마이크 – 드럼 (2)](http://www.worshipmusic.co.kr/17151)
- [115호 악기들의 마이크 – 드럼 (1)](http://www.worshipmusic.co.kr/17144)
- [114호 악기들의 마이크 – 베이스 기타](http://www.worshipmusic.co.kr/16040)
- [111호 악기들의 마이크- 피아노](http://www.worshipmusic.co.kr/16024)
- [110호 악기들의 마이크-스트링 편성](http://www.worshipmusic.co.kr/16019)
- [107호 설교자, 보컬과 악기들의 무대 배치 Tip](http://www.worshipmusic.co.kr/16004)
- [106호 설교자, 보컬과 악기들의 무대 배치](http://www.worshipmusic.co.kr/15988)
- [103호 찬양 음향팀에게 권장하는 다섯 가지 자질](http://www.worshipmusic.co.kr/15910)
- [102호 장비의 배치와 무대 꾸미기- 앰프의 배치와 스피커 케이블](http://www.worshipmusic.co.kr/15311)
- [101호 장비의 배치와 무대 꾸미기- 컨트롤 룸(엔지니어석)의 배치](http://www.worshipmusic.co.kr/15305)
- [100호 전기에 대한 이해와 문제 개선(3)](http://www.worshipmusic.co.kr/15298)
- [99호 전기에 대한 이해와 문제 개선(2)](http://www.worshipmusic.co.kr/15293)
- [98호 전기에 대한 이해와 문제 개선(1)](http://www.worshipmusic.co.kr/15286)
- [97호 예배 장소의 어쿠스틱 환경과 전기 문제 개선 (4)](http://www.worshipmusic.co.kr/14883)
- [96호 예배 장소의 어쿠스틱 환경과 전기 문제 개선 (3)](http://www.worshipmusic.co.kr/14879)
- [95호 예배 장소의 어쿠스틱 환경과 전기 문제 개선 (2)](http://www.worshipmusic.co.kr/14876)
- [94호 예배 장소의 어쿠스틱 환경과 전기 문제 개선 (1)](http://www.worshipmusic.co.kr/14873)
- [93호 사운드 시스템의 구성 Over View(전체 그림)](http://www.worshipmusic.co.kr/14587)
- [91호 아웃보드(5) 리버브(Reverb)](http://www.worshipmusic.co.kr/14576)
- [90호 아웃보드(4)](http://www.worshipmusic.co.kr/14388)
- [89호 아웃보드(3)](http://www.worshipmusic.co.kr/14379)
- [88호 아웃보드(2)](http://www.worshipmusic.co.kr/14162)
- [87호 아웃보드 (1)](http://www.worshipmusic.co.kr/14156)
- [86호 모니터 시스템(작은 공간일수록 더 필요한 것)](http://www.worshipmusic.co.kr/13976)
- [85호 규모에 따른 앰프와 스피커의 선택](http://www.worshipmusic.co.kr/13971)
- [84호 파워드 스피커 혹은 액티브 스피커 시스템 (Powered Speaker or Active...](http://www.worshipmusic.co.kr/13966)
- [83호 엠프와 스피커 (3)](http://www.worshipmusic.co.kr/13728)
- [82호 앰프와 스피커 (2)](http://www.worshipmusic.co.kr/13717)
- [81호 앰프와 스피커 (1)](http://www.worshipmusic.co.kr/13488)
- [80호 마스터 색션 (2)](http://www.worshipmusic.co.kr/13483)
- [79호 마스터 색션 (1)](http://www.worshipmusic.co.kr/13333)
- [76호 인풋 채널 스트립 2](http://www.worshipmusic.co.kr/13183)
- [75호 인풋 채널 스트립 1](http://www.worshipmusic.co.kr/13058)
- [74호 믹서](http://www.worshipmusic.co.kr/12995)
- [72호 마이크 케이블(XLR Cable)](http://www.worshipmusic.co.kr/12844)
- [71호 마이크 2](http://www.worshipmusic.co.kr/12734)
- [69호 마이크 1](http://www.worshipmusic.co.kr/12614)
- [68호 커뮤니케이션의 지혜 2](http://www.worshipmusic.co.kr/12438)
- [67호 커뮤니케이션의 지혜 1](http://www.worshipmusic.co.kr/12355)
- [66호 교회에서 엔지니어의 역할 2](http://www.worshipmusic.co.kr/12221)
- [65호 교회에서 엔지니어의 역할 1](http://www.worshipmusic.co.kr/12128)
- [64호 장비 파악](http://www.worshipmusic.co.kr/12018)
- [63호 찬양팀 구성 및 음악 취향 파악하기 2](http://www.worshipmusic.co.kr/11776)
- [62호 찬양팀 구성 및 음악 취향 파악하기](http://www.worshipmusic.co.kr/11547)
- [61호 예배 공간 파악하기](http://www.worshipmusic.co.kr/11445)
- [60호 교회가 추구하는 예배 형태 및 사운드 파악하기](http://www.worshipmusic.co.kr/11305)
- [59호 찬양 예배를 위한 사운드 시스템 가이드](http://www.worshipmusic.co.kr/11181)
- [14호 음량 2](http://www.worshipmusic.co.kr/5105)
- [12호 음량](http://www.worshipmusic.co.kr/4617)
- [2015년 1월 가청 주파수의 한계에 대하여와, 이러한 진동들이 음악적으로는 어떻게 적용...](http://www.worshipmusic.co.kr/4239)
- [11월 소리의 삼 요소: 첫 번째 음정(Pitch): 헤르즈 Hz](http://www.worshipmusic.co.kr/3653)
- [10월 소리란 무엇인가?](http://www.worshipmusic.co.kr/3201)
- [9월 시작하며 – 교회음향에 관해](http://www.worshipmusic.co.kr/2978)
