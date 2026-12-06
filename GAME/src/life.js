// 후쿠오카 워홀 일기: 일본에 워킹홀리데이로 온 한국인을 키우는 육성 게임(프린세스 메이커 풍).
// 실제 하루 = 게임 1주. 접속해서 그 주의 일정 3칸을 고르면 능력치·동전·이벤트가 진행된다. 농장(텃밭)은 이 허브 안의 한 탭이다.
// 한 해는 52주. 마지막 주 뒤 연말 엔딩(칭호·결산)이 나오고 "N년차"로 이어진다 — 끝나지 않고, 동전은 항상 쓸 수 있다.
// 저장: Store.get().life = { year, week, stats:{jp,sta,svc,chm}, fat, hs, lastDay, plan[3], pantry:{작물:개수}, endings[], ev, last, end, daily }
window.Life = (function () {
  const LIFE_CAP = 60, SLOTS = 3, WEEKS = 52, END_BONUS = 25;
  const $ = (id) => document.getElementById(id);
  const lang = () => Store.get().lang || 'ko';
  const today = () => new Date().toISOString().slice(0, 10);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const tr = (o) => (o && (o[lang()] || o.ko)) || '';

  const STAT = { jp: { e: '🗣', n: { ko: '일본어', ja: '日本語', en: 'Japanese' } }, sta: { e: '💪', n: { ko: '체력', ja: '体力', en: 'Stamina' } }, svc: { e: '🤝', n: { ko: '접객', ja: '接客', en: 'Service' } }, chm: { e: '✨', n: { ko: '매력', ja: '魅力', en: 'Charm' } },
    fat: { e: '😮‍💨', n: { ko: '피로', ja: '疲れ', en: 'Fatigue' } }, hs: { e: '🏠', n: { ko: '향수병', ja: 'ホームシック', en: 'Homesick' } } };
  const JOBS = [
    { id: 'fishing', e: '🎣', base: 6, need: { jp: 8 }, gain: { sta: 2 }, n: { ko: '어시장 알바', ja: '魚市場バイト', en: 'Fish market' }, g: () => Fishing },
    { id: 'cats', e: '🐱', base: 7, need: { jp: 10 }, gain: { jp: 2 }, n: { ko: '역 안내 알바', ja: '駅案内バイト', en: 'Station guide' }, g: () => Cats },
    { id: 'crane', e: '🏪', base: 7, need: {}, gain: { svc: 3 }, n: { ko: '편의점 알바', ja: 'コンビニバイト', en: 'Convenience store' }, g: () => Crane },
    { id: 'wash', e: '🛁', base: 10, need: { chm: 12 }, gain: { svc: 2, chm: 1 }, n: { ko: '동물원 알바', ja: '動物園バイト', en: 'Zoo keeper' }, g: () => Wash },
    { id: 'hurdle', e: '🏃', base: 12, need: { sta: 55 }, gain: { sta: 3 }, n: { ko: '스포츠센터 알바', ja: 'スポーツセンター', en: 'Sports center' }, g: () => Hurdle },
  ];
  const EAT = { strawberry: { hs: -4 }, plum: { fat: -4 }, mentai: { hs: -8 }, tea: { fat: -10 }, noodle: { sta: 2, hs: -6 } }; // 텃밭에서 딴 걸 먹으면
  const EAT_ORDER = ['noodle', 'tea', 'mentai', 'plum', 'strawberry'];

  const TX = {
    ko: { title: '워홀 일기', date: (y, w) => y + '년차 · ' + Math.ceil(w / (52 / 12)) + '월 · ' + w + '주', tabs: { week: '이번 주', mis: '미션', farm: '텃밭', me: '내 정보' }, close: '닫기',
      class: '일본어 수업', rest: '휴식·식사', tour: '관광·산책', classD: '일본어↑ · 피로↑', restD: '피로↓ · 향수병↓ (텃밭에서 딴 걸 먹으면 더 좋아요)', tourD: '향수병↓ · 매력↑', jobD: (b) => '기본 약 ' + b + ' 🪙 · 피로↑',
      plan: '이번 주 일정', planHint: '칸을 누르면 다른 활동으로 바뀌어요. 하루에 한 주씩 진행해요. 한 주가 지나면 피로 −5, 향수병 +2가 따로 더해져요.', go: '이번 주 시작', locked: '🔒 {n}: {s} {v} 필요', wageLine: '수입', capLeft: '오늘 워홀 수입 한도',
      done: '오늘의 한 주를 마쳤어요', next: '다음 주는 내일 시작돼요. 그동안 텃밭을 돌봐요 🌱', result: '지난 일정 결과', total: '이번 주 수입', capHit: '오늘 워홀 수입 한도에 도달했어요', bonus: '추가 근무(미니게임)', bonusHint: '직접 일하면 미니게임으로 동전을 더 벌어요.',
      ate: '텃밭에서 딴 {c}을(를) 먹었어요', noate: '먹을 것이 없었어요(텃밭에서 수확하면 먹을 수 있어요)', event: '이번 달 이야기', needCoins: '동전이 부족해요',
      endTitle: '{y}년차 결산', endKind: '올해의 칭호', endBonus: '결산 보너스', endNext: '{n}년차 시작', endNote: '워홀 생활은 계속돼요. 동전과 텃밭, 능력치는 그대로예요.',
      me: '내 정보', status: '상태', perks: '혜택', perkWater: '물주기 {n}% 할인', perkSell: '수확 값 +{n}%', pantry: '창고(텃밭에서 수확)', empty: '아직 없어요', endings: '지난 결산', none: '아직 결산이 없어요',
      unlockJp: '일본어 {n} 이상이면 {c} 씨앗이 열려요' },
    ja: { title: 'ワーホリ日記', date: (y, w) => y + '年目 · ' + Math.ceil(w / (52 / 12)) + '月 · ' + w + '週', tabs: { week: '今週', mis: 'ミッション', farm: '畑', me: 'ステータス' }, close: '閉じる',
      class: '日本語レッスン', rest: '休息・食事', tour: '観光・散歩', classD: '日本語↑ · 疲れ↑', restD: '疲れ↓ · ホームシック↓（畑の作物を食べるともっと効果）', tourD: 'ホームシック↓ · 魅力↑', jobD: (b) => '基本 約' + b + ' 🪙 · 疲れ↑',
      plan: '今週の予定', planHint: 'マスをタップすると別の活動に変わります。1日に1週ずつ進みます。1週間ごとに疲れ −5、ホームシック +2 が別に加わります。', go: '今週をスタート', locked: '🔒 {n}：{s} {v} 必要', wageLine: '収入', capLeft: '今日のワーホリ収入の上限',
      done: '今日の1週間は終わりました', next: '次の週は明日から。畑のお世話をしましょう 🌱', result: '前回の結果', total: '今週の収入', capHit: '今日のワーホリ収入の上限に達しました', bonus: '追加勤務（ミニゲーム）', bonusHint: '自分で働くとミニゲームでコインがもっと稼げます。',
      ate: '畑の{c}を食べました', noate: '食べるものがありませんでした（畑で収穫すると食べられます）', event: '今月のできごと', needCoins: 'コインが足りません',
      endTitle: '{y}年目のまとめ', endKind: '今年の称号', endBonus: 'まとめボーナス', endNext: '{n}年目スタート', endNote: 'ワーホリ生活は続きます。コインも畑も能力もそのままです。',
      me: 'ステータス', status: '状態', perks: '特典', perkWater: '水やり {n}% 割引', perkSell: '収穫の値 +{n}%', pantry: '倉庫（畑で収穫）', empty: 'まだありません', endings: '過去のまとめ', none: 'まだまとめはありません',
      unlockJp: '日本語 {n} 以上で {c} の種が解放されます' },
    en: { title: 'Working Holiday Diary', date: (y, w) => 'Year ' + y + ' · Month ' + Math.ceil(w / (52 / 12)) + ' · Wk ' + w, tabs: { week: 'This week', mis: 'Missions', farm: 'Garden', me: 'Me' }, close: 'Close',
      class: 'Japanese class', rest: 'Rest & meals', tour: 'Sightseeing', classD: 'Japanese↑ · Fatigue↑', restD: 'Fatigue↓ · Homesick↓ (eating your harvest helps more)', tourD: 'Homesick↓ · Charm↑', jobD: (b) => 'Base ~' + b + ' 🪙 · Fatigue↑',
      plan: "This week's plan", planHint: 'Tap a slot to change the activity. One week per day. Each week also adds Fatigue −5 and Homesick +2.', go: 'Start the week', locked: '🔒 {n}: needs {s} {v}', wageLine: 'Income', capLeft: "Today's working-holiday income limit",
      done: "You've finished today's week", next: 'The next week starts tomorrow. Tend your garden meanwhile 🌱', result: 'Last week', total: "This week's income", capHit: "Today's income limit reached", bonus: 'Extra shift (mini-game)', bonusHint: 'Work it yourself to earn more coins in the mini-game.',
      ate: 'You ate your homegrown {c}', noate: 'Nothing to eat (harvest from your garden first)', event: "This month's story", needCoins: 'Not enough coins',
      endTitle: 'Year {y} wrap-up', endKind: 'Title of the year', endBonus: 'Wrap-up bonus', endNext: 'Start year {n}', endNote: 'Your working holiday goes on. Coins, garden and stats carry over.',
      me: 'Me', status: 'Status', perks: 'Perks', perkWater: 'Watering {n}% off', perkSell: 'Harvest price +{n}%', pantry: 'Pantry (from your garden)', empty: 'Nothing yet', endings: 'Past wrap-ups', none: 'No wrap-ups yet',
      unlockJp: 'Japanese {n}+ unlocks {c} seeds' },
  };
  const T = () => TX[lang()] || TX.ko;

  const ENDINGS = {
    interp: { e: '🗣', n: { ko: '동네 통역가', ja: '街の通訳', en: 'Neighborhood interpreter' } },
    host: { e: '🤝', n: { ko: '접객의 달인', ja: '接客の達人', en: 'Hospitality master' } },
    athlete: { e: '💪', n: { ko: '체력왕 워홀러', ja: '体力自慢', en: 'Stamina champion' } },
    traveler: { e: '✨', n: { ko: '후쿠오카 여행 인플루언서', ja: '福岡の人気者', en: 'Fukuoka local star' } },
    burnout: { e: '😵', n: { ko: '번아웃 직전의 생존자', ja: 'ぎりぎりの生存者', en: 'Burnout survivor' } },
    steady: { e: '🌱', n: { ko: '성실한 워홀러', ja: 'まじめなワーホリ', en: 'Steady worker' } },
  };

  // 달마다 한 번 나오는 짧은 이야기. a: 선택지 {l 라벨, fx 능력치 변화, coins 동전 얻음, cost 동전 냄, pantry 창고에 받는 작물}
  const EVENTS = [
    { t: { ko: '옆집 할머니의 모종', ja: '隣のおばあちゃんの苗', en: "Neighbor's seedlings" }, d: { ko: '옥상 텃밭을 본 옆집 할머니가 딸기 모종을 나눠 주겠대요.', ja: '屋上の畑を見た隣のおばあちゃんが、いちごの苗を分けてくれるそうです。', en: 'Your neighbor saw your rooftop garden and offers some strawberry seedlings.' },
      a: [{ l: { ko: '고맙게 받는다', ja: 'ありがたくもらう', en: 'Accept gratefully' }, fx: { hs: -4 }, pantry: { strawberry: 2 } }, { l: { ko: '일본어로 인사만 하고 사양', ja: '日本語で挨拶して遠慮', en: 'Greet in Japanese, politely decline' }, fx: { jp: 2 } }] },
    { t: { ko: '오호리 공원의 벚꽃', ja: '大濠公園の桜', en: 'Cherry blossoms at Ohori' }, d: { ko: '벚꽃이 활짝 폈어요. 하나미 갈까요, 일할까요?', ja: '桜が満開です。お花見に行く？それとも働く？', en: 'The cherry blossoms are out. Go hanami, or work?' },
      a: [{ l: { ko: '하나미 가기', ja: 'お花見に行く', en: 'Go hanami' }, fx: { chm: 4, hs: -10, fat: 4 } }, { l: { ko: '알바 하기', ja: 'バイトをする', en: 'Work extra' }, fx: { fat: 8 }, coins: 8 }] },
    { t: { ko: 'JLPT 시험 공고', ja: 'JLPTのお知らせ', en: 'JLPT announcement' }, d: { ko: '일본어 능력시험 접수가 시작됐어요.', ja: '日本語能力試験の受付が始まりました。', en: 'Registration for the Japanese test has opened.' },
      a: [{ l: { ko: '응시한다 (🪙5)', ja: '受験する（🪙5）', en: 'Take it (🪙5)' }, cost: 5, fx: { jp: 6, fat: 6 } }, { l: { ko: '다음에 볼게요', ja: '次回にする', en: 'Maybe next time' }, fx: {} }] },
    { t: { ko: '태풍이 와요', ja: '台風接近', en: 'Typhoon coming' }, d: { ko: '태풍이 다가와요. 집에서 쉴까요, 텃밭을 지킬까요?', ja: '台風が近づいています。家で休む？畑を守る？', en: 'A typhoon is coming. Stay in, or guard your garden?' },
      a: [{ l: { ko: '집에서 푹 쉰다', ja: '家でゆっくり', en: 'Rest at home' }, fx: { fat: -15 } }, { l: { ko: '텃밭을 지킨다', ja: '畑を守る', en: 'Guard the garden' }, fx: { sta: 1, fat: 8 }, pantry: { plum: 1 } }] },
    { t: { ko: '동료의 이자카야 초대', ja: '同僚の居酒屋の誘い', en: 'Izakaya invite' }, d: { ko: '알바 동료가 이자카야에 가자고 해요.', ja: 'バイト仲間が居酒屋に誘ってくれました。', en: 'A coworker invites you to an izakaya.' },
      a: [{ l: { ko: '간다 (🪙8)', ja: '行く（🪙8）', en: 'Go (🪙8)' }, cost: 8, fx: { svc: 3, chm: 3, hs: -8 } }, { l: { ko: '피곤해서 거절', ja: '疲れているので断る', en: 'Decline, tired' }, fx: { hs: 3 } }] },
    { t: { ko: '가족과 영상통화', ja: '家族とビデオ通話', en: 'Video call home' }, d: { ko: '고향 가족에게서 영상통화가 왔어요.', ja: '故郷の家族からビデオ通話がきました。', en: 'Your family is calling from home.' },
      a: [{ l: { ko: '길게 통화한다', ja: 'ゆっくり話す', en: 'Talk for long' }, fx: { hs: -15, fat: 3 } }, { l: { ko: '짧게 통화한다', ja: '短く話す', en: 'Keep it short' }, fx: { hs: -5 } }] },
    { t: { ko: '손님의 칭찬', ja: 'お客さんの褒め言葉', en: 'A kind customer' }, d: { ko: '단골손님이 "일본어 많이 늘었네요"라고 말해 줬어요.', ja: '常連さんが「日本語上手になったね」と言ってくれました。', en: 'A regular says, "Your Japanese has improved!"' },
      a: [{ l: { ko: '고맙다고 답한다', ja: 'お礼を言う', en: 'Say thanks' }, fx: { svc: 3, jp: 1 }, coins: 6 }, { l: { ko: '쑥스러워 넘긴다', ja: '照れて流す', en: 'Brush it off' }, fx: { hs: -2 } }] },
    { t: { ko: '길 잃은 관광객', ja: '道に迷った観光客', en: 'A lost tourist' }, d: { ko: '관광객이 길을 물어봐요.', ja: '観光客に道を聞かれました。', en: 'A tourist asks for directions.' },
      a: [{ l: { ko: '일본어로 도와준다', ja: '日本語で案内する', en: 'Help in Japanese' }, fx: { jp: 4, chm: 1 } }, { l: { ko: '영어로 도와준다', ja: '英語で案内する', en: 'Help in English' }, fx: { jp: 1, chm: 1 } }] },
    { t: { ko: '하카타 기온 야마카사', ja: '博多祇園山笠', en: 'Hakata Gion Yamakasa' }, d: { ko: '여름 축제가 시작됐어요. 구경하거나 일할 수 있어요.', ja: '夏祭りが始まりました。見物するか、働くか。', en: 'The summer festival begins. Watch it, or work?' },
      a: [{ l: { ko: '구경하러 간다', ja: '見物に行く', en: 'Watch the festival' }, fx: { chm: 4, hs: -8, fat: 6 } }, { l: { ko: '일손을 돕는다', ja: '手伝いに行く', en: 'Lend a hand' }, fx: { fat: 8, svc: 1 }, coins: 8 }] },
    { t: { ko: '물가가 올랐어요', ja: '物価の上昇', en: 'Prices went up' }, d: { ko: '장보기가 부담돼요. 아껴 쓸까요?', ja: '買い物が大変です。節約する？', en: 'Groceries got pricey. Tighten your belt?' },
      a: [{ l: { ko: '아껴 쓴다', ja: '節約する', en: 'Save money' }, fx: { hs: 3 }, coins: 5 }, { l: { ko: '평소처럼 지낸다', ja: 'いつも通り', en: 'Carry on' }, fx: { hs: -2 } }] },
    { t: { ko: '감기에 걸렸어요', ja: '風邪をひきました', en: 'You caught a cold' }, d: { ko: '목이 따끔하고 열이 나요.', ja: '喉が痛くて熱があります。', en: 'Sore throat and a fever.' },
      a: [{ l: { ko: '병원에 간다 (🪙6)', ja: '病院に行く（🪙6）', en: 'See a doctor (🪙6)' }, cost: 6, fx: { fat: -20 } }, { l: { ko: '버텨 본다', ja: '我慢する', en: 'Tough it out' }, fx: { sta: -2, fat: 10 } }] },
    { t: { ko: '온천 여행 초대', ja: '温泉旅行のお誘い', en: 'Hot spring trip' }, d: { ko: '친구가 후츠카이치 온천에 가자고 해요.', ja: '友達が二日市温泉に誘ってくれました。', en: 'A friend invites you to a hot spring.' },
      a: [{ l: { ko: '간다 (🪙10)', ja: '行く（🪙10）', en: 'Go (🪙10)' }, cost: 10, fx: { hs: -18, fat: -15, chm: 1 } }, { l: { ko: '다음에 갈게요', ja: 'また今度', en: 'Next time' }, fx: {} }] },
  ];

  // ---- 이야기: 명소는 처음엔 잠겨 있고, 편지·메시지를 받으면 그 장소가 열린다(목표 📍) ----
  const CHAIN = ['airport', 'hakata', 'canal', 'tenjin', 'nakasu', 'kushida', 'tochoji', 'riverain', 'akarenga', 'cityhall', 'ohori', 'maizuru', 'dazaifu', 'stadium', 'kenbi', 'zoo', 'library', 'fam', 'museum', 'tower', 'marizon', 'hawks', 'marinemesse', 'porttower'];
  const GAP = 2; // 게임 시간으로 2주마다 새 장소(22곳 × 2주 = 44주, 첫 해 안에 모두 열림)
  const SENDERS = [
    { e: '👵', n: { ko: '집주인 사사키 할머니', ja: '大家の佐々木さん', en: 'Landlady Ms. Sasaki' }, t: { ko: '{s}, 가 본 적 있나요? 후쿠오카에 산다면 한 번은 꼭 들러 봐야 해요. 날씨 좋은 날 다녀와요.', ja: '{s}には行ったことがありますか？福岡に住むなら一度は寄ってみてね。天気のいい日にどうぞ。', en: 'Have you been to {s}? If you live in Fukuoka you should visit once. Go on a sunny day.' } },
    { e: '🧑‍🍳', n: { ko: '알바 동료 하루카', ja: 'バイト仲間のはるか', en: 'Coworker Haruka' }, t: { ko: '이번 휴일에 {s} 가 봤어? 난 거기 정말 좋아해. 분명 마음에 들 거야!', ja: '今度の休みに{s}行ってみた？私すごく好きなんだ。きっと気に入るよ！', en: 'Ever been to {s} on a day off? I love it there. You will too!' } },
    { e: '👩‍🏫', n: { ko: '일본어 선생님 다나카', ja: '日本語の田中先生', en: 'Teacher Tanaka' }, t: { ko: '다음 수업 주제는 「{s}」예요. 직접 가서 간판과 안내문을 읽어 보면 일본어가 훨씬 빨리 늘어요.', ja: '次の授業のテーマは「{s}」です。実際に行って看板や案内を読むと、日本語がぐんと上達しますよ。', en: 'Our next lesson is "{s}". Go there and read the signs, and your Japanese will improve faster.' } },
    { e: '🧑', n: { ko: '워홀 동기 민수', ja: 'ワーホリ仲間のミンス', en: 'Fellow WH Minsu' }, t: { ko: '나 방금 {s} 다녀왔는데 사진이 너무 잘 나왔어! 너도 꼭 가 봐.', ja: 'さっき{s}に行ってきたんだけど、写真がめっちゃ綺麗に撮れた！君も行ってみて。', en: 'I just visited {s} and the photos came out great! You should go too.' } },
    { e: '🧓', n: { ko: '단골손님 아저씨', ja: '常連のおじさん', en: 'A regular customer' }, t: { ko: '{s}, 아세요? 이 동네 사람들이 자주 가는 곳이에요. 한번 가 보세요.', ja: '{s}って知ってる？この辺の人がよく行く場所だよ。ぜひ行ってみて。', en: 'Do you know {s}? Locals go there all the time. Give it a try.' } },
    { e: '🧑‍💼', n: { ko: '부동산 중개인 다나베', ja: '不動産の田辺さん', en: 'Realtor Mr. Tanabe' }, t: { ko: '', ja: '', en: '' } },
    { e: '👩', n: { ko: '이웃 주민 야마다 씨', ja: 'ご近所の山田さん', en: 'Neighbor Ms. Yamada' }, t: { ko: '', ja: '', en: '' } },
    { e: '🧑‍✈️', n: { ko: '하카타역 역무원 사토', ja: '博多駅の駅員・佐藤', en: 'Station staff Sato' }, t: { ko: '', ja: '', en: '' } },
  ];

  // 명소별 사연: s=보낸 사람(SENDERS 번호). 첫 두 곳(하카타역·캐널시티)은 처음부터 열리고, 나머지는 2주(게임 시간)마다 한 곳씩 편지로 열린다.
  const STORY = {
    canal: { s: 1, ko: '학원 다니기 시작했다며? 우리 편의점 알바 잘 하고 있고! 쉬는 날엔 캐널시티에도 들러 봐. 운하 한가운데서 분수 쇼를 하는데 손님들이 다 그 얘기만 해. 구경하다 배고프면 라멘 스타디움도 있어!', ja: '学校に通い始めたんだって？バイトもがんばってるね！休みの日はキャナルシティにも寄ってみて。運河の真ん中で噴水ショーをやってて、お客さんはみんなその話ばかり。お腹が空いたらラーメンスタジアムもあるよ！', en: "I heard you started language school — and you're doing great at the shop too! On your day off, stop by Canal City. They run a fountain show right on the canal and our customers can't stop talking about it. There's a ramen food hall inside too!" },
    garden: { s: 0, ko: '집에 잘 도착했군요! 집주인 사사키예요. 옥상에 작은 텃밭이 있어요. 마음껏 키워도 좋아요. 딸기 모종 2개를 놔 뒀으니, 🧳 버튼의 텃밭 탭에서 심어 보세요. 심는 법과 물 주는 법부터 같이 익혀 봐요.', ja: '無事に着いたのですね！大家の佐々木です。屋上に小さな畑があります。自由に育てて構いませんよ。いちごの苗を2つ置いておいたので、🧳ボタンの畑タブで植えてみてください。植え方と水やりから一緒に覚えましょう。', en: "So glad you arrived safely! This is Ms. Sasaki. There's a little garden on the roof — grow whatever you like. I left 2 strawberry seedlings; plant them in the Garden tab under the 🧳 button. Let's learn planting and watering first." },
    hakata: { s: 0, ko: '텃밭 가꾸는 법을 익혔군요, 잘했어요! 이제 하카타역에 가서 교통카드를 만들어 오세요. 지하철과 버스에 꼭 필요해요. 역 안에는 먹을 곳도 많으니 구경도 하고 오세요.', ja: '畑の世話の仕方を覚えましたね、えらいわ！次は博多駅で交通カードを作ってきてください。地下鉄やバスに必ず必要です。駅の中は食べるところもたくさんあるので、見物してらっしゃい。', en: "You've learned how to tend the garden — well done! Next, go to Hakata Station and get a transit card; you'll need it for the subway and buses. There are lots of places to eat inside, so look around too." },
    cats: { s: 7, ko: '안녕하세요, 하카타역 역무원 사토예요. 요즘 역 안에 길고양이가 자꾸 들어와서 곤란해요. 시간 날 때 하카타역에서 고양이 돕기를 도와주지 않을래요? 사례도 드릴게요. (하카타역에 고양이 게임이 열렸어요!)', ja: 'こんにちは、博多駅の駅員の佐藤です。最近、駅の中に野良猫がよく入ってきて困っています。時間のあるときに、博多駅で猫の保護を手伝ってもらえませんか？お礼もします。（博多駅で猫ゲームが遊べるようになりました！）', en: "Hello, this is Sato from Hakata Station. Stray cats keep wandering into the station and we're short-handed. Could you help out when you have time? We'll pay you for it. (The cat game is now open at Hakata Station!)" },
    crane: { s: 1, ko: '캐널시티 게임센터 인형뽑기 코너에 일손이 부족하대! 쉬는 날 잠깐 도와주면 용돈도 벌 수 있어. 같이 해 보자. (캐널시티에서 인형 알바가 열렸어요!)', ja: 'キャナルシティのゲームセンターのクレーンゲームコーナー、人手が足りないんだって！休みの日に少し手伝えばお小遣いも稼げるよ。一緒にやってみよう。（キャナルシティでぬいぐるみバイトが遊べるようになりました！）', en: "The Canal City arcade crane-game corner is short-handed! If you help out on a day off you can earn some pocket money. Let's try it together. (The plush job is now open at Canal City!)" },
    neighbor: { s: 6, ko: '안녕하세요, 옆집 야마다예요. 이사 오셨다고 들었어요! 일본어를 배우고 싶다면 근처 일본어 학원에 등록해 보세요. 외국인 학생이 많고 선생님이 친절하다고 동네에서 소문이 났어요.', ja: 'こんにちは、隣の山田です。引っ越してきたと聞きました！日本語を学びたいなら、近所の日本語学校に登録してみてください。外国人の生徒さんが多く、先生も親切だとご近所で評判ですよ。', en: "Hello, I'm Yamada from next door. I heard you just moved in! If you want to learn Japanese, try enrolling at the language school nearby. It has lots of foreign students, and the teachers are known around here for being kind." },
    school: { s: 2, ko: '야마다 씨 소개로 등록해 주셔서 감사해요! 일본어 학원 강사 다나카예요. 수업 외에도 알려 드릴 게 있어요. 학원 근처 편의점에서 알바생을 구하는데, 제가 소개해 뒀어요. 이제 이번 주 일정에 편의점 알바를 넣을 수 있어요. 일하면서 일본어도 쓰면 실력이 쑥쑥 늘 거예요.', ja: '山田さんのご紹介で登録してくださり、ありがとうございます！日本語学校講師の田中です。授業のほかにお知らせが。学校の近くのコンビニでバイトを募集していて、私が紹介しておきました。今週の予定にコンビニのバイトを入れられます。働きながら日本語を使えば、ぐんぐん上達しますよ。', en: "Thank you for enrolling through Ms. Yamada! This is Tanaka from the language school. One more thing: the convenience store near school needs a part-timer, and I put in a good word for you. You can now add the convenience store job to your weekly plan. Using Japanese on the job will make you improve fast." },
    tenjin: { s: 3, ko: '나 텐진에서 면접 본 곳에 합격했어! 축하하는 의미로 한턱낼게. 지하상가가 엄청 커서 길 잃기 쉬우니까 조심하고, 도착하면 카페부터 같이 가자.', ja: '天神で受けた面接に合格したよ！お祝いにごちそうするね。地下街がすごく広くて迷いやすいから気をつけて。着いたらまずカフェに行こう。', en: "I passed the interview I had in Tenjin! Let me treat you to celebrate. The underground mall is huge and easy to get lost in, so be careful. Let's grab coffee when you arrive." },
    nakasu: { s: 4, ko: '일 끝나면 나카스 강변 야타이에 한번 가 보세요. 라멘이랑 오뎅 냄새가 끝내줘요. 일본어로 직접 주문해 보면 사장님이 덤을 줄지도 몰라요. 허허.', ja: '仕事が終わったら中洲の屋台に行ってみて。ラーメンとおでんの香りがたまらないよ。日本語で自分で注文したら、大将がおまけしてくれるかもね。', en: "After work, try the food stalls along the Nakasu river. The smell of ramen and oden is unbeatable. Order in Japanese yourself and the owner might throw in something extra." },
    kushida: { s: 2, ko: '이번 수업은 「お祭り(마쓰리)」예요. 하카타의 여름 축제 야마카사의 중심, 쿠시다 신사에 가서 거대한 가마(가자리야마)를 직접 보고 오세요. 책으로 배운 단어가 훨씬 오래 남을 거예요.', ja: '今回の授業は「お祭り」です。博多の夏祭り山笠の中心、櫛田神社に行って、大きな飾り山を実際に見てきてください。本で学んだ言葉がずっと記憶に残りますよ。', en: 'This lesson is "festivals". Visit Kushida Shrine, the heart of the Hakata Yamakasa summer festival, and see the giant decorated floats in person. Words you see for real stay with you much longer.' },
    tochoji: { s: 0, ko: '도초지라는 오래된 절이 있어요. 오층탑이 있고 큰 부처님도 계신답니다. 낯선 곳에서 마음이 무거울 땐 거기 조용히 앉았다 오면 한결 가벼워져요.', ja: '東長寺という古いお寺があります。五重塔があって、大きな仏様もいらっしゃるんですよ。慣れない土地で気持ちが重いときは、静かに座ってくるといくらか軽くなります。', en: "There's an old temple called Tochoji, with a five-story pagoda and a great Buddha. When you feel low in an unfamiliar place, sit there quietly for a while — it helps." },
    riverain: { s: 1, ko: '강가에 리버레인 몰이라는 복합 건물이 있대. 안에 하카타자라는 극장도 있어서 뮤지컬도 한대. 월급 받으면 같이 보러 가자!', ja: '川沿いにリバレインという複合ビルがあるんだって。中に博多座っていう劇場もあって、ミュージカルもやるらしいよ。お給料が出たら一緒に観に行こう！', en: "There's a riverside complex called Riverain, with a theater inside (Hakataza) that shows musicals. Let's go see one together when we get paid!" },
    akarenga: { s: 2, ko: '붉은 벽돌의 아카렌가 문화관은 메이지 시대에 지어진 건물이에요. 안내문에는 옛 한자와 오래된 표현이 많아서 읽기 연습으로 딱 좋아요. 모르는 글자는 적어 오세요.', ja: '赤煉瓦文化館は明治時代に建てられた建物です。案内文には旧字体や古い表現が多く、読む練習にぴったり。わからない字は書き留めてきてください。', en: "The red-brick Akarenga Cultural Center was built in the Meiji era. The signs use old kanji and phrasing, which makes it perfect reading practice. Jot down any characters you don't know." },
    cityhall: { s: 0, ko: '시청에 가서 국민건강보험이랑 연금 안내를 받아 오세요. 외국인도 꼭 알아 두어야 하는 일이에요. 앞 광장은 산책하기도 좋으니 일 보고 쉬었다 와요.', ja: '市役所で国民健康保険と年金の案内を受けてきてくださいね。外国人も必ず知っておくべきことです。前の広場は散歩にもいいので、用事のあとにひと休みしてらっしゃい。', en: 'Please stop by City Hall for the national health insurance and pension info — everyone living here should know it. The plaza out front is lovely for a stroll afterwards.' },
    ohori: { s: 3, ko: '오호리 공원 한 바퀴 돌자! 연못 가운데 작은 정자에서 보는 풍경이 그렇게 좋대. 내가 도시락 싸 갈게, 너는 돗자리 챙겨 와.', ja: '大濠公園を一周しよう！池の真ん中の小さな東屋からの景色がすごくいいんだって。お弁当は僕が作っていくから、君はレジャーシートを持ってきてね。', en: "Let's walk around Ohori Park! They say the view from the little gazebo in the middle of the pond is amazing. I'll bring lunch — you bring a picnic mat." },
    maizuru: { s: 1, ko: '마이즈루 공원은 후쿠오카성이 있던 터래. 봄에는 벚꽃이 엄청 예쁘대! 돌담 위에 서면 도시가 한눈에 보인다니까 쉬는 날 같이 올라가 보자.', ja: '舞鶴公園は福岡城があった場所なんだって。春は桜がすごくきれいらしいよ！石垣の上に立つと街が一望できるって。休みの日に一緒に登ってみよう。', en: "Maizuru Park is where Fukuoka Castle once stood. The cherry blossoms there are supposed to be gorgeous in spring! You can see the whole city from the stone walls — let's climb up on a day off." },
    dazaifu: { s: 2, ko: '일본어 시험이 가까워졌죠? 다자이후 텐만구는 학문의 신을 모신 신사예요. 가서 합격을 빌고, 명물 우메가에모치도 꼭 먹어 보세요. 길가의 매화나무도 놓치지 말고요.', ja: '日本語の試験が近づいてきましたね。太宰府天満宮は学問の神様をまつる神社です。合格をお祈りして、名物の梅ヶ枝餅もぜひ食べてみてください。道沿いの梅の木もお見逃しなく。', en: "Your Japanese test is getting close, isn't it? Dazaifu Tenmangu enshrines the god of learning. Pray for good luck, and be sure to try the famous plum-branch mochi. Don't miss the plum trees along the way." },
    stadium: { s: 4, ko: '헤이와다이 육상경기장 알아요? 아침마다 동네 사람들이 달리러 와요. 젊은이도 체력을 길러야죠. 가서 허들도 한번 뛰어 봐요. 허허.', ja: '平和台の陸上競技場は知ってる？毎朝、近所の人が走りに来るんだ。若い人も体力をつけなきゃね。行ってハードルも跳んでごらん。', en: "Know the Heiwadai athletics stadium? Locals come to run there every morning. Young folks should build some stamina too — go try the hurdles while you're at it." },
    kenbi: { s: 2, ko: '후쿠오카현립미술관에 다녀오세요. 전시 설명을 일본어로 읽다 보면 어휘가 확 늘어요. 다음 수업 전까지 마음에 든 작품 하나를 골라 소감을 일본어로 적어 오세요.', ja: '福岡県立美術館に行ってきてください。展示の説明を日本語で読むと語彙がぐんと増えます。次の授業までに、気に入った作品を一つ選んで感想を日本語で書いてきてくださいね。', en: "Visit the Fukuoka Prefectural Museum of Art. Reading the exhibit captions in Japanese will boost your vocabulary. By our next lesson, pick one piece you like and write your impressions in Japanese." },
    zoo: { s: 1, ko: '이번 주말에 동식물원 다녀왔는데 동물들이 너무 귀여웠어! 사자랑 코끼리도 있고, 펭귄이 특히 귀여웠어. 다음엔 너도 같이 가자!', ja: '今週末に動植物園に行ってきたんだけど、動物たちがすごくかわいかった！ライオンやゾウもいて、ペンギンが特にかわいかったよ。次は一緒に行こう！', en: 'I went to the zoo and botanical garden this weekend and the animals were so cute! Lions, elephants, and the penguins especially. Come with me next time!' },
    library: { s: 0, ko: '시립 종합도서관에서 다양한 나라의 책을 빌릴 수 있어요. 외국인도 카드를 만들 수 있으니 신분증을 챙겨 가 보세요. 조용히 책 읽는 시간도 가끔은 필요하답니다.', ja: '市立総合図書館では、いろいろな国の本を借りられますよ。外国人もカードを作れるので、身分証を持って行ってごらんなさい。静かに本を読む時間もたまには必要です。', en: 'The city library lends books from many countries, and foreigners can get a card too — bring your ID. A quiet hour with a book is good for the soul now and then.' },
    fam: { s: 3, ko: '리버레인 안에 후쿠오카 아시아 미술관이 있대. 한국 작가 작품도 있다던데 한번 보러 가자. 낯선 땅에서 고향 작품을 만나면 기분이 묘할 것 같아.', ja: 'リバレインの中に福岡アジア美術館があるんだって。韓国の作家の作品もあるらしいから、観に行ってみよう。知らない土地で故郷の作品に出会うと、不思議な気持ちになりそうだね。', en: "There's an Asian art museum inside Riverain, and apparently it has works by Korean artists. Let's go see it. Running into art from home in a foreign city must feel kind of special." },
    museum: { s: 4, ko: '후쿠오카시 박물관에는 「금인」이 있어요. 금으로 만든 작은 도장인데 국보랍니다. 옛날 이 땅과 바다 건너 나라들이 얼마나 가까웠는지 알려 주는 물건이죠.', ja: '福岡市博物館には「金印」があります。金でできた小さな印で、国宝なんですよ。昔この土地と海の向こうの国々がどれほど近かったかを伝えてくれる品です。', en: 'The Fukuoka City Museum holds the "Gold Seal" — a small seal made of gold, and a national treasure. It shows how close this land once was to the countries across the sea.' },
    tower: { s: 3, ko: '벌써 이 도시에 꽤 익숙해졌지? 후쿠오카 타워에 올라가서 야경을 같이 보자. 한국에서 가족이 오면 안내할 수 있게 미리 가 봐야지!', ja: 'もうこの街にだいぶ慣れてきたよね？福岡タワーに登って夜景を一緒に見よう。韓国から家族が来たら案内できるように、先に行っておかなきゃ！', en: "You're getting used to this city, right? Let's go up Fukuoka Tower and watch the night view together. We should check it out before family visits from Korea so we can show them around!" },
    marizon: { s: 1, ko: '마리존 쪽 바다는 노을이 정말 예뻐! 요트가 가득하고 낚시하는 사람들도 많아. 쉬는 날 낚싯대 들고 같이 가 볼래?', ja: 'マリゾンの海は夕焼けがほんとうにきれいなの！ヨットがいっぱいで、釣りをしている人もたくさん。休みの日に釣り竿を持って一緒に行かない？', en: 'The sunsets over the sea near Marizon are so pretty! Lots of yachts and people fishing. Want to bring a rod and go on our day off?' },
    hawks: { s: 4, ko: '소프트뱅크 호크스 경기가 있는 날이면 온 동네가 노랗게 물들어요. 돔 구장 구경만 해도 후쿠오카 사람이 다 된 기분이 들 거예요. 허허.', ja: 'ソフトバンクホークスの試合の日は、街じゅうが黄色に染まるんだ。ドーム球場を眺めるだけで、福岡の人になった気分になれるよ。', en: "On Softbank Hawks game days the whole town turns yellow. Just seeing the dome will make you feel like a true Fukuoka local." },
    marinemesse: { s: 2, ko: '마린 메세 후쿠오카에서는 큰 행사와 전시회가 자주 열려요. 일본어로 대화할 기회가 아주 많으니 용기 내서 말을 걸어 보세요. 실전만큼 좋은 수업은 없답니다.', ja: 'マリンメッセ福岡では大きなイベントや展示会がよく開かれます。日本語で話すチャンスがたくさんあるので、勇気を出して話しかけてみてください。実践に勝る授業はありません。', en: 'Marine Messe Fukuoka hosts big events and expos often. There are plenty of chances to speak Japanese there, so be brave and start a conversation. Nothing beats real practice.' },
    porttower: { s: 0, ko: '하카타 포트타워에 올라가면 항구와 도시가 한눈에 보인대요. 이 도시에서 지낸 시간을 천천히 돌아보기에 좋은 곳이에요. 쉬는 날 다녀와요.', ja: '博多ポートタワーに登ると、港と街が一望できるそうですよ。この街で過ごした時間をゆっくり振り返るのにいい場所です。お休みの日に行ってらっしゃい。', en: "From Hakata Port Tower you can see the harbor and the whole city. It's a good place to look back slowly on your time here. Go on a day off." },
    airport: { s: 5, ko: '후쿠오카 공항에 무사히 도착하셨네요! 이 공항은 시내와 아주 가까워서 지하철로 하카타역까지 몇 분이면 가요. 짐이 많으니 천천히 오세요. 집주인 사사키 할머니가 기다리고 계십니다. — 다나베', ja: '福岡空港に無事に到着されましたね！この空港は市街地にとても近く、地下鉄で博多駅まで数分です。荷物が多いのでゆっくりいらしてください。大家の佐々木さんがお待ちです。— 田辺', en: "You made it to Fukuoka Airport! It's very close to the city — Hakata Station is just a few minutes away by subway. Take your time with the luggage. Your landlady Ms. Sasaki is expecting you. — Tanabe" },
  };
  const INTRO = [
    { e: '✈️', t: { ko: '후쿠오카 공항에 도착했어요', ja: '福岡空港に到着しました', en: 'Landed at Fukuoka Airport' }, d: { ko: '1년짜리 워킹홀리데이 비자와 캐리어 하나, 그리고 두근거리는 마음. 오늘부터 후쿠오카가 내 집이에요.', ja: '1年間のワーキングホリデービザとスーツケース一つ、そしてドキドキする気持ち。今日から福岡が私の家です。', en: 'A one-year working holiday visa, one suitcase, and a racing heart. From today Fukuoka is home.' } },
    { e: '🔑', from: SENDERS[5], t: { ko: '환영합니다! 계약이 끝났어요', ja: 'ようこそ！契約が完了しました', en: 'Welcome! Contract signed' }, d: { ko: '후쿠오카에 오신 걸 환영합니다! 계약은 잘 마무리됐고 열쇠는 봉투에 넣어 뒀어요. 먼저 공항 주변을 한 바퀴 둘러보며 도시 분위기를 느껴 보세요. 길은 화면 아래 📍 표시를 따라가면 돼요. — 다나베', ja: '福岡へようこそ！契約は無事に完了し、鍵は封筒に入れておきました。まずは空港のまわりをひと回りして、街の雰囲気を感じてみてください。道は画面下の📍を目印にどうぞ。— 田辺', en: 'Welcome to Fukuoka! The contract is all done and your key is in the envelope. First, take a stroll around the airport and get a feel for the city. Just follow the 📍 at the bottom of the screen. — Tanabe' } },
  ];
  Object.assign(TX.ko, { tutGo: '텃밭 보러 가기', tutGoal: '텃밭에서 딸기를 심고 물을 줘요', tutDone: '텃밭 가꾸기를 익혔어요!', tutTitle: '텃밭 가꾸는 법', tut1: '딸기 모종 심기', tut1d: '아래 빈 밭을 눌러 심어요. 집주인이 준 모종 2개는 공짜예요. 씨앗은 보통 동전을 내고 사요.', tut2: '물 주기', tut2d: '💧 버튼을 누르면 동전을 내고 자라는 시간이 줄어요. (딸기는 2분 단축 · 2동전)', tut3: '기다렸다 수확하기', tut3d: '다 자라면 수확해서 동전을 벌어요. 앱을 꺼 둬도 시간이 지나면 자라요.', jobLock: '🔒 일본어 학원에 등록하면 알바를 소개받아요', goal: '현재 목표', goalNone: '새 문자를 기다리는 중이에요. 한두 주 뒤에 소식이 와요 ✉️', goalAll: '후쿠오카의 명소를 모두 돌아봤어요!', gotIt: '알겠어요, 가 볼게요!', introNext: '다음', introStart: '시작하기', letters: '받은 문자', newMsg: '새 메시지가 도착했어요', questDone: '목표 달성!', noLetters: '아직 받은 문자가 없어요', goLook: '지도 아래 📍을 따라가요' });
  Object.assign(TX.ja, { tutGo: '畑を見に行く', tutGoal: '畑でいちごを植えて水をやろう', tutDone: '畑の世話を覚えました！', tutTitle: '畑の世話のしかた', tut1: 'いちごの苗を植える', tut1d: '下の空の畑をタップして植えます。大家さんがくれた苗2つは無料です。種は普通コインで買います。', tut2: '水やり', tut2d: '💧ボタンでコインを払うと、育つ時間が縮まります。（いちごは2分短縮・2コイン）', tut3: '待って収穫する', tut3d: '育ったら収穫してコインを稼ぎます。アプリを閉じていても時間が経てば育ちます。', jobLock: '🔒 日本語学校に登録するとバイトを紹介してもらえます', goal: '今の目標', goalNone: '新しいメッセージを待っています。1〜2週間後に届きます ✉️', goalAll: '福岡の名所をすべて巡りました！', gotIt: '了解、行ってみます！', introNext: '次へ', introStart: 'はじめる', letters: '届いたメッセージ', newMsg: '新しいメッセージが届きました', questDone: '目標達成！', noLetters: 'まだメッセージはありません', goLook: '画面下の📍を目指そう' });
  Object.assign(TX.en, { tutGo: 'Go see the garden', tutGoal: 'Plant strawberries and water them', tutDone: 'You learned the garden basics!', tutTitle: 'How to tend the garden', tut1: 'Plant a strawberry seedling', tut1d: 'Tap an empty plot below. The 2 seedlings from your landlady are free; normally seeds cost coins.', tut2: 'Water it', tut2d: 'Tap 💧 to pay coins and shorten the growing time. (Strawberry: −2 min for 2 coins)', tut3: 'Wait, then harvest', tut3d: 'When it is ready, harvest it for coins. It keeps growing even when the app is closed.', jobLock: '🔒 Enroll at the language school to get a job introduction', goal: 'Current goal', goalNone: 'Waiting for a new text. News arrives in a week or two ✉️', goalAll: "You've visited every landmark in Fukuoka!", gotIt: "Got it, I'll go!", introNext: 'Next', introStart: 'Start', letters: 'Messages', newMsg: 'You got a new message', questDone: 'Goal reached!', noLetters: 'No messages yet', goLook: 'Follow the 📍 at the bottom' });

  let tab = 'week';

  // ---- 저장 ----
  function st() {
    const S = Store.get();
    if (!S.life) S.life = { year: 1, week: 1, stats: { jp: 5, sta: 50, svc: 5, chm: 5 }, fat: 10, hs: 10, lastDay: '', plan: ['class', 'job:crane', 'rest'], pantry: {}, endings: [], ev: null, last: null, end: null, daily: { date: '', earned: 0 } };
    const l = S.life;
    if (!l.daily || l.daily.date !== today()) l.daily = { date: today(), earned: 0 };
    if (!l.story) { // 예전 저장(이미 명소를 돌아본 사람)은 서문을 건너뛰고, 다녀온 곳은 열린 채로 이어간다
      const seen = (S.visited || []).slice(), old = seen.length > 0 || l.week > 1 || !!l.lastDay;
      l.story = { intro: old, open: seen, target: null, idx: 0, lastDay: '', letters: [] };
      while (l.story.idx < CHAIN.length && l.story.open.includes(CHAIN[l.story.idx])) l.story.idx++;
    }
    if (l.story.neighbor === undefined) l.story.neighbor = !!l.story.school;
    if (l.story.garden === undefined) { l.story.garden = l.story.tutDone = l.story.idx >= 2 || !!l.story.school; }
    l.story.tut = l.story.tut || {}; l.story.unlock = l.story.unlock || {};
    if (l.story.jobs === undefined) { l.story.jobs = l.story.school = !!l.story.intro; }
    return l;
  }
  const save = () => Store.set('life', st());
  const SLOT_MS = 4 * 3600 * 1000;
  const canPlay = () => { const l = st(); return !l.run && l.lastDay !== today() && !l.end; };
  const meets = (job, l) => !!(l.story && l.story.jobs) && Object.keys(job.need).every((k) => l.stats[k] >= job.need[k]);
  const jobOf = (id) => JOBS.find((j) => j.id === id);
  function pay(n) { const l = st(), g = Math.max(0, Math.min(n, LIFE_CAP - l.daily.earned)); if (g > 0) { l.daily.earned += g; Store.addCoins(g, 'life', true); } save(); UI.refresh(); return g; }
  const planOk = (l) => { l.plan = (l.plan || []).slice(0, SLOTS); while (l.plan.length < SLOTS) l.plan.push('rest'); l.plan = l.plan.map((a) => { if (a.startsWith('job:')) { const j = jobOf(a.slice(4)); return j && meets(j, l) ? a : 'rest'; } return ['class', 'rest', 'tour'].includes(a) ? a : 'rest'; }); };
  const actList = (l) => ['class'].concat(JOBS.filter((j) => meets(j, l)).map((j) => 'job:' + j.id), ['rest', 'tour']);

  // ---- 이야기 진행 ----
  const spotOf = (id) => (window.SPOTS || []).find((q) => q.id === id);
  const spotName = (id) => { const s = spotOf(id); return s ? s.name[lang()] || s.name.ko : id; };
  function isOpen(id) { return st().story.open.includes(id); }
  const targetId = () => { const s = st().story; return s.open.find((id) => !Store.has(id) && spotOf(id)) || null; }; // 열렸지만 아직 가 보지 못한 첫 곳
  const absWeek = () => { const l = st(); return (l.year - 1) * WEEKS + l.week; };
  const target = () => (targetId() ? spotOf(targetId()) : null);
  const refreshWorld = () => { if (window.refreshShopLabels) window.refreshShopLabels(); };
  const letterTitle = (id) => (id === 'garden' ? tr({ ko: '옥상 텃밭 안내', ja: '屋上の畑のご案内', en: 'About the roof garden' }) : id === 'cats' ? tr({ ko: '역 고양이 소동', ja: '駅の猫騒動', en: 'Station cat trouble' }) : id === 'crane' ? tr({ ko: '캐널시티 게임센터', ja: 'キャナルシティのゲーセン', en: 'Canal City arcade' }) : id === 'neighbor' ? tr({ ko: '이웃 주민의 인사', ja: 'ご近所のあいさつ', en: 'Greeting from next door' }) : id === 'school' ? tr({ ko: '일본어 학원 등록', ja: '日本語学校の入学', en: 'Language school' }) : spotName(id));
  function letterOf(id) { const sty = STORY[id]; if (sty) return { from: SENDERS[sty.s], text: sty[lang()] || sty.ko }; const i = CHAIN.indexOf(id), snd = SENDERS[(i < 0 ? 0 : i) % SENDERS.length]; return { from: snd, text: tr(snd.t).replace('{s}', spotName(id)) }; }
  function letterHtml(from, title, text, btn, act, page) {
    return '<div class="farm life"><div class="lLetter"><div class="lFrom"><span class="ic">' + from.e + '</span><div><b>' + esc(title) + '</b></div></div><p>' + esc(text) + '</p></div>' +
      (btn ? '<div class="fBtns"><button class="btnBig p" data-act="' + act + '"' + (page !== undefined ? ' data-p="' + page + '"' : '') + '>' + esc(btn) + '</button></div>' : '') + '</div>';
  }
  function showModalStory(h) { UI.showModal(h); $('modalBody').onclick = onClick; }
  function showIntro(p) {
    if (p === 0 && window.Cutscene) { Cutscene.story('arrive', () => showIntro(1)); return; }
    const t = T(), pg = INTRO[p], last = p === INTRO.length - 1;
    if (pg.from) { showModalStory(letterHtml(pg.from, tr(pg.t) + ' · ' + tr(pg.from.n), tr(pg.d), last ? t.introStart : t.introNext, 'intro', p)); return; }
    showModalStory('<div class="farm life"><div class="lEnd"><div class="lEndIc">' + pg.e + '</div><h3>' + esc(tr(pg.t)) + '</h3><p>' + esc(tr(pg.d)) + '</p></div><div class="fBtns"><button class="btnBig p" data-act="intro" data-p="' + p + '">' + esc(t.introNext) + '</button></div></div>');
    void last;
  }
  function introStep(p) {
    if (p < INTRO.length - 1) { showIntro(p + 1); return; }
    const l = st(), s = l.story; s.intro = true; if (!s.open.includes(CHAIN[0])) s.open.push(CHAIN[0]); s.idx = 1; s.nextAbs = 0;
    save(); UI.closeModal(); refreshWorld(); sfxOk();
  }
  function showMsg(id, act) { const lt = letterOf(id), t = T(); showModalStory(letterHtml(lt.from, t.newMsg + ' · ' + tr(lt.from.n), lt.text, act === 'tutgo' ? t.tutGo : t.gotIt, act || 'storyok')); }
  function onFarm(kind) { // 농장에서 심기·물주기를 하면 튜토리얼이 진행된다
    const s = st().story; if (!s.garden || s.tutDone) return; s.tut[kind] = true;
    if (s.tut.plant && s.tut.water) { s.tutDone = true; save(); UI.toast('🌱 ' + T().tutDone); } else save();
  }
  function tutHtml(l) {
    const s = l.story, t = T(); if (!s.garden || s.tutDone) return '';
    const row = (ok, ic, b, d) => '<div class="fRow2"><span class="ic">' + (ok ? '✅' : ic) + '</span><div class="tx"><b>' + esc(b) + '</b><small>' + esc(d) + '</small></div></div>';
    return '<div class="lTut"><h3>🌱 ' + esc(t.tutTitle) + '</h3><div class="lList">' + row(s.tut.plant, '🌱', t.tut1, t.tut1d) + row(s.tut.water, '💧', t.tut2, t.tut2d) + row(false, '🧺', t.tut3, t.tut3d) + '</div></div>';
  }
  const gameOpen = (id) => (id === 'cats' || id === 'crane' ? !!st().story.unlock[id] : true);
  function deliver() { // 목표가 없고 다음 소식이 올 차례면 편지를 한 통 받는다(열릴 곳을 열고 목표로 삼음)
    const l = st(), s = l.story; if (!s.intro) return false;
    if (s.school) { // 미니게임 입구는 이야기로 하나씩 열린다
      for (const [k, wk] of [['cats', 5], ['crane', 9]]) if (!s.unlock[k] && absWeek() >= wk) { s.unlock[k] = true; s.letters.push(k); save(); showMsg(k); sfxOk(); return true; }
    }
    if (targetId()) return false;
    if (!s.garden) { // 공항을 다녀오면: 집주인이 텃밭 모종을 알리고 심는 법을 배우게 한다
      s.garden = true; s.letters.push('garden'); const fm = window.Farm && Farm.state(); if (fm) { fm.free = (fm.free || 0) + 2; Store.set('farm', fm); }
      save(); showMsg('garden', 'tutgo'); sfxOk(); return true;
    }
    if (!s.tutDone) return false;
    if (s.idx >= 2 && !s.neighbor) { s.neighbor = true; s.letters.push('neighbor'); save(); const lt1 = letterOf('neighbor'), t1 = T(); showModalStory(letterHtml(lt1.from, t1.newMsg + ' · ' + tr(lt1.from.n), lt1.text, t1.gotIt, 'storyok')); sfxOk(); return true; }
    if (s.idx >= 2 && !s.school) { s.school = true; s.jobs = true; s.letters.push('school'); s.nextAbs = absWeek() + GAP; save(); const lt0 = letterOf('school'), t0 = T(), fin0 = () => showModalStory(letterHtml(lt0.from, t0.newMsg + ' · ' + tr(lt0.from.n), lt0.text, t0.gotIt, 'storyok')); if (window.Cutscene) Cutscene.story('school', fin0); else fin0(); sfxOk(); return true; }
    if (s.idx >= CHAIN.length) return false;
    const early = s.idx < 2; // 공항을 다녀오면 곧바로 다음 문자(하카타역)
    if (!early && absWeek() < (s.nextAbs || 0)) return false;
    let id = CHAIN[s.idx]; while (id && !spotOf(id)) { s.idx++; id = CHAIN[s.idx]; } if (!id) return false;
    s.idx++; if (!s.open.includes(id)) s.open.push(id); if (!early) s.nextAbs = absWeek() + GAP; s.letters.push(id); save();
    const lt = letterOf(id), t = T();
    showModalStory(letterHtml(lt.from, t.newMsg + ' · ' + tr(lt.from.n), lt.text, t.gotIt, 'storyok'));
    refreshWorld(); sfxOk(); return true;
  }
  function onVisit(id) { // 명소를 처음 발견했을 때(WalkScene.discover 가 부름)
    const s = st().story; if (!s.open.includes(id)) s.open.push(id);
    save(); track('visit', 1); const nx = targetId(); UI.toast('📍 ' + T().questDone + (nx ? ' → ' + spotName(nx) : ''));
    refreshWorld();
  }
  function updateQuest(px, py) { // 화면 아래 목표 표시: 이름 + 그 방향을 가리키는 화살표
    const box = $('quest'); if (!box) return; const tg = target();
    if (!tg || !st().story.intro || UI.isOpen() || window.MINIGAME_OPEN) { box.style.display = 'none'; return; }
    box.style.display = 'flex';
    const a = Math.atan2(tg.y - py, tg.x - px) * 180 / Math.PI;
    $('qArrow').style.transform = 'rotate(' + a.toFixed(0) + 'deg)';
    const d = Math.hypot(tg.x - px, tg.y - py); $('qText').textContent = spotName(tg.id) + ' · ' + Math.round(d / 10) * 10 + 'm';
  }

  // ---- 농장과의 연결 ----
  const stat = (k) => st().stats[k] || 0;
  function perk(name) { const l = st(); if (name === 'waterOff') return l.stats.sta >= 70 ? 0.3 : l.stats.sta >= 40 ? 0.15 : 0; if (name === 'sellUp') return l.stats.svc / 500; return 0; }
  function onHarvest(id) { const l = st(); l.pantry[id] = Math.min(9, (l.pantry[id] || 0) + 1); save(); track('harvest', 1); } // 수확하면 창고에도 하나 쌓임(먹을 수 있음)

  // ---- 미션(일일·주간·월간): 실제 날짜 기준. 보상은 하루 한도 밖으로 지급 ----
  const MP = (ko, ja, en) => ({ ko, ja, en });
  const MISS = {
    d: { bonus: 10, pool: [
      { id: 'play', ev: 'play', n: 2, r: 8, e: '🎮', t: MP('미니게임 {n}판 하기', 'ミニゲームを{n}回遊ぶ', 'Play {n} mini-games') },
      { id: 'harv', ev: 'harvest', n: 3, r: 8, e: '🌱', t: MP('텃밭에서 {n}개 수확하기', '畑で{n}個収穫する', 'Harvest {n} crops') },
      { id: 'week', ev: 'week', n: 1, r: 6, e: '📅', t: MP('오늘의 한 주 진행하기', '今日の1週間を進める', "Play today's week") },
      { id: 'earn', ev: 'earn', n: 40, r: 8, e: '🪙', t: MP('동전 {n}개 벌기', 'コインを{n}枚稼ぐ', 'Earn {n} coins') },
      { id: 'cls', ev: 'class', n: 1, r: 6, e: '📖', t: MP('일본어 수업 듣기', '日本語レッスンを受ける', 'Take a Japanese class') },
    ] },
    w: { bonus: 30, pool: [
      { id: 'play', ev: 'play', n: 12, r: 30, e: '🎮', t: MP('미니게임 {n}판 하기', 'ミニゲームを{n}回遊ぶ', 'Play {n} mini-games') },
      { id: 'harv', ev: 'harvest', n: 10, r: 30, e: '🌱', t: MP('텃밭에서 {n}개 수확하기', '畑で{n}個収穫する', 'Harvest {n} crops') },
      { id: 'week', ev: 'week', n: 5, r: 35, e: '📅', t: MP('일정 {n}주 진행하기', '予定を{n}週進める', 'Play {n} weeks') },
      { id: 'visit', ev: 'visit', n: 1, r: 30, e: '📍', t: MP('새 명소 {n}곳 발견하기', '新しい名所を{n}か所見つける', 'Discover {n} new landmark') },
      { id: 'cls', ev: 'class', n: 3, r: 25, e: '📖', t: MP('일본어 수업 {n}번 듣기', '日本語レッスンを{n}回受ける', 'Take {n} Japanese classes') },
      { id: 'job', ev: 'job', n: 5, r: 35, e: '🏪', t: MP('알바 {n}번 하기', 'バイトを{n}回する', 'Work {n} shifts') },
    ] },
    m: { bonus: 100, pool: [
      { id: 'play', ev: 'play', n: 50, r: 120, e: '🎮', t: MP('미니게임 {n}판 하기', 'ミニゲームを{n}回遊ぶ', 'Play {n} mini-games') },
      { id: 'harv', ev: 'harvest', n: 40, r: 100, e: '🌱', t: MP('텃밭에서 {n}개 수확하기', '畑で{n}個収穫する', 'Harvest {n} crops') },
      { id: 'week', ev: 'week', n: 20, r: 130, e: '📅', t: MP('일정 {n}주 진행하기', '予定を{n}週進める', 'Play {n} weeks') },
      { id: 'visit', ev: 'visit', n: 5, r: 100, e: '📍', t: MP('새 명소 {n}곳 발견하기', '新しい名所を{n}か所見つける', 'Discover {n} new landmarks') },
      { id: 'earn', ev: 'earn', n: 600, r: 120, e: '🪙', t: MP('동전 {n}개 벌기', 'コインを{n}枚稼ぐ', 'Earn {n} coins') },
      { id: 'job', ev: 'job', n: 20, r: 130, e: '🏪', t: MP('알바 {n}번 하기', 'バイトを{n}回する', 'Work {n} shifts') },
    ] },
  };
  const MT = {
    d: MP('오늘의 미션', '今日のミッション', 'Daily missions'), w: MP('이번 주 미션', '今週のミッション', 'Weekly missions'), m: MP('이번 달 미션', '今月のミッション', 'Monthly missions'),
    claim: MP('받기', '受け取る', 'Claim'), done: MP('완료', '完了', 'Done'), all: MP('모두 완료하면 보너스', '全部達成でボーナス', 'All-clear bonus'), got: MP('보상을 받았어요', '報酬を受け取りました', 'Reward claimed'),
    hint: MP('실제 날짜 기준으로 바뀌어요 (매일 · 월요일 · 매달 1일)', '実際の日付でリセットされます（毎日・月曜・毎月1日）', 'Resets by real date (daily · Monday · 1st of month)'),
  };
  function misKey(k) {
    if (k === 'd') return today();
    if (k === 'm') return today().slice(0, 7);
    const d = new Date(), back = (d.getUTCDay() + 6) % 7; return new Date(d.getTime() - back * 86400000).toISOString().slice(0, 10);
  }
  function misAvail(m) {
    const s = st().story;
    if (m.ev === 'job') return !!s.jobs;
    if (m.ev === 'visit') return !!(s.idx < CHAIN.length || targetId());
    return true;
  }
  function misSync(k) {
    const l = st(); l.mis = l.mis || {}; const key = misKey(k);
    if (!l.mis[k] || l.mis[k].key !== key) {
      const pool = MISS[k].pool.filter(misAvail); let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
      const ids = []; for (let i = 0; i < pool.length && ids.length < 3; i++) ids.push(pool[(h + i * 2 + (i > 0 ? 1 : 0)) % pool.length].id);
      const uniq = ids.filter((v, i, a) => a.indexOf(v) === i); for (let i = 0; uniq.length < Math.min(3, pool.length) && i < pool.length; i++) if (!uniq.includes(pool[i].id)) uniq.push(pool[i].id);
      l.mis[k] = { key, ids: uniq, p: {}, c: {}, all: false };
    }
    return l.mis[k];
  }
  function track(ev, n) {
    const l = st(); if (!l.story.intro || !(n > 0)) return;
    ['d', 'w', 'm'].forEach((k) => { const m = misSync(k); m.p[ev] = (m.p[ev] || 0) + n; }); save();
  }
  const misDef = (k, id) => MISS[k].pool.find((x) => x.id === id);
  const misDone = (k, m, id) => { const d = misDef(k, id); return !!d && (m.p[d.ev] || 0) >= d.n; };
  function misClaimable() { let n = 0; ['d', 'w', 'm'].forEach((k) => { const m = misSync(k); m.ids.forEach((id) => { if (misDone(k, m, id) && !m.c[id]) n++; }); }); return n; }
  function claim(k, id) {
    const m = misSync(k), d = misDef(k, id); if (!d || m.c[id] || !misDone(k, m, id)) return;
    m.c[id] = true; let g = d.r;
    if (!m.all && m.ids.every((x) => m.c[x])) { m.all = true; g += MISS[k].bonus; }
    Store.addCoins(g, 'mission', true); save(); UI.refresh(); UI.toast('🎯 ' + tr(MT.got) + ' +' + g + ' 🪙'); sfxOk(); render();
  }
  function misHtml() {
    let h = '';
    ['d', 'w', 'm'].forEach((k) => {
      const m = misSync(k), allClaimed = m.ids.every((x) => m.c[x]);
      h += '<h3>' + esc(tr(MT[k])) + '</h3><div class="lList">' + m.ids.map((id) => {
        const d = misDef(k, id), p = Math.min(m.p[d.ev] || 0, d.n), ok = p >= d.n, got = !!m.c[id];
        return '<div class="fRow2"><span class="ic">' + (got ? '✅' : d.e) + '</span><div class="tx"><b>' + esc(tr(d.t).replace('{n}', d.n)) + '</b><small>+' + d.r + ' 🪙 · ' + p + ' / ' + d.n + '</small><div class="fBar"><i style="width:' + Math.round(p / d.n * 100) + '%"></i></div></div>' +
          (got ? '<span class="chev">' + esc(tr(MT.done)) + '</span>' : ok ? '<button class="btnS btnP" data-act="mclaim" data-k="' + k + '" data-id="' + id + '">' + esc(tr(MT.claim)) + '</button>' : '') + '</div>';
      }).join('') + '</div><p class="fHint">' + esc(tr(MT.all)) + ' +' + MISS[k].bonus + ' 🪙' + (allClaimed ? ' · ✅' : '') + '</p>';
    });
    return h + '<p class="fHint">' + esc(tr(MT.hint)) + '</p>';
  }

  // ---- 주 진행 ----
  function pickEvent(l) { const n = (l.year - 1) * 13 + Math.floor((l.week - 1) / 4); return n % EVENTS.length; }
  // 하루 = 한 주. 일정 3칸이 실제 시간으로 4시간씩 차례로 진행되고, 칸이 끝날 때마다 그 칸의 결과가 반영된다(접속하지 않아도 시간이 지나면 처리).
  function startWeek() {
    const l = st(); if (!canPlay()) return;
    planOk(l);
    l.run = { t0: Date.now(), plan: l.plan.slice(), n: 0, res: { year: l.year, week: l.week, lines: [], wage: 0, paid: 0, capHit: false, jobs: l.plan.filter((x) => x.startsWith('job:')).map((x) => x.slice(4)).filter((v, i, arr) => arr.indexOf(v) === i) } };
    l.lastDay = today(); save(); settle(); sfxOk(); render();
  }
  function applySlot(l, r) {
    const a = r.plan[r.n], wageMul = l.fat >= 80 ? 0.6 : l.fat >= 60 ? 0.85 : 1, classMul = l.hs >= 80 ? 0.5 : 1;
    let g, wage = 0, eat = null;
    if (a === 'class') g = { jp: Math.round(4 * classMul), fat: 8 };
    else if (a === 'rest') { g = { fat: -25, hs: -6 }; for (const c of EAT_ORDER) { if ((l.pantry[c] || 0) > 0) { eat = c; l.pantry[c]--; break; } } }
    else if (a === 'tour') g = { hs: -14, chm: 3, fat: 6 };
    else { const j = jobOf(a.slice(4)); wage = Math.round(j.base * (1 + (l.stats.jp + l.stats.svc) / 200) * wageMul); g = Object.assign({ fat: 12, hs: 3 }, j.gain); }
    const d = Object.assign({}, g); if (eat) Object.keys(EAT[eat]).forEach((k) => { d[k] = (d[k] || 0) + EAT[eat][k]; });
    ['jp', 'sta', 'svc', 'chm'].forEach((k) => { l.stats[k] = clamp(l.stats[k] + (d[k] || 0)); });
    l.fat = clamp(l.fat + (d.fat || 0)); l.hs = clamp(l.hs + (d.hs || 0));
    r.res.lines.push({ a, d: g, eat, wage: wage || undefined });
    if (wage) { const p = pay(wage); r.res.wage += wage; r.res.paid += p; if (p < wage) r.res.capHit = true; }
    if (a === 'class') track('class', 1); else if (a.startsWith('job:')) track('job', 1);
  }
  function finishWeek(l, r) {
    l.fat = clamp(l.fat - 5); l.hs = clamp(l.hs + 2); // 한 주를 보내며 자연스럽게 생기는 변화
    l.last = r.res; l.run = null; track('week', 1);
    if (l.week >= WEEKS) { l.end = makeEnding(l); } else { l.week++; if ((l.week - 1) % 4 === 0) l.ev = { i: pickEvent(l) }; }
    sfxOk();
  }
  function settle() { // 지난 시간만큼 칸을 처리. 바뀐 게 있으면 true
    const l = st(), r = l.run; if (!r) return false; let ch = false;
    while (r.n < SLOTS && Date.now() >= r.t0 + (r.n + 1) * SLOT_MS) { applySlot(l, r); r.n++; ch = true; }
    if (r.n >= SLOTS) { finishWeek(l, r); ch = true; }
    if (ch) save(); return ch;
  }
  const RT = {
    now: MP('지금', '今', 'Now'), ing: MP('{n} 중', '{n}中', '{n} in progress'), next: MP('다음 칸까지 {t}', '次のマスまで {t}', 'Next slot in {t}'),
    hint: MP('칸마다 실제 시간으로 4시간씩 걸려요. 앱을 꺼 두어도 시간이 지나면 진행돼요.', '1マスにつき実時間で4時間かかります。アプリを閉じていても時間が経てば進みます。', 'Each slot takes 4 real hours. It keeps going even when the app is closed.'),
    wait: MP('대기', '待機', 'Waiting'), doing: MP('진행 중', '進行中', 'In progress'),
  };
  function fmtMs(ms) { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60), mm = m % 60, L = lang(); return L === 'ja' ? (h ? h + '時間' : '') + mm + '分' : L === 'en' ? (h ? h + 'h ' : '') + mm + 'm' : (h ? h + '시간 ' : '') + mm + '분'; }
  // 도트 아이콘(16x16): 이모지 대신 코드로 그린 픽셀 그림. 지도 위 말풍선과 허브 카드가 같이 쓴다.
  const K = '#2b2b3a';
  const ICON_DRAW = {
    class(p) { p(1, 3, 14, 11, K); p(2, 4, 6, 8, '#fff7e0'); p(8, 4, 6, 8, '#fff7e0'); p(7, 4, 2, 8, '#d9c9a3'); [6, 8, 10].forEach((y) => { p(3, y, 4, 1, '#94a3b8'); p(9, y, 4, 1, '#94a3b8'); }); p(1, 12, 14, 2, '#3b82f6'); p(1, 14, 14, 1, K); },
    store(p) { p(2, 2, 12, 12, K); p(3, 7, 10, 6, '#eef2f7'); for (let i = 0; i < 6; i++) p(3 + i * 2, 3, 2, 4, i % 2 ? '#fff' : '#e5484d'); p(6, 9, 4, 4, '#7dd3fc'); p(4, 8, 1, 2, '#94a3b8'); p(11, 8, 1, 2, '#94a3b8'); p(2, 14, 12, 1, K); },
    fish(p) { p(2, 5, 10, 7, K); p(3, 6, 8, 5, '#38bdf8'); p(4, 6, 6, 1, '#7dd3fc'); p(12, 4, 3, 9, K); p(12, 5, 2, 7, '#38bdf8'); p(5, 7, 1, 1, K); p(3, 12, 2, 1, K); },
    work(p) { p(6, 3, 4, 3, K); p(7, 4, 2, 1, '#fff'); p(2, 6, 12, 8, K); p(3, 7, 10, 6, '#b7791f'); p(3, 9, 10, 1, K); p(7, 9, 2, 2, '#ffd84d'); },
    rest(p) { for (let y = 2; y <= 12; y++) { const h = Math.floor((y - 2) * 0.62) + 1; p(8 - h - 1, y, h * 2 + 2, 1, K); p(8 - h, y, h * 2, 1, '#fff'); } p(2, 13, 12, 1, K); p(6, 9, 4, 4, '#1f2937'); p(7, 7, 2, 1, '#cbd5e1'); },
    tour(p) { p(4, 3, 4, 2, K); p(2, 5, 12, 9, K); p(3, 6, 10, 7, '#64748b'); p(5, 7, 6, 5, K); p(6, 8, 4, 3, '#7dd3fc'); p(7, 8, 2, 1, '#fff'); p(11, 6, 2, 1, '#ffd84d'); },
  };
  const pixOf = (a) => (a === 'class' ? 'class' : a === 'rest' ? 'rest' : a === 'tour' ? 'tour' : a === 'job:crane' ? 'store' : a === 'job:fishing' ? 'fish' : 'work');
  const iconCache = {};
  function iconCanvas(key) { // 16x16 캔버스(캐시 없음, 호출한 쪽이 보관)
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
    (ICON_DRAW[key] || ICON_DRAW.work)((a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); return c;
  }
  const iconUrl = (key) => iconCache[key] || (iconCache[key] = iconCanvas(key).toDataURL());
  function activity() { // 지금 하고 있는 활동(지도 위 캐릭터·허브 카드에 보여 줌). 없으면 null
    const l = st(), r = l.run; if (!r) return null; const a = r.plan[Math.min(r.n, SLOTS - 1)];
    return { a, kind: a.startsWith('job:') ? 'job' : a, icon: actIcon(a), pix: pixOf(a), name: actName(a), i: r.n };
  }
  function runHtml(l) {
    const r = l.run, ac = activity(), left = r.t0 + (r.n + 1) * SLOT_MS - Date.now(), f = Math.max(0, Math.min(1, 1 - left / SLOT_MS));
    let h = '<div class="lNow"><div class="lNowIc k_' + ac.kind + '"><img class="lPix" src="' + iconUrl(ac.pix) + '" alt=""></div><div class="tx"><small>' + esc(tr(RT.now)) + '</small><b>' + esc(tr(RT.ing).replace('{n}', ac.name)) + '</b><div class="fBar"><i id="lRunBar" style="width:' + Math.round(f * 100) + '%"></i></div><small id="lRunTime">' + esc(tr(RT.next).replace('{t}', fmtMs(left))) + '</small></div></div>';
    h += '<div class="lList">' + r.plan.map((a, i) => {
      const done = i < r.n, cur = i === r.n, ln = r.res.lines[i];
      const sub = done && ln ? dText(ln.d) + (ln.wage ? ' · +' + ln.wage + ' 🪙' : '') : planDesc(a, l);
      return '<div class="fRow2"><span class="ic">' + (done ? '✅' : actIcon(a)) + '</span><div class="tx"><b>' + esc(actName(a)) + '</b><small>' + esc(sub) + '</small></div><span class="chev">' + esc(done ? '' : cur ? tr(RT.doing) : tr(RT.wait)) + '</span></div>';
    }).join('') + '</div><p class="fHint">' + esc(tr(RT.hint)) + '</p>';
    return h;
  }
  function updateRun() { const r = st().run, bar = $('lRunBar'); if (!r || !bar) return; const left = r.t0 + (r.n + 1) * SLOT_MS - Date.now(); bar.style.width = Math.round(Math.max(0, Math.min(1, 1 - left / SLOT_MS)) * 100) + '%'; const tm = $('lRunTime'); if (tm) tm.textContent = tr(RT.next).replace('{t}', fmtMs(left)); }
  function makeEnding(l) {
    const s = l.stats; let key = 'steady';
    const best = [['interp', s.jp], ['host', s.svc], ['athlete', s.sta], ['traveler', s.chm]].sort((a, b) => b[1] - a[1])[0];
    if (l.hs >= 75) key = 'burnout'; else if (best[1] >= 50) key = best[0];
    return { key, year: l.year, stats: Object.assign({}, s) };
  }
  function nextYear() {
    const l = st(); if (!l.end) return;
    Store.addCoins(END_BONUS, 'life', true); // 연말 결산 보너스(1년에 한 번이라 하루 한도 밖)
    l.endings.push({ year: l.end.year, key: l.end.key });
    l.year++; l.week = 1; l.end = null; l.fat = Math.min(l.fat, 20); l.hs = Math.min(l.hs, 25);
    save(); UI.refresh(); sfxOk(); render();
  }
  function choose(i) {
    const l = st(); if (!l.ev) return; const e = EVENTS[l.ev.i], a = e.a[i]; if (!a) return;
    if (a.cost && !Store.spend(a.cost)) { UI.toast(T().needCoins); return; }
    Object.keys(a.fx || {}).forEach((k) => { if (k === 'fat') l.fat = clamp(l.fat + a.fx[k]); else if (k === 'hs') l.hs = clamp(l.hs + a.fx[k]); else l.stats[k] = clamp(l.stats[k] + a.fx[k]); });
    Object.keys(a.pantry || {}).forEach((c) => { l.pantry[c] = Math.min(9, (l.pantry[c] || 0) + a.pantry[c]); });
    if (a.coins) pay(a.coins);
    l.ev = null; save(); UI.refresh(); render();
  }
  function cycle(i) {
    const l = st(); if (!canPlay()) return; planOk(l); const list = actList(l), at = list.indexOf(l.plan[i]);
    l.plan[i] = list[(at + 1) % list.length]; save(); render();
  }
  function play(id) { const j = jobOf(id); if (!j) return; UI.closeModal(); j.g().start(); }
  const sfxOk = () => { if (window.sfx) { window.sfx(659, 0.1); setTimeout(() => window.sfx(988, 0.16), 110); } };

  // ---- 화면 ----
  const actName = (a) => (a.startsWith('job:') ? tr(jobOf(a.slice(4)).n) : T()[a]);
  const actIcon = (a) => (a === 'class' ? '📖' : a === 'rest' ? '🍙' : a === 'tour' ? '🚶' : jobOf(a.slice(4)).e);
  const actDesc = (a) => (a.startsWith('job:') ? T().jobD(jobOf(a.slice(4)).base) : T()[a + 'D']);
  function dText(d) { return ['jp', 'sta', 'svc', 'chm', 'fat', 'hs'].filter((k) => d[k]).map((k) => tr(STAT[k].n) + ' ' + (d[k] > 0 ? '+' : '') + d[k]).join(' · '); }
  function planDesc(a, l) { // 칸마다 이번 주에 변하는 수치를 미리 보여 줌(startWeek 과 같은 계산)
    const wageMul = l.fat >= 80 ? 0.6 : l.fat >= 60 ? 0.85 : 1, classMul = l.hs >= 80 ? 0.5 : 1; let d, extra = '';
    if (a === 'class') d = { jp: Math.round(4 * classMul), fat: 8 };
    else if (a === 'rest') { d = { fat: -25, hs: -6 }; const eat = EAT_ORDER.find((c) => (l.pantry[c] || 0) > 0); if (eat) { Object.keys(EAT[eat]).forEach((k) => { d[k] = (d[k] || 0) + EAT[eat][k]; }); extra = ' · ' + cropName(eat); } }
    else if (a === 'tour') d = { hs: -14, chm: 3, fat: 6 };
    else { const j = jobOf(a.slice(4)); d = Object.assign({ fat: 12, hs: 3 }, j.gain); extra = ' · ≈' + Math.round(j.base * (1 + (l.stats.jp + l.stats.svc) / 200) * wageMul) + ' 🪙'; }
    return dText(d) + extra;
  }
  function bar(label, v, color) { return '<div class="lBar"><span>' + esc(label) + '</span><div class="fBar"><i style="width:' + v + '%' + (color ? ';background:' + color : '') + '"></i></div><b>' + v + '</b></div>'; }
  function crops() { return (window.Farm && Farm.CROPS) || []; }
  const cropName = (id) => { const c = crops().find((x) => x.id === id); return c ? c.e + ' ' + tr(c.n) : id; };

  function weekHtml(l) {
    const t = T();
    if (l.end) {
      const e = ENDINGS[l.end.key], s = l.end.stats;
      return '<div class="lEnd"><div class="lEndIc">' + e.e + '</div><small>' + esc(t.endKind) + '</small><h3>' + esc(tr(e.n)) + '</h3><p>' + esc(t.endTitle.replace('{y}', l.end.year)) + '</p></div>' +
        '<div class="fStats"><div><small>' + esc(tr(STAT.jp.n)) + ' / ' + esc(tr(STAT.svc.n)) + '</small><b>' + s.jp + '<i> / ' + s.svc + '</i></b></div><div><small>' + esc(tr(STAT.sta.n)) + ' / ' + esc(tr(STAT.chm.n)) + '</small><b>' + s.sta + '<i> / ' + s.chm + '</i></b></div></div>' +
        '<p class="fHint">' + esc(t.endBonus) + ' +' + END_BONUS + ' 🪙<br>' + esc(t.endNote) + '</p><div class="fBtns"><button class="btnBig p" data-act="next">' + esc(t.endNext.replace('{n}', l.year + 1)) + '</button></div>';
    }
    if (l.ev) {
      const e = EVENTS[l.ev.i];
      return '<div class="lEv"><small>' + esc(t.event) + '</small><h3>' + esc(tr(e.t)) + '</h3><p>' + esc(tr(e.d)) + '</p></div><div class="fBtns">' +
        e.a.map((a, i) => '<button class="btnBig ' + (i ? 's' : 'p') + '" data-act="ev" data-i="' + i + '">' + esc(tr(a.l)) + '</button>').join('') + '</div>';
    }
    let h = '';
    { const tg = target(), s = l.story;
      h += '<div class="lGoal"><small>📍 ' + esc(t.goal) + '</small><b>' + esc(s.garden && !s.tutDone ? t.tutGoal : tg ? spotName(tg.id) : (s.idx >= CHAIN.length ? t.goalAll : t.goalNone)) + '</b></div>'; }
    if (l.run) h += runHtml(l);
    else if (canPlay()) {
      planOk(l);
      h += '<h3>' + esc(t.plan) + '</h3><div class="lList">' + l.plan.map((a, i) => '<div class="fRow2 tap" data-act="slot" data-i="' + i + '"><span class="ic">' + actIcon(a) + '</span><div class="tx"><b>' + esc(actName(a)) + '</b><small>' + esc(planDesc(a, l)) + '</small></div><span class="chev">⇄</span></div>').join('') + '</div>';
      const lock = l.story.jobs ? JOBS.find((j) => !meets(j, l)) : null;
      if (!l.story.jobs) h += '<p class="fSeedInfo">' + esc(t.jobLock) + '</p>';
      if (lock) { const k = Object.keys(lock.need)[0]; h += '<p class="fSeedInfo">' + esc(t.locked.replace('{n}', tr(lock.n)).replace('{s}', tr(STAT[k].n)).replace('{v}', lock.need[k])) + '</p>'; }
      h += '<p class="fHint">' + esc(t.planHint) + '</p><div class="fBtns"><button class="btnBig p" data-act="go">' + esc(t.go) + '</button></div>';
    } else if (l.last) {
      const r = l.last;
      h += '<h3>' + esc(t.result) + ' · ' + esc(t.date(r.year, r.week)) + '</h3><div class="lList">' + r.lines.map((ln) => {
        let sub = dText(ln.d); if (ln.a === 'rest') sub += ' · ' + (ln.eat ? t.ate.replace('{c}', cropName(ln.eat)) : t.noate);
        return '<div class="fRow2"><span class="ic">' + actIcon(ln.a) + '</span><div class="tx"><b>' + esc(actName(ln.a)) + (ln.wage ? ' <em class="lWage">+' + ln.wage + ' 🪙</em>' : '') + '</b><small>' + esc(sub) + '</small></div></div>';
      }).join('') + '</div>';
      h += '<div class="fStats"><div><small>' + esc(t.total) + '</small><b>+' + r.paid + '<i> 🪙</i></b></div><div><small>' + esc(t.capLeft) + '</small><b>' + l.daily.earned + '<i> / ' + LIFE_CAP + '</i></b></div></div>';
      if (r.capHit) h += '<p class="fSeedInfo">' + esc(t.capHit) + '</p>';
      if (r.jobs.length) h += '<h3>' + esc(t.bonus) + '</h3><p class="fHint">' + esc(t.bonusHint) + '</p><div class="fBtns">' + r.jobs.map((id) => '<button class="btnBig s" data-act="play" data-g="' + id + '">' + jobOf(id).e + ' ' + esc(tr(jobOf(id).n)) + '</button>').join('') + '</div>';
      h += '<p class="fHint">' + esc(t.next) + '</p>';
    } else h += '<p class="fHint">' + esc(t.next) + '</p>';
    return h;
  }
  function meHtml(l) {
    const t = T(); let h = '<h3>' + esc(t.status) + '</h3><div class="lBars">';
    ['jp', 'sta', 'svc', 'chm'].forEach((k) => { h += bar(STAT[k].e + ' ' + tr(STAT[k].n), l.stats[k]); });
    h += bar(STAT.fat.e + ' ' + tr(STAT.fat.n), l.fat, '#f04452') + bar(STAT.hs.e + ' ' + tr(STAT.hs.n), l.hs, '#f59f00') + '</div>';
    const pw = Math.round(perk('waterOff') * 100), ps = Math.round(perk('sellUp') * 1000) / 10;
    h += '<h3>' + esc(t.perks) + '</h3><p class="fSeedInfo">💧 ' + esc(t.perkWater.replace('{n}', pw)) + ' · 🧺 ' + esc(t.perkSell.replace('{n}', ps)) + '</p>';
    const nxt = crops().find((c) => c.jp > 0 && l.stats.jp < c.jp); if (nxt) h += '<p class="fHint">' + esc(t.unlockJp.replace('{n}', nxt.jp).replace('{c}', cropName(nxt.id))) + '</p>';
    h += '<h3>' + esc(t.pantry) + '</h3><p class="fSeedInfo">' + (Object.keys(l.pantry).filter((c) => l.pantry[c] > 0).map((c) => esc(cropName(c)) + ' ×' + l.pantry[c]).join('  ') || esc(t.empty)) + '</p>';
    const L2 = l.story.letters.slice(-6).reverse();
    h += '<h3>' + esc(t.letters) + '</h3><div class="lList">' + (L2.length ? L2.map((id) => { const lt = letterOf(id); return '<div class="fRow2 tap" data-act="letter" data-id="' + id + '"><span class="ic">' + lt.from.e + '</span><div class="tx"><b>' + esc(letterTitle(id)) + '</b><small>' + esc(tr(lt.from.n)) + '</small></div><span class="chev">›</span></div>'; }).join('') : '<p class="fSeedInfo">' + esc(t.noLetters) + '</p>') + '</div>';
    h += '<h3>' + esc(t.endings) + '</h3><p class="fSeedInfo">' + (l.endings.length ? l.endings.map((e) => ENDINGS[e.key].e + ' ' + e.year + '·' + esc(tr(ENDINGS[e.key].n))).join('<br>') : esc(t.none)) + '</p>';
    return h;
  }
  function render() {
    settle(); const l = st(), t = T();
    if (tab === 'week' && window.Cutscene) { // 새 이벤트·연말 결산은 도트 컷신을 먼저 보여 준다
      if (l.end && !l.end.seen) { l.end.seen = true; save(); Cutscene.story('newyear', () => render()); return; }
      if (!l.end && l.ev && !l.ev.seen) { l.ev.seen = true; save(); Cutscene.event(l.ev.i, () => render()); return; }
    }
    const sc = $('modalBody').scrollTop;
    let h = '<div class="farm life"><div class="fHead"><div><h2>' + esc(t.title) + '</h2><p>' + esc(t.date(l.year, l.week)) + '</p></div><div class="fCoin">🪙 ' + Store.coins() + '</div></div>';
    h += '<div class="lTabs">' + ['week', 'mis', 'farm', 'me'].map((k) => '<button class="lTab' + (tab === k ? ' sel' : '') + '" data-act="tab" data-t="' + k + '">' + esc(t.tabs[k]) + ((k === 'week' && canPlay()) ? ' <i class="dot"></i>' : '') + ((k === 'mis' && misClaimable()) ? ' <i class="dot"></i>' : '') + ((k === 'farm' && window.Farm && Farm.readyCount() ? ' <i class="dot"></i>' : '')) + '</button>').join('') + '</div>';
    h += tab === 'week' ? weekHtml(l) : tab === 'mis' ? misHtml() : tab === 'farm' ? tutHtml(l) + Farm.html(true) : meHtml(l);
    h += '</div>';
    UI.showModal(h); $('modalBody').onclick = onClick; $('modalBody').scrollTop = sc;
  }
  function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el) return; e.stopPropagation();
    const a = el.dataset.act;
    if (a === 'tab') { tab = el.dataset.t; render(); }
    else if (a === 'slot') cycle(+el.dataset.i);
    else if (a === 'go') startWeek();
    else if (a === 'ev') choose(+el.dataset.i);
    else if (a === 'next') nextYear();
    else if (a === 'play') play(el.dataset.g);
    else if (a === 'mclaim') claim(el.dataset.k, el.dataset.id);
    else if (a === 'close') UI.closeModal();
    else if (a === 'intro') introStep(+el.dataset.p);
    else if (a === 'storyok') UI.closeModal();
    else if (a === 'tutgo') open('farm');
    else if (a === 'letter') { const lt = letterOf(el.dataset.id), t = T(); showModalStory(letterHtml(lt.from, tr(lt.from.n), lt.text, '', 'close')); }
    else if (tab === 'farm' && window.Farm) Farm.handle(el);
  }
  function open(k) { if (k) tab = k; render(); }

  // ---- 허브 버튼의 배지: 수확할 작물 수 + 새 주 진행 가능 ----
  function tick() {
    if (settle()) { if (UI.isOpen() && $('modalBody').querySelector('.lTabs')) render(); } else updateRun();
    if (!UI.isOpen() && !window.MINIGAME_OPEN) { const s = st().story; if (!s.intro) showIntro(0); else deliver(); }
    const b = $('btnLife'); if (!b) return; const n = (window.Farm ? Farm.readyCount() : 0) + ((canPlay() || st().ev || st().end) ? 1 : 0) + misClaimable(); b.dataset.n = n; }
  function init() {
    const b = $('btnLife'); if (b) b.onclick = () => open();
    const _ac = Store.addCoins; Store.addCoins = function (n, src, bypass) { const g = _ac.call(Store, n, src, bypass); if (src !== 'mission' && g > 0) { track('earn', g); if (['fishing', 'crane', 'cats', 'hurdle', 'wash'].includes(src)) track('play', 1); } return g; };
    const at = $('attrib'); if (at) { at.onclick = () => { at.classList.toggle('open'); clearTimeout(at._t); if (at.classList.contains('open')) at._t = setTimeout(() => at.classList.remove('open'), 5000); }; }
    st(); planOk(st()); tick(); setInterval(tick, 1500);
  }
  return { init, open, render, activity, iconCanvas, onFarm, gameOpen, stat, perk, onHarvest, isOpen, target, onVisit, updateQuest, state: () => st() };
})();
Life.init();
