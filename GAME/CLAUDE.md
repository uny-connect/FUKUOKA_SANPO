# 일본 워홀 일기 (GAME/)
Phaser 3(CDN, 빌드 없음) 정적 웹게임: 실제 후쿠오카 지도(OSM)를 걸으며 명소 발견·쿠폰·동전 미니게임. UI는 ko/ja/en, 사용자에게는 한국어로 답한다.

## 명령
- 미리보기: `npx serve GAME -l 5173` (launch.json의 `game`). 쿠폰 서버(선택): `node GAME/server/server.js` (`game-server`, 8080). Windows라 python 없음.
- 지도 재생성: `node GAME/tools/build-map.js` → `src/data/map.js`를 덮어씀(손으로 고치지 말 것). 입력은 `tools/*.json`(OSM, ODbL — 화면의 © OpenStreetMap 표기 유지).
- 커밋·푸시: 사용자가 "커밋·푸시"라고 할 때만. 저장소 루트에서 `git add GAME && git commit`, 브랜치가 로컬 `master`·원격 `main`이라 `git push origin HEAD:main`. 배포 주소 https://uny-connect.github.io/FUKUOKA_SANPO/ (루트 `index.html`이 `GAME/`으로 넘김, 반영까지 1~2분).
- 화면 확인: http://localhost:5173/ 에서 `localStorage.clear(); location.reload()`로 새 시작, 이야기는 `Life.state().story` 값(`intro/garden/tutDone/idx/neighbor/school/open`)을 직접 바꿔 건너뛴다. 모바일은 `resize_window` 430x850 뒤 반드시 `preset: desktop` 복구, 끝나면 `localStorage.clear()`. 캐릭터·씬은 `GAME.scene.scenes.find(s=>s.player)`.
- 문법 검사: `node --check src/<파일>.js`. 테스트 코드는 없고, 브라우저(preview)에서 JS로 직접 확인한다.

## 구조
- `index.html` 스크립트 순서가 곧 의존 순서: spots → ads → storage → api → ui → farm → life → minigame → map → landmarks → WalkScene → main.
- `src/data/spots.js`: 명소(위경도→GEO 좌표, `FIX`로 수동 좌표/크기 고정(일러스트 관광 지도 PDF의 상대 위치를 참고하되 오호리 연못·강 같은 실제 지형은 못 옮김; 지도에서 가져온 아카렌가·리버레인·도초지·동식물원·도서관 포함, 도초지·도서관은 placeSpots가 물을 피해 밀어냄), `noArt`=그림 없는 명소(오호리 연못), `SECRETS`=숨은 곳(지금은 비어 있음)). `ads.js`: 쿠폰 가게(키=명소 id, `menus`→`id#m0` 동전 메뉴 쿠폰 자동 생성).
- 지도 지오메트리는 대부분 `tools/build-map.js` 안: 직선 격자 도로, 다리, 오호리 연못(`PARK`), 마리존 섬, `STRAY`(지울 샛강), 자투리 정리(막다른 짧은 샛강 `STUB_*`, 작은·가는 연못 `LAKE_MIN`/`LAKE_MIN_WIDTH`), `bulge`(하카타강 확장), 막다른 꼬리 정리(격자 도로 끝이 다른 도로와 안 만나면 마지막 교차점까지 자름), 오호리 연못 가운데 정자 섬(`PK.islands`, 들어갈 수 없음), 마리존 플랫폼(`MZ`)과 부두.
- `storage.js`(`Store`, localStorage `fukuoka8bit.v1`): 쿠폰은 "누구나 사용"(사용 완료 없음, 기간은 가게 설정 `until`/`validDays`), 동전·하루 한도(`DAILY_CAP`=100)·숨은 곳. (현지 GPS 방문 인증·배지는 없앴다.) 쿠폰 서버는 `api.js`의 `USE_COUPON_SERVER=false`로 꺼 둠.
- 워홀 일기(`life.js`, `window.Life`): HUD 🧳 버튼 하나가 허브 모달(탭: 이번 주/텃밭/내 정보)을 연다. 실제 하루 = 게임 1주(하루 한 번만 시작; 일정 3칸이 `SLOT_MS`=4시간씩 실제 시간으로 차례 진행되고 `settle()`이 지난 칸을 처리한다, 접속 안 해도 진행. `Life.activity()`가 지금 활동을 알려 지도 위 캐릭터 말풍선(`actBub`)과 허브 카드를 움직인다), 한 해 52주, 마지막 주 뒤 연말 엔딩(칭호·결산 보너스) 후 N년차로 계속(끝나지 않음). 능력치 jp/sta/svc/chm + 피로·향수병, 일정 3칸(수업·알바 5종=미니게임 연결·휴식·관광), 4주마다 이벤트(`EVENTS`), 워홀 수입 하루 한도 `LIFE_CAP`=60(농장·미니게임 한도와 별개). 농장과 연결: 수확물이 창고로 쌓여 휴식 때 먹음(`onHarvest`), 체력→물주기 할인·접객→수확값(`perk`), 일본어 능력치로 씨앗 해금(`Farm` 의 `isOpen`). 저장 `Store.get().life`. 이야기(`life.story`; 소식은 편지가 아니라 휴대폰 문자 말풍선(`.lLetter`)으로 보여 준다): 명소는 처음엔 잠겨 있고(이름표·물음표·상호작용·쿠폰 모두 막힘 — `Life.isOpen`), 서문(도착 → 부동산 중개인 → 집주인 편지)이 끝나면 공항 한 곳만 열리고, 공항을 다녀오면 하카타역 문자 → 다녀오면 이웃 주민 문자(학원 권유)+학원 문자 순으로 하나씩 이어지며, 학원 문자가 오면 일본어 학원 편지(`school`)가 와서 편의점 알바 등 알바가 해금된다(`story.jobs`; 그 전엔 수입이 없다. 편의점=`crane` 인형 미니게임), 가 보지 않은 열린 곳이 📍 핀·화면 아래 목표 표시(`#quest`)로 가리켜진다. 그 둘을 다 가 보면 게임 시간 2주(`GAP`)마다 편지가 한 통씩 와서 `CHAIN` 순서로 한 곳씩 열린다(22곳 × 2주 = 첫 해 안에 전부; 장소별 사연은 `STORY`, 없는 곳은 `SENDERS` 공통 문장), 예전 저장은 서문을 건너뛰고 이미 다녀온 곳을 열린 채로 이어간다.
- 점포 잠금: 쿠폰 가게·특별 점포(`lockShops`)는 그 명소를 **발견(방문, `Store.has`)**해야 제 그림으로 색칠되고 쿠폰 이름표·쿠폰 받기가 열린다(열려만 있어서는 빈 점포 모양 `randomShop`의 회색, `refreshLabels`).
- 안내(튜토리얼)는 글이 아니라 눌러야 할 곳만 밝게 비추는 막: `life.js`의 `tutGuide()`(250ms 반복, `#tutLay`)가 텃밭(심기→💧→수확, `story.tut`/`tutHtml`의 숨은 `.lTut` 표시)과 일정(`story.pt` 1~3=칸 순서대로, 4=시작) 단계를 골라 비춘다. 일정은 학원 안내(`splan`)가 `story.plan`을 열기 전까지 잠겨 있고, 시작 일정은 수업·관광·휴식이라 칸마다 한 번씩 누르면 편의점·수업·관광이 된다.
- 미션의 `play`(미니게임)는 미니게임이 하나라도 열린 뒤에만 뽑힌다(`misAvail`). 주변 상호작용은 위쪽 가운데 `#hint` 버튼을 눌러 한다(E 원형 버튼 없음, 키보드 E·스페이스는 유지).
- 처음 이야기 순서: 서문(도착 컷신·중개인 문자) → 공항 방문 → 집주인 문자(옥상 텃밭, 공짜 딸기 모종 2개 `farm.free`) + 텃밭 튜토리얼(`story.tut`: 심기·물주기, `Life.onFarm`) → 끝나면 하카타역 문자 → 이웃 주민 → 학원(알바 해금). 하카타역 고양이·캐널시티 인형 입구는 `story.unlock`(cats는 학원 안내 직후, crane은 3주 이후 문자)로 열린다(`Life.gameOpen`). 모달의 닫기 버튼은 없다(바깥을 누르거나 손잡이/창을 아래로 밀어 닫음, ui.js initSheetDrag). 무료 딸기 모종은 1분 8초(`p.mn`=68/60분)·그 밭의 첫 물주기 한 번 공짜(`p.fw`), 산 딸기는 15분. 문자 머리글은 도트 아바타+이름만(제목 없음), 글은 짧게. 이모지 웹폰트(Noto Color Emoji)는 모바일에서 비므로 쓰지 말고 시스템 이모지 또는 도트 그림을 쓴다.
- 배경 음악(`bgm.js`, `window.BGM`): 파일 없이 WebAudio로 만든 잔잔한 오르골풍 8마디 반복곡(72BPM, Cmaj7-Am7-Fmaj7-G6). 🔊 버튼(`Store.sound`)과 `UI.refresh`가 `BGM.sync()`를 불러 켜고 끄며, 첫 터치에서 시작하고 탭이 가려지면 멈춘다. 곡은 `BARS`에서 고친다.
- 캐릭터 꾸미기(`costume.js`, `window.Costume`): 모자·옷 목록(`ITEMS`, 계절 `s` 0봄~3겨울/-1 사계절)과 구매·착용. 계절은 게임 속 달 기준(12~2 겨울). 그림은 `WalkScene.makeHero()`가 `Costume.look()`으로 그리며, 바뀌면 같은 텍스처 캔버스를 지우고 다시 그려 걷기 애니메이션이 유지된다. UI는 life.js의 '꾸미기' 탭(`dressHtml`), 저장은 `Store.get().cos`. 미션 탭은 오늘/이번 주/이번 달 하위 탭(`misTab`).
- 컷신(`cutscene.js`, `window.Cutscene`): 160x90 캔버스에 코드로 그린 도트 장면 `SC`(주인공은 Phaser 텍스처 `hero_*`를 2배로 그림) + 타자기 대사. 월간 이벤트 12종(`EVT`, `EVENTS`와 같은 순서)은 새로 뜰 때(`ev.seen`), 연말 결산(`newyear`)·도착(`arrive`)·학원 등록(`school`)은 스토리 장면으로 `life.js`가 부른다. 새 이벤트를 추가하면 `EVT`에도 같은 번호로 장면을 넣을 것.
- 미션(`life.js`의 `MISS`): 허브 '미션' 탭. 일일·주간(월요일 기준)·월간(1일 기준) 각 3개를 실제 날짜로 뽑고(`misSync`), `track(ev,n)`이 진행도를 올린다(play·earn은 `Store.addCoins`를 감싸 센다, harvest·visit·week·class·job은 직접 호출). 완료 후 '받기'를 눌러 보상(하루 한도 밖 `addCoins(...,'mission',true)`), 셋 다 받으면 보너스. 보상 수치는 `MISS` 표에서 조정. 지도 저작자 표기(`#attrib`)는 ⓘ로 접혀 있고 눌러서 펼친다(ODbL 표기는 유지).
- 농장(`farm.js`, `window.Farm`): 허브의 텃밭 탭(`Farm.html(true)`/`Farm.handle`; Life가 없으면 단독 모달). 작물 5종(`CROPS`, 시간당 이익을 약 40으로 맞춤: 딸기 15분 5→15, 매실 30분 10→30, 명란 2h 20→100, 야메차 6h 40→280, 면 12h 70→550)이 실제 시간으로 자람(심은 시각 `t0` 기준, 접속 안 해도 진행), 물주기는 동전을 내고 작물마다 정해진 분(`wm`, 비용 `wc`)만큼 남은 시간을 줄임(횟수 제한 없음, `p.cut`에 누적), 수확 수입 하루 한도 `DAILY_CAP`=400(미니게임 한도와 별개), 밭 2→8칸 구매, 첫 수확 보너스·일일 임무. 상태는 `Store.get().farm`.
- 미니게임(`minigame.js`: Fishing/Crane/Cats)은 공통 오버레이 `#fish`/`#fishCv`와 `window.MINIGAME_OPEN`을 쓰고 `state()`를 노출한다. 입구는 `ui.js`의 `GAMES` 표(마리존 낚시, 캐널시티 인형, 하카타역 고양이, 헤이와다이 허들 `Hurdle`, 동식물원 동물 목욕 `Wash`).

## 함정
- 패치 스크립트는 파일마다 바로 저장하므로 중간에 실패하면 앞 파일은 이미 바뀐 상태다 → 재실행 전 `git diff --stat`과 `node --check`로 확인하고 이미 적용된 교체는 빼라. 일본어 문구는 전각 괄호(`（ ）`)를 쓴다.
- 파일 수정: 셸에서 `node -e`/heredoc에 따옴표가 섞이면 깨진다 → `tools/_pN.js`를 Write로 만들고 실행 후 삭제. 교체는 `must(s, 옛, 새)`처럼 정확 일치를 검사.
- 랜드마크 그림(`landmarks.js`): 좌표는 정수(`roundGfx`), 가장자리는 `crisp()`가 정리. 그림이 `EXTRA[종류]` 높이를 넘으면 위쪽이 잘린다. 이름표는 실제 그려진 높이에 붙는다.
- 지도 그림(`drawMap`): 바탕(`g`: 땅·강·도로·다리)은 2배 해상도 조각 8장(`basemap_x_y`, LINEAR)이고, 축소(zoom<1) 때만 1배 한 장(`basemap`)으로 바뀐다. 나무·벤치·가로등·정자는 `gp` → 1배 `mapprops`(도트). `generateTexture`는 그래픽의 위치를 무시하므로 조각은 `translateCanvas` + `commandBuffer` 복사로 만든다. 소품은 `gp`, 바탕은 `g`에 그릴 것.
- 점포(`landmarks.js`): 쿠폰 가게 3곳은 손그림 `SHOP.ramen/mochi/cafe`, 나카스(`special tower`: 등롱 라멘 빌딩)·하카타(`special kiosk`: 크루아상 가판, `burger`: 숯불 햄버그 가게)·텐진(`maguro`: 검은 벽돌 해산물덮밥집)에는 사진을 보고 그린 특별 점포가 있고(상호·로고 없이 일반 문구), 나카스 명소는 포장마차 2대(`yatai(scene, n)`, 4가지 변형, 일본어 간판·노렌)로 그려지고, 나머지 빈 점포는 `randomShop(n)`이 업종 14종(`CATS`)×변형 5개로 만든 일본식 가게다. 텍스처는 3배 해상도(LINEAR)로 구워 `SHOP_SCALE`(1/3)로 줄여 쓰고, 간판 글씨는 `bake()`가 캔버스에 직접 쓴다(Noto Sans JP). 다리는 `drawMap`에서 길 방향 직사각형으로 하나씩 그린다.
- 배치: `placeSpots`가 물·도로·다른 명소를 피해 옮긴다(`overlapsSpots`는 솟은 높이까지 계산). 위치를 못 박으려면 `FIX`. 빈 점포는 `layoutSlots`에서 y<650, y>1250, 오호리 공원 구간을 제외.
- 도달성 검사는 `walls`를 4px 격자로 막고 BFS(여유 5px, 건물 가장자리 26px 이내 접근만 인정). 강 건너편을 인정하면 오탐이 난다.
- 스크린샷용: 안개 `RenderTexture(3900폭)`를 숨기고 `#hud`를 감춘다. 임시로 그린 디버그 표시는 새로고침하면 사라진다. 시험 뒤 `localStorage.clear()`.
- 콘솔의 `Cannot access 'col'` 오류는 예전 줄 번호의 낡은 기록이면 무시.
- 배포: GitHub Pages에는 `index.html`, `style.css`, `src/`만. `server/`, `tools/`, `admin.html`, `DEPLOY.md`, `deploy.ps1`은 `.gitignore`로 제외(가게 코드 PIN 포함). `deploy.ps1`은 `powershell -ExecutionPolicy Bypass -File`로 실행.
- 동전·보상 수치(`ads.js` 가격, `minigame.js` 보상, `storage.js` 한도·환영 20)는 기기 저장소라 조작 가능 — 실제 가게 비용과 연결하려면 서버 필요.
