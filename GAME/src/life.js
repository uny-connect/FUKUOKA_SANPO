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
    ko: { title: '워홀 일기', date: (y, w) => y + '년차 · ' + Math.ceil(w / (52 / 12)) + '월 · ' + w + '주', tabs: { week: '이번 주', mis: '미션', farm: '텃밭', dress: '꾸미기', me: '내 정보' }, close: '닫기',
      class: '일본어 수업', rest: '휴식·식사', tour: '관광·산책', classD: '일본어↑ · 피로↑', restD: '피로↓ · 향수병↓ (텃밭에서 딴 걸 먹으면 더 좋아요)', tourD: '향수병↓ · 매력↑', jobD: (b) => '기본 약 ' + b + ' 🪙 · 피로↑',
      plan: '이번 주 일정', planHint: '칸을 누르면 다른 활동으로 바뀌어요. 하루에 한 주씩 진행해요. 한 주가 끝나면 피로 −5, 향수병 +2가 자동으로 더해져요.', go: '이번 주 시작', locked: '🔒 {n}: {s} {v} 필요', wageLine: '수입', capLeft: '오늘 워홀 수입 한도',
      done: '오늘의 한 주를 마쳤어요', next: '다음 주는 내일 시작돼요. 그동안 텃밭을 돌봐요 🌱', result: '지난 일정 결과', total: '이번 주 수입', capHit: '오늘 워홀 수입 한도에 도달했어요', bonus: '추가 근무(미니게임)', bonusHint: '직접 일하면 미니게임으로 동전을 더 벌어요.',
      ate: '텃밭에서 딴 {c}, 맛있게 먹었어요', noate: '먹을 것이 없었어요(텃밭에서 수확하면 먹을 수 있어요)', event: '이번 달 이야기', needCoins: '동전이 부족해요',
      endTitle: '{y}년차 결산', endKind: '올해의 칭호', endBonus: '결산 보너스', endNext: '{n}년차 시작', endNote: '워홀 생활은 계속돼요. 동전과 텃밭, 능력치는 그대로예요.',
      me: '내 정보', status: '상태', perks: '혜택', perkWater: '물주기 {n}% 할인', perkSell: '수확 값 +{n}%', pantry: '창고(텃밭에서 수확)', empty: '아직 없어요', endings: '지난 결산', none: '아직 결산이 없어요',
      unlockJp: '일본어 {n} 이상이면 {c} 씨앗이 열려요' },
    ja: { title: 'ワーホリ日記', date: (y, w) => y + '年目 · ' + Math.ceil(w / (52 / 12)) + '月 · ' + w + '週', tabs: { week: '今週', mis: 'ミッション', farm: '畑', dress: 'おしゃれ', me: 'ステータス' }, close: '閉じる',
      class: '日本語レッスン', rest: '休息・食事', tour: '観光・散歩', classD: '日本語↑ · 疲れ↑', restD: '疲れ↓ · ホームシック↓（畑の作物を食べるともっと効果）', tourD: 'ホームシック↓ · 魅力↑', jobD: (b) => '基本 約' + b + ' 🪙 · 疲れ↑',
      plan: '今週の予定', planHint: 'マスをタップすると別の活動に変わります。1日に1週ずつ進みます。1週間ごとに疲れ −5、ホームシック +2 が別に加わります。', go: '今週をスタート', locked: '🔒 {n}：{s} {v} 必要', wageLine: '収入', capLeft: '今日のワーホリ収入の上限',
      done: '今日の1週間は終わりました', next: '次の週は明日から。畑のお世話をしましょう 🌱', result: '前回の結果', total: '今週の収入', capHit: '今日のワーホリ収入の上限に達しました', bonus: '追加勤務（ミニゲーム）', bonusHint: '自分で働くとミニゲームでコインがもっと稼げます。',
      ate: '畑の{c}を食べました', noate: '食べるものがありませんでした（畑で収穫すると食べられます）', event: '今月のできごと', needCoins: 'コインが足りません',
      endTitle: '{y}年目のまとめ', endKind: '今年の称号', endBonus: 'まとめボーナス', endNext: '{n}年目スタート', endNote: 'ワーホリ生活は続きます。コインも畑も能力もそのままです。',
      me: 'ステータス', status: '状態', perks: '特典', perkWater: '水やり {n}% 割引', perkSell: '収穫の値 +{n}%', pantry: '倉庫（畑で収穫）', empty: 'まだありません', endings: '過去のまとめ', none: 'まだまとめはありません',
      unlockJp: '日本語 {n} 以上で {c} の種が解放されます' },
    en: { title: 'Working Holiday Diary', date: (y, w) => 'Year ' + y + ' · Month ' + Math.ceil(w / (52 / 12)) + ' · Wk ' + w, tabs: { week: 'This week', mis: 'Missions', farm: 'Garden', dress: 'Style', me: 'Me' }, close: 'Close',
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
      a: [{ l: { ko: '고맙게 받는다', ja: 'ありがたくもらう', en: 'Accept gratefully' }, fx: { hs: -4 }, pantry: { strawberry: 2 } }, { l: { ko: '일본어로 인사만 하고 사양한다', ja: '日本語で挨拶して遠慮', en: 'Greet in Japanese, politely decline' }, fx: { jp: 2 } }] },
    { t: { ko: '오호리 공원의 벚꽃', ja: '大濠公園の桜', en: 'Cherry blossoms at Ohori' }, d: { ko: '벚꽃이 활짝 폈어요. 하나미 갈까요, 일할까요?', ja: '桜が満開です。お花見に行く？それとも働く？', en: 'The cherry blossoms are out. Go hanami, or work?' },
      a: [{ l: { ko: '하나미 가기', ja: 'お花見に行く', en: 'Go hanami' }, fx: { chm: 4, hs: -10, fat: 4 } }, { l: { ko: '알바 하기', ja: 'バイトをする', en: 'Work extra' }, fx: { fat: 8 }, coins: 8 }] },
    { t: { ko: 'JLPT 시험 공고', ja: 'JLPTのお知らせ', en: 'JLPT announcement' }, d: { ko: '일본어 능력시험 접수가 시작됐어요.', ja: '日本語能力試験の受付が始まりました。', en: 'Registration for the Japanese test has opened.' },
      a: [{ l: { ko: '응시한다 (🪙−5)', ja: '受験する（🪙−5）', en: 'Take it (🪙−5)' }, cost: 5, fx: { jp: 6, fat: 6 } }, { l: { ko: '다음에 본다', ja: '次回にする', en: 'Maybe next time' }, fx: {} }] },
    { t: { ko: '태풍이 와요', ja: '台風接近', en: 'Typhoon coming' }, d: { ko: '태풍이 다가와요. 집에서 쉴까요, 텃밭을 지킬까요?', ja: '台風が近づいています。家で休む？畑を守る？', en: 'A typhoon is coming. Stay in, or guard your garden?' },
      a: [{ l: { ko: '집에서 푹 쉰다', ja: '家でゆっくり', en: 'Rest at home' }, fx: { fat: -15 } }, { l: { ko: '텃밭을 지킨다', ja: '畑を守る', en: 'Guard the garden' }, fx: { sta: 1, fat: 8 }, pantry: { plum: 1 } }] },
    { t: { ko: '동료의 이자카야 초대', ja: '同僚の居酒屋の誘い', en: 'Izakaya invite' }, d: { ko: '알바 동료가 이자카야에 가자고 해요.', ja: 'バイト仲間が居酒屋に誘ってくれました。', en: 'A coworker invites you to an izakaya.' },
      a: [{ l: { ko: '간다 (🪙−8)', ja: '行く（🪙−8）', en: 'Go (🪙−8)' }, cost: 8, fx: { svc: 3, chm: 3, hs: -8 } }, { l: { ko: '피곤해서 거절', ja: '疲れているので断る', en: 'Decline, tired' }, fx: { hs: 3 } }] },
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
      a: [{ l: { ko: '병원에 간다 (🪙−6)', ja: '病院に行く（🪙−6）', en: 'See a doctor (🪙−6)' }, cost: 6, fx: { fat: -20 } }, { l: { ko: '버텨 본다', ja: '我慢する', en: 'Tough it out' }, fx: { sta: -2, fat: 10 } }] },
    { t: { ko: '온천 여행 초대', ja: '温泉旅行のお誘い', en: 'Hot spring trip' }, d: { ko: '친구가 후츠카이치 온천에 가자고 해요.', ja: '友達が二日市温泉に誘ってくれました。', en: 'A friend invites you to a hot spring.' },
      a: [{ l: { ko: '간다 (🪙−10)', ja: '行く（🪙−10）', en: 'Go (🪙−10)' }, cost: 10, fx: { hs: -18, fat: -15, chm: 1 } }, { l: { ko: '다음에 간다', ja: 'また今度', en: 'Next time' }, fx: {} }] },
  ];

  // ---- 이야기: 명소는 처음엔 잠겨 있고, 편지·메시지를 받으면 그 장소가 열린다(목표 📍) ----
  const CHAIN = ['airport', 'hakata', 'canal', 'tenjin', 'nakasu', 'kushida', 'tochoji', 'riverain', 'akarenga', 'cityhall', 'ohori', 'maizuru', 'dazaifu', 'stadium', 'kenbi', 'zoo', 'library', 'fam', 'museum', 'tower', 'marizon', 'hawks', 'marinemesse', 'porttower'];
  const GAP = 2; // 게임 시간으로 2주마다 새 장소(22곳 × 2주 = 44주, 첫 해 안에 모두 열림)
  const SENDERS = [
    { e: '👵', av: { hair: '#eeeeee', top: '#d6728a', bun: true }, n: { ko: '집주인 사사키 할머니', ja: '大家の佐々木さん', en: 'Landlady Ms. Sasaki' }, t: { ko: "{s}, 가 봤나? 날씨 좋은 날 다녀오렴.", ja: "{s}には行きましたか？天気のいい日にどうぞ。", en: "Been to {s}? Go on a sunny day." } },
    { e: '🧑‍🍳', av: { hair: '#6b3f26', top: '#2fbf71' }, n: { ko: '알바 동료 하루카', ja: 'バイト仲間のはるか', en: 'Coworker Haruka' }, t: { ko: "{s} 가 봤어? 나 거기 정말 좋아해!", ja: "{s}行ってみた？私すごく好きなんだ！", en: "Been to {s}? I love it there!" } },
    { e: '👩‍🏫', av: { hair: '#222222', top: '#4a5568', glasses: true }, n: { ko: '일본어 선생님 다나카', ja: '日本語の田中先生', en: 'Teacher Tanaka' }, t: { ko: "다음 수업 주제는 「{s}」예요. 가서 간판을 읽어 보세요.", ja: "次の授業は「{s}」です。看板を読んできてください。", en: "Next lesson: \"{s}\". Go read the signs there." } },
    { e: '🧑', av: { hair: '#222222', top: '#3b82f6' }, n: { ko: '워홀 동기 민수', ja: 'ワーホリ仲間のミンス', en: 'Fellow WH Minsu' }, t: { ko: "나 {s} 다녀왔어! 너도 꼭 가 봐.", ja: "{s}に行ってきた！君もぜひ。", en: "I just went to {s}! You should go too." } },
    { e: '🧓', av: { hair: '#eeeeee', top: '#7d6b4f', hat: '#556070' }, n: { ko: '단골손님 아저씨', ja: '常連のおじさん', en: 'A regular customer' }, t: { ko: "{s}, 아세요? 동네 사람들이 자주 가요. 가 보세요.", ja: "{s}って知ってる？地元の人がよく行くよ。", en: "Know {s}? Locals go often. Try it." } },
    { e: '🧑‍💼', av: { hair: '#222222', top: '#374151' }, n: { ko: '부동산 중개인 다나베', ja: '不動産の田辺さん', en: 'Realtor Mr. Tanabe' }, t: { ko: '', ja: '', en: '' } },
    { e: '👩', av: { hair: '#bdbdbd', top: '#8e5bd1', bun: true }, n: { ko: '이웃 주민 야마다 씨', ja: 'ご近所の山田さん', en: 'Neighbor Ms. Yamada' }, t: { ko: '', ja: '', en: '' } },
    { e: '🧑‍✈️', av: { hair: '#222222', top: '#1e3a8a', hat: '#1e3a8a' }, n: { ko: '하카타역 역무원 사토', ja: '博多駅の駅員・佐藤', en: 'Station staff Sato' }, t: { ko: '', ja: '', en: '' } },
  ];

  // 명소별 사연: s=보낸 사람(SENDERS 번호). 첫 두 곳(하카타역·캐널시티)은 처음부터 열리고, 나머지는 2주(게임 시간)마다 한 곳씩 편지로 열린다.
  const STORY = {
    canal: { s: 1, ko: "쉬는 날엔 캐널시티에 가 봐! 분수 쇼가 끝내줘.", ja: "休みの日はキャナルシティへ！噴水ショーがすごいよ。", en: "Visit Canal City on your day off! The fountain show is great." },
    garden: { s: 0, ko: "사사키 할미다. 옥상에 텃밭이 있단다. 딸기 모종 2개 놔뒀으니 🧳 텃밭 탭에서 심고 물도 줘 보렴.", ja: "佐々木です。屋上に畑があります。いちごの苗を2つ置いたので、🧳の畑タブで植えて水もやってね。", en: "Ms. Sasaki here. The roof has a garden. I left 2 strawberry seedlings; plant and water them in the 🧳 Garden tab." },
    hakata: { s: 0, ko: "텃밭 가꾸기를 익혔구나, 장하다! 이제 하카타역에 가서 교통카드를 만들어 오렴.", ja: "畑を覚えましたね！次は博多駅で交通カードを作ってきてね。", en: "Nice garden work! Now go to Hakata Station and get a transit card." },
    cats: { s: 7, ko: "하카타역 사토예요. 길고양이가 들어와 곤란해요. 도와줄래요? (고양이 게임이 열렸어요!)", ja: "博多駅の佐藤です。野良猫が入って困っています。手伝ってくれませんか？（猫ゲームが開きました！）", en: "Sato at Hakata Station. Stray cats keep wandering in. Can you help? (Cat game unlocked!)" },
    catsdone: { s: 7, ko: '고양이를 다 잡아 줘서 고마워요! 덕분에 역이 조용해졌어요. 사례로 이 동네 이야기를 하나씩 보내 줄게요.', ja: '猫を全部つかまえてくれてありがとう！おかげで駅が静かになりました。お礼に、この街の話を少しずつ送りますね。', en: 'Thanks for catching all the cats! The station is calm again. As a thank-you, I will send you stories about this town.' },
    crane: { s: 1, ko: "캐널시티 인형뽑기 코너에 일손이 부족하대! 같이 알바해 보자. (인형 알바가 열렸어요!)", ja: "キャナルシティのクレーンゲームが人手不足だって！一緒にバイトしよう。（ぬいぐるみバイトが開きました！）", en: "The Canal City crane corner needs help! Let's work there. (Plush job unlocked!)" },
    neighbor: { s: 6, ko: "옆집 야마다예요. 일본어를 배우고 싶다면 근처 학원에 등록해 보세요. 선생님이 친절해요.", ja: "隣の山田です。日本語を学ぶなら近所の学校に登録してみて。先生が親切ですよ。", en: "Yamada from next door. To learn Japanese, try the nearby school. The teachers are kind." },
    school: { s: 2, ko: "등록해 주셔서 감사해요. 다나카예요. 근처 편의점에 알바 자리를 소개해 뒀어요. 이제 알바를 할 수 있어요!", ja: "登録ありがとう、田中です。近くのコンビニにバイトを紹介しました。バイトができます！", en: "Thanks for enrolling! Tanaka here. I found you a job at the nearby convenience store. You can work now!" },
    tenjin: { s: 3, ko: "나 텐진 면접 합격했어! 지하상가가 넓으니 길 조심하고, 도착하면 카페부터 가자.", ja: "天神の面接に受かったよ！地下街は広いから迷わないでね。まずカフェに行こう。", en: "I passed my Tenjin interview! The underground mall is huge. Coffee first when you arrive." },
    nakasu: { s: 4, ko: "일 끝나면 나카스 야타이에 가 봐요. 일본어로 주문하면 덤을 줄지도 몰라요.", ja: "仕事の後は中洲の屋台へ。日本語で注文したらおまけがあるかもね。", en: "After work, try the Nakasu food stalls. Order in Japanese for a freebie, maybe." },
    kushida: { s: 2, ko: "이번 수업은 「お祭り」예요. 쿠시다 신사에서 큰 장식 수레(가자리야마)를 보고 오세요.", ja: "今回は「お祭り」。櫛田神社で大きな飾り山を見てきてください。", en: "This lesson: \"festivals\". See the giant floats at Kushida Shrine." },
    tochoji: { s: 0, ko: "도초지에는 오층탑이랑 큰 부처님이 계신단다. 마음이 무거울 땐 가서 조용히 앉았다 오렴.", ja: "東長寺には五重塔と大仏があります。気が重い時は静かに座ってきてね。", en: "Tochoji has a pagoda and a great Buddha. Sit quietly there when you feel low." },
    riverain: { s: 1, ko: "강가 리버레인 안에 하카타자 극장이 있대. 월급 받으면 뮤지컬 보러 가자!", ja: "川沿いのリバレインに博多座があるって。お給料が出たらミュージカル観に行こう！", en: "Riverain has a theater, Hakataza. Let's see a musical on payday!" },
    akarenga: { s: 2, ko: "아카렌가 문화관 안내문엔 옛 한자가 많아요. 읽기 연습에 딱이에요.", ja: "赤煉瓦文化館の案内には旧字体が多く、読む練習にぴったりです。", en: "The Akarenga signs use old kanji. Perfect reading practice." },
    cityhall: { s: 0, ko: "시청에 가서 건강보험이랑 연금 안내를 받아 오렴. 앞 광장은 산책하기 좋단다.", ja: "市役所で健康保険と年金の案内を受けてきてね。前の広場は散歩にいいわよ。", en: "Get health insurance and pension info at City Hall. The plaza out front is nice for a stroll." },
    ohori: { s: 3, ko: "오호리 공원 한 바퀴 돌자! 도시락은 내가 쌀게, 돗자리 부탁해.", ja: "大濠公園を一周しよう！お弁当は僕が作るよ。シートお願い。", en: "Let's walk around Ohori Park! I'll bring lunch, you bring a mat." },
    maizuru: { s: 1, ko: "마이즈루 공원은 후쿠오카성 터래. 돌담에서 보는 경치가 좋대!", ja: "舞鶴公園は福岡城の跡だって。石垣からの眺めがいいらしいよ！", en: "Maizuru Park is the old castle site. The view from the walls is great!" },
    dazaifu: { s: 2, ko: "시험이 가까우니 다자이후 텐만구에서 합격을 빌고, 우메가에모치도 드세요.", ja: "試験が近いので、太宰府天満宮で合格祈願を。梅ヶ枝餅もぜひ。", en: "Test coming up! Pray at Dazaifu Tenmangu and try the plum-branch mochi." },
    stadium: { s: 4, ko: "헤이와다이 경기장은 아침마다 사람들이 달려요. 허들도 한번 뛰어 봐요. 허허.", ja: "平和台の競技場では毎朝みんな走ってるよ。ハードルも跳んでごらん。", en: "Locals run at Heiwadai stadium every morning. Try the hurdles!" },
    kenbi: { s: 2, ko: "현립미술관에 다녀오세요. 마음에 든 작품의 소감을 일본어로 적어 오세요.", ja: "県立美術館へ行ってきて。気に入った作品の感想を日本語で書いてきてね。", en: "Visit the Prefectural Museum of Art. Write your thoughts on a piece in Japanese." },
    zoo: { s: 1, ko: "동식물원 다녀왔는데 펭귄이 너무 귀여웠어! 다음엔 같이 가자.", ja: "動植物園に行ったらペンギンがかわいかった！次は一緒に行こう。", en: "The zoo penguins were so cute! Come with me next time." },
    library: { s: 0, ko: "시립도서관에선 외국인도 카드를 만들 수 있단다. 신분증 챙겨 가 보렴.", ja: "市立図書館は外国人もカードを作れます。身分証を持ってね。", en: "The city library gives cards to foreigners too. Bring your ID." },
    fam: { s: 3, ko: "리버레인 안 아시아 미술관에 한국 작가 작품도 있대. 보러 가자!", ja: "リバレインのアジア美術館に韓国の作家の作品もあるって。観に行こう！", en: "The Asian art museum in Riverain has Korean artists. Let's go!" },
    museum: { s: 4, ko: "시립 박물관에는 국보 「금인」이 있어요. 한번 보고 와요.", ja: "市博物館には国宝「金印」があります。見てくるといいよ。", en: "The city museum has the national treasure \"Gold Seal\". Go see it." },
    tower: { s: 3, ko: "이제 도시에 익숙해졌지? 후쿠오카 타워에서 야경 같이 보자!", ja: "もう街に慣れたよね？福岡タワーで夜景を見よう！", en: "You've settled in, right? Let's see the night view from Fukuoka Tower!" },
    marizon: { s: 1, ko: "마리존 노을이 정말 예뻐! 쉬는 날 낚싯대 들고 같이 가자.", ja: "マリゾンの夕焼けがきれいなの！休みに釣り竿持って行こう。", en: "Marizon sunsets are gorgeous! Let's go fishing on a day off." },
    hawks: { s: 4, ko: "호크스 경기 날엔 동네가 노랗게 물들어요. 돔 구경만 해도 후쿠오카 사람 된 기분이에요.", ja: "ホークスの試合の日は街が黄色に染まるよ。ドームを見るだけで地元気分。", en: "On Hawks game days the town turns yellow. Just seeing the dome feels local." },
    marinemesse: { s: 2, ko: "마린 메세엔 행사가 많아요. 용기 내서 일본어로 말을 걸어 보세요.", ja: "マリンメッセはイベントが多いです。勇気を出して日本語で話しかけてみて。", en: "Marine Messe has many events. Be brave and chat in Japanese." },
    porttower: { s: 0, ko: "포트타워에 오르면 항구랑 도시가 다 보인단다. 지나온 시간을 돌아보기 좋지. 쉬는 날 다녀오렴.", ja: "ポートタワーからは港と街が見えます。これまでを振り返るのにいい場所です。", en: "Port Tower shows the harbor and city. A good place to look back." },
    airport: { s: 5, ko: "공항에 무사히 도착하셨네요! 천천히 오세요. 사사키 할머니가 기다리세요. — 다나베", ja: "空港に無事到着ですね！ゆっくりどうぞ。佐々木さんがお待ちです。— 田辺", en: "You made it! Take your time. Ms. Sasaki is waiting. — Tanabe" },
  };
  const INTRO = [
    { e: '✈️', t: { ko: '후쿠오카 공항에 도착했어요', ja: '福岡空港に到着しました', en: 'Landed at Fukuoka Airport' }, d: { ko: '1년짜리 워킹홀리데이 비자와 캐리어 하나, 그리고 두근거리는 마음. 오늘부터 후쿠오카가 내 집이에요.', ja: '1年間のワーキングホリデービザとスーツケース一つ、そしてドキドキする気持ち。今日から福岡が私の家です。', en: 'A one-year working holiday visa, one suitcase, and a racing heart. From today Fukuoka is home.' } },
    { e: '🔑', from: SENDERS[5], t: { ko: '', ja: '', en: '' }, d: { ko: '후쿠오카에 오신 걸 환영해요. 열쇠는 봉투에 있어요. 먼저 화면 아래 파란 화살표를 따라 공항 주변을 둘러보세요. — 다나베', ja: '福岡へようこそ。鍵は封筒の中です。まず画面下の青い矢印を目印に空港のまわりを歩いてみてください。— 田辺', en: 'Welcome to Fukuoka. Your key is in the envelope. Follow the blue arrow at the bottom to look around the airport first. — Tanabe' } },
  ];
  Object.assign(TX.ko, { tutGo: '텃밭 보러 가기', tutGoal: '딸기를 심고, 물을 주고, 수확해요', tutDone: '텃밭 가꾸기를 익혔어요!', tutTitle: '텃밭 가꾸는 법', tut1: '딸기 모종 심기', tut1d: '아래 빈 밭을 눌러 심어요. 무료 모종은 1분 8초면 자라요.', tut2: '물 주기', tut2d: '💧 버튼을 누르면 동전을 내고 자라는 시간이 줄어요. (딸기는 1분 단축 · 첫 번째는 공짜!)', tut3: '기다렸다 수확하기', tut3d: '다 자라면 눌러서 수확해요. 물을 주면 거의 바로 돼요.', jobLock: '🔒 일본어 학원에 등록하면 알바를 소개받아요', goal: '현재 목표', goalNone: '새 문자를 기다리는 중! 1~2주 뒤에 소식이 와요', goalAll: '후쿠오카의 명소를 모두 돌아봤어요!', gotIt: '알겠어요, 가 볼게요!', introNext: '다음', introStart: '시작하기', letters: '받은 문자', newMsg: '새 메시지가 도착했어요', questDone: '목표 달성!', noLetters: '아직 받은 문자가 없어요', goLook: '화면 아래 파란 화살표를 따라가요', tutWaterOk: '좋아요! 다 자라면 수확해 봐요', tgPlant: '여기를 눌러 심어요', tgWater: '💧를 눌러 물을 줘요', tgHarvest: '다 자랐어요! 수확해요', tgSkip: '건너뛰기', planLock: '일정은 일본어 학원에 등록하면 알려 줄게요.', planNext: '이번 주 일정은 🧳 버튼 → 이번 주 탭에서 칸 3개를 골라요. 수업·알바·휴식·관광 중에서요. 한 칸은 실제 4시간이에요.', planGo: '일정 선택하기', tgSlot: '{n}번째 칸을 눌러 활동을 골라요', tgGo: '다 정했으면 시작해요', freeTitle: '이제부터는 내 일본 생활이에요', freeText: '일정은 마음대로. 공부하고, 일하고, 놀고, 텃밭도 가꿔요. 어떤 후쿠오카를 만들지는 내게 달렸어요.', freeStart: '시작하기' });
  Object.assign(TX.ja, { tutGo: '畑を見に行く', tutGoal: '苗を植えて、水をやって、収穫しよう', tutDone: '畑の世話を覚えました！', tutTitle: '畑の世話のしかた', tut1: 'いちごの苗を植える', tut1d: '下の空の畑をタップして植えます。無料の苗は1分8秒で育ちます。', tut2: '水やり', tut2d: '💧ボタンでコインを払うと、育つ時間が縮まります。（いちごは1分短縮・最初の1回は無料！）', tut3: '待って収穫する', tut3d: '育ったらタップして収穫。水をやるとほぼすぐです。', jobLock: '🔒 日本語学校に登録するとバイトを紹介してもらえます', goal: '今の目標', goalNone: '新しいメッセージを待っています！1〜2週間後に届きます', goalAll: '福岡の名所をすべて巡りました！', gotIt: '了解、行ってみます！', introNext: '次へ', introStart: 'はじめる', letters: '届いたメッセージ', newMsg: '新しいメッセージが届きました', questDone: '目標達成！', noLetters: 'まだメッセージはありません', goLook: '画面下の青い矢印を目指そう', tutWaterOk: 'いいね！育ったら収穫しよう', tgPlant: 'ここをタップして植えよう', tgWater: '💧をタップして水やり', tgHarvest: '育ったよ！収穫しよう', tgSkip: 'スキップ', planLock: '予定は日本語学校に登録したら教えるね。', planNext: '今週の予定は🧳ボタン→今週タブで3マス選びます。授業・バイト・休み・観光から。1マスは実時間で4時間です。', planGo: '予定を選ぶ', tgSlot: '{n}番目のマスをタップして活動を選ぼう', tgGo: '決まったらスタート', freeTitle: 'ここからはあなたの日本生活', freeText: '予定は自由。勉強して、働いて、遊んで、畑も育てて。どんな福岡にするかはあなた次第です。', freeStart: 'はじめる' });
  Object.assign(TX.en, { tutGo: 'Go see the garden', tutGoal: 'Plant, water, and harvest strawberries', tutDone: 'You learned the garden basics!', tutTitle: 'How to tend the garden', tut1: 'Plant a strawberry seedling', tut1d: 'Tap an empty plot below. The free seedlings grow in 1 min 8 sec.', tut2: 'Water it', tut2d: 'Tap 💧 to pay coins and shorten the growing time. (Strawberry: −1 min; the first one is free!)', tut3: 'Wait, then harvest', tut3d: 'When it is ready, tap to harvest. Watering makes it almost instant.', jobLock: '🔒 Enroll at the language school to get a job introduction', goal: 'Current goal', goalNone: 'Waiting for a new text! News arrives in 1–2 weeks', goalAll: "You've visited every landmark in Fukuoka!", gotIt: "Got it, I'll go!", introNext: 'Next', introStart: 'Start', letters: 'Messages', newMsg: 'You got a new message', questDone: 'Goal reached!', noLetters: 'No messages yet', goLook: 'Follow the blue arrow at the bottom', tutWaterOk: 'Nice! Harvest it when it is ready', tgPlant: 'Tap here to plant', tgWater: 'Tap 💧 to water', tgHarvest: 'Ready! Harvest it', tgSkip: 'Skip', planLock: 'Your weekly plan unlocks after you enroll at the language school.', planNext: 'Plan your week: tap 🧳 → This week and pick 3 slots: class, job, rest or sightseeing. Each slot takes 4 real hours.', planGo: 'Choose my plan', tgSlot: 'Tap slot {n} to pick an activity', tgGo: 'Ready? Start the week', freeTitle: 'Your life in Japan starts now', freeText: 'Plan as you like: study, work, play, tend the garden. What kind of Fukuoka you build is up to you.', freeStart: 'Start' });

  let tab = 'week', misTab = 'd';

  // ---- 저장 ----
  function st() {
    const S = Store.get();
    if (!S.life) S.life = { year: 1, week: 1, stats: { jp: 5, sta: 50, svc: 5, chm: 5 }, fat: 10, hs: 10, lastDay: '', plan: ['class', 'tour', 'rest'], pantry: {}, endings: [], ev: null, last: null, end: null, daily: { date: '', earned: 0 } };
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
    if (l.story.plan === undefined) l.story.plan = !!l.story.school; // 일정은 학원 안내를 받은 뒤 열린다(예전 저장은 열린 채)
    if (l.story.jobs === undefined) { l.story.jobs = l.story.school = !!l.story.intro; }
    return l;
  }
  const save = () => Store.set('life', st());
  const SLOT_MS = 4 * 3600 * 1000;
  const canPlay = () => { const l = st(); return !!l.story.plan && !l.run && l.lastDay !== today() && !l.end; };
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
  function avatarUrl(from) { // 보낸 사람 얼굴(도트 16x16): 이모지가 깨지는 기기에서도 보이도록 코드로 그린다
    const key = 'av' + from.n.ko; if (iconCache[key]) return iconCache[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d'), p = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    const v = from.av || {}, sk = v.skin || '#f2c9a0', hair = v.hair || '#2b2b3a', top = v.top || '#3b82f6';
    p(2, 12, 12, 4, top); p(6, 11, 4, 2, sk); p(4, 3, 8, 8, sk); p(4, 2, 8, 3, hair); p(3, 4, 1, 4, hair); p(12, 4, 1, 4, hair);
    p(6, 7, 1, 2, '#222'); p(9, 7, 1, 2, '#222'); p(7, 9, 2, 1, '#c0392b');
    if (v.glasses) { p(5, 6, 3, 1, '#555'); p(8, 6, 3, 1, '#555'); }
    if (v.hat) { p(3, 1, 10, 2, v.hat); p(4, 0, 8, 2, v.hat); }
    if (v.bun) p(7, 0, 2, 2, hair);
    return (iconCache[key] = cv.toDataURL());
  }
  function letterHtml(from, title, text, btn, act, page) { // 제목은 쓰지 않고 보낸 사람 이름만 보여 준다
    return '<div class="farm life"><div class="lLetter"><div class="lFrom"><span class="ic"><img class="lPix" src="' + avatarUrl(from) + '" alt=""></span><div><b>' + esc(tr(from.n)) + '</b></div></div><p>' + esc(text) + '</p></div>' +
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
  function showSchoolGuide(p) { // 학원 문자 → 일정 짜는 법 → "이제부터 자유" 마무리
    const t = T(), lt = letterOf('school');
    if (p === 0) { showModalStory(letterHtml(lt.from, '', lt.text, t.planGo, 'splan')); return; }
    showModalStory('<div class="farm life"><div class="lEnd"><div class="lEndIc">🌸</div><h3>' + esc(t.freeTitle) + '</h3><p>' + esc(t.freeText) + '</p></div><div class="fBtns"><button class="btnBig p" data-act="sfree">' + esc(t.freeStart) + '</button></div></div>');
  }
  function showMsg(id, act) { const lt = letterOf(id), t = T(); showModalStory(letterHtml(lt.from, t.newMsg + ' · ' + tr(lt.from.n), lt.text, act === 'tutgo' ? t.tutGo : t.gotIt, act || 'storyok')); }
  function onCats() { // 고양이 게임을 처음 마치면: 사토의 감사 문자 + 다음 이야기가 바로 이어진다
    const s = st().story; if (s.catsDone) return; s.catsDone = true; s.pend = 'catsdone'; s.letters.push('catsdone'); s.nextAbs = 0; save();
  }
  function onFarm(kind) { // 농장에서 심기·물주기를 하면 튜토리얼이 진행된다
    const s = st().story; if (!s.garden || s.tutDone) return; s.tut[kind] = true;
    if (s.tut.plant && s.tut.water && s.tut.harvest) { s.tutDone = true; save(); UI.toast('🌱 ' + T().tutDone); }
    else { save(); if (kind === 'water') UI.toast('💧 ' + T().tutWaterOk); }
  }
  function tutHtml(l) { // 글 목록은 없애고, 튜토리얼 중임을 알리는 보이지 않는 표시만 남긴다(안내는 tutGuide의 밝은 구멍으로)
    const s = l.story; return (!s.garden || s.tutDone) ? '' : '<i class="lTut" hidden></i>';
  }
  const gameOpen = (id) => (id === 'cats' || id === 'crane' ? !!st().story.unlock[id] : true);
  function deliver() { // 목표가 없고 다음 소식이 올 차례면 편지를 한 통 받는다(열릴 곳을 열고 목표로 삼음)
    const l = st(), s = l.story; if (!s.intro) return false;
    if (s.school) { // 미니게임 입구는 이야기로 하나씩 열린다
      for (const [k, wk] of [['cats', 0], ['crane', 3]]) if (!s.unlock[k] && absWeek() >= wk) { s.unlock[k] = true; s.letters.push(k); save(); showMsg(k); sfxOk(); return true; }
    }
    if (s.pend) { const id0 = s.pend; s.pend = null; save(); showMsg(id0); sfxOk(); return true; } // 미니게임을 마친 뒤에 오는 문자
    if (targetId()) return false;
    if (!s.garden) { // 공항을 다녀오면: 집주인이 텃밭 모종을 알리고 심는 법을 배우게 한다
      s.garden = true; s.letters.push('garden'); const fm = window.Farm && Farm.state(); if (fm) { fm.free = (fm.free || 0) + 2; fm.sel = 'strawberry'; Store.set('farm', fm); }
      save(); showMsg('garden', 'tutgo'); sfxOk(); return true;
    }
    if (!s.tutDone) return false;
    if (s.idx >= 2 && !s.neighbor) { s.neighbor = true; s.letters.push('neighbor'); save(); const lt1 = letterOf('neighbor'), t1 = T(); showModalStory(letterHtml(lt1.from, t1.newMsg + ' · ' + tr(lt1.from.n), lt1.text, t1.gotIt, 'storyok')); sfxOk(); return true; }
    if (s.idx >= 2 && !s.school) { s.school = true; s.jobs = true; s.letters.push('school'); s.nextAbs = absWeek() + GAP; save(); const lt0 = letterOf('school'), t0 = T(), fin0 = () => showSchoolGuide(0); if (window.Cutscene) Cutscene.story('school', fin0); else fin0(); sfxOk(); return true; }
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
  function onHarvest(id) { const l = st(); l.pantry[id] = Math.min(9, (l.pantry[id] || 0) + 1); save(); track('harvest', 1); onFarm('harvest'); } // 수확하면 창고에도 하나 쌓임(먹을 수 있음)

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
  const DX = {
    dd: MP('오늘', '今日', 'Today'), dw: MP('이번 주', '今週', 'Week'), dm: MP('이번 달', '今月', 'Month'),
    hat: MP('모자', '帽子', 'Hats'), top: MP('옷', '服', 'Clothes'), now: MP('지금 계절의 옷을 살 수 있어요. 산 옷은 계절이 지나도 입을 수 있어요.', '今の季節の服が買えます。買った服はいつでも着られます。', "This season's items are on sale. Owned items can be worn any time."),
    on: MP('입는 중', '着用中', 'Wearing'), wear: MP('입기', '着る', 'Wear'), all: MP('사계절', '通年', 'All year'), poor: MP('코인이 부족해요', 'コインが足りません', 'Not enough coins'), bought: MP('새 옷이 생겼어요!', '新しい服をゲット！', 'New outfit!'),
    lock: MP('{s}에 열려요', '{s}に登場', 'In {s}'),
  };
  function dressHtml() {
    const C = window.Costume, sn = C.season(), S = C.SEASONS[sn], cur = C.look();
    let h = '<div class="dPrev"><img src="' + C.preview() + '" alt=""><div><b>' + S.e + ' ' + esc(tr(S.n)) + '</b><small>' + esc(tr(DX.now)) + '</small></div></div>';
    [['hat', DX.hat], ['top', DX.top]].forEach(([slot, title]) => {
      h += '<h3>' + esc(tr(title)) + '</h3><div class="lList">';
      C.ITEMS.filter((i) => i.slot === slot).forEach((it) => {
        const own = C.owned(it.id), on = cur[slot].id === it.id, buy = C.buyable(it), sea = it.s < 0 ? null : C.SEASONS[it.s];
        const right = on ? '<span class="misDoneTx">' + esc(tr(DX.on)) + '</span>'
          : own ? '<button class="btnS" data-act="dwear" data-id="' + it.id + '">' + esc(tr(DX.wear)) + '</button>'
          : buy ? '<button class="btnS" data-act="dbuy" data-id="' + it.id + '"><span class="neg' + (Store.coins() < it.cost ? ' poor' : '') + '">🪙 −' + it.cost + '</span></button>'
          : '<span class="dLock">🔒 ' + esc(tr(DX.lock).replace('{s}', tr(sea.n))) + '</span>';
        h += '<div class="fRow2' + (own || buy ? '' : ' dDim') + '"><span class="ic">' + it.e + '</span><div class="tx"><b>' + esc(tr(it.n)) + '</b><small>' + (sea ? sea.e + ' ' + esc(tr(sea.n)) : esc(tr(DX.all))) + '</small></div>' + right + '</div>';
      });
      h += '</div>';
    });
    return h;
  }
  function misKey(k) {
    if (k === 'd') return today();
    if (k === 'm') return today().slice(0, 7);
    const d = new Date(), back = (d.getUTCDay() + 6) % 7; return new Date(d.getTime() - back * 86400000).toISOString().slice(0, 10);
  }
  function misAvail(m) {
    const s = st().story;
    if (m.ev === 'job') return !!s.jobs;
    if (m.ev === 'visit') return !!(s.idx < CHAIN.length || targetId());
    if (m.ev === 'play') return !!(s.unlock.cats || s.unlock.crane || ['marizon', 'stadium', 'zoo'].some((k) => s.open.includes(k)));
    return true;
  }
  function misSync(k) {
    const l = st(); l.mis = l.mis || {}; const key = misKey(k);
    if (!l.mis[k] || l.mis[k].key !== key) {
      const pool = MISS[k].pool.filter(misAvail); let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
      const ids = []; for (let i = 0; i < pool.length && ids.length < 3; i++) ids.push(pool[(h + i * 2 + (i > 0 ? 1 : 0)) % pool.length].id);
      const uniq = ids.filter((v, i, a) => a.indexOf(v) === i); for (let i = 0; uniq.length < Math.min(3, pool.length) && i < pool.length; i++) if (!uniq.includes(pool[i].id)) uniq.push(pool[i].id);
      l.mis[k] = { key, ids: uniq, p: {}, c: {}, all: false };
    } else { // 이미 뽑힌 미션 중 지금은 할 수 없는 것(미니게임 잠김)은 다른 미션으로 바꾼다
      const m = l.mis[k], pool = MISS[k].pool.filter(misAvail);
      m.ids = m.ids.map((id) => { const d = misDef(k, id); if (d && misAvail(d)) return id; const alt = pool.find((x) => !m.ids.includes(x.id)); return alt ? alt.id : id; });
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
    const k = misTab, m = misSync(k), allClaimed = m.ids.every((x) => m.c[x]);
    let h = '<div class="lSubs">' + ['d', 'w', 'm'].map((x) => { const mm = misSync(x), cl = mm.ids.some((id) => misDone(x, mm, id) && !mm.c[id]); return '<button class="lSub' + (x === k ? ' sel' : '') + '" data-act="mtab" data-k="' + x + '">' + esc(tr(DX['d' + x])) + (cl ? ' <i class="dot"></i>' : '') + '</button>'; }).join('') + '</div>';
    h += '<h3>' + esc(tr(MT[k])) + '</h3><div class="lList">' + m.ids.map((id) => {
      const d = misDef(k, id), p = Math.min(m.p[d.ev] || 0, d.n), ok = p >= d.n, got = !!m.c[id];
      return '<div class="fRow2"><span class="ic' + (got ? ' misGray' : '') + '">' + d.e + '</span><div class="tx"><b>' + esc(tr(d.t).replace('{n}', d.n)) + '</b><small>+' + d.r + ' 🪙 · ' + p + ' / ' + d.n + '</small><div class="fBar"><i style="width:' + Math.round(p / d.n * 100) + '%"></i></div></div>' +
        (got ? '<span class="misDoneTx">' + esc(tr(MT.done)) + '</span>' : ok ? '<button class="btnS btnP" data-act="mclaim" data-k="' + k + '" data-id="' + id + '">' + esc(tr(MT.claim)) + '</button>' : '') + '</div>';
    }).join('') + '</div><p class="fHint">' + esc(tr(MT.all)) + ' +' + MISS[k].bonus + ' 🪙' + (allClaimed ? ' · ✅' : '') + '</p>';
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
      return '<div class="fRow2"><span class="ic">' + (done ? '✅' : actImg(a)) + '</span><div class="tx"><b>' + esc(actName(a)) + '</b><small>' + esc(sub) + '</small></div><span class="chev stTx">' + esc(done ? '' : cur ? tr(RT.doing) : tr(RT.wait)) + '</span></div>';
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
  const actImg = (a) => '<img class="lPix" src="' + iconUrl(pixOf(a)) + '" alt="">';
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
    if (!l.story.plan) return '<div class="lEnd"><div class="lEndIc">🔒</div><p>' + esc(t.planLock) + '</p></div>';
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
      h += '<h3>' + esc(t.plan) + '</h3><div class="lList">' + l.plan.map((a, i) => '<div class="fRow2 tap" data-act="slot" data-i="' + i + '"><span class="ic">' + actImg(a) + '</span><div class="tx"><b>' + esc(actName(a)) + '</b><small>' + esc(planDesc(a, l)) + '</small></div><span class="chev">⇄</span></div>').join('') + '</div>';
      const lock = l.story.jobs ? JOBS.find((j) => !meets(j, l)) : null;
      if (!l.story.jobs) h += '<p class="fSeedInfo">' + esc(t.jobLock) + '</p>';
      if (lock) { const k = Object.keys(lock.need)[0]; h += '<p class="fSeedInfo">' + esc(t.locked.replace('{n}', tr(lock.n)).replace('{s}', tr(STAT[k].n)).replace('{v}', lock.need[k])) + '</p>'; }
      h += '<p class="fHint">' + esc(t.planHint) + '</p><div class="fBtns"><button class="btnBig p" data-act="go">' + esc(t.go) + '</button></div>';
    } else if (l.last) {
      const r = l.last;
      h += '<h3>' + esc(t.result) + ' · ' + esc(t.date(r.year, r.week)) + '</h3><div class="lList">' + r.lines.map((ln) => {
        let sub = dText(ln.d); if (ln.a === 'rest') sub += ' · ' + (ln.eat ? t.ate.replace('{c}', cropName(ln.eat)) : t.noate);
        return '<div class="fRow2"><span class="ic">' + actImg(ln.a) + '</span><div class="tx"><b>' + esc(actName(ln.a)) + (ln.wage ? ' <em class="lWage">+' + ln.wage + ' 🪙</em>' : '') + '</b><small>' + esc(sub) + '</small></div></div>';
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
    h += '<div class="lTabs">' + ['week', 'mis', 'farm', 'dress', 'me'].map((k) => '<button class="lTab' + (tab === k ? ' sel' : '') + '" data-act="tab" data-t="' + k + '">' + esc(t.tabs[k]) + ((k === 'week' && canPlay()) ? ' <i class="dot"></i>' : '') + ((k === 'mis' && misClaimable()) ? ' <i class="dot"></i>' : '') + ((k === 'farm' && window.Farm && Farm.readyCount() ? ' <i class="dot"></i>' : '')) + '</button>').join('') + '</div>';
    h += tab === 'week' ? weekHtml(l) : tab === 'mis' ? misHtml() : tab === 'farm' ? tutHtml(l) + Farm.html(true) : tab === 'dress' ? dressHtml() : meHtml(l);
    h += '</div>';
    UI.showModal(h); $('modalBody').onclick = onClick; $('modalBody').scrollTop = sc;
  }
  function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el) return; e.stopPropagation();
    const a = el.dataset.act;
    if (a === 'tab') { tab = el.dataset.t; render(); }
    else if (a === 'slot') { cycle(+el.dataset.i); const s0 = st().story; if (s0.pt >= 1 && s0.pt <= SLOTS && +el.dataset.i === s0.pt - 1) { s0.pt++; save(); } }
    else if (a === 'go') { const s0 = st().story, fin = s0.pt === SLOTS + 1; if (fin) { s0.pt = 0; save(); } startWeek(); if (fin) setTimeout(() => showSchoolGuide(2), 700); }
    else if (a === 'ev') choose(+el.dataset.i);
    else if (a === 'next') nextYear();
    else if (a === 'play') play(el.dataset.g);
    else if (a === 'mclaim') claim(el.dataset.k, el.dataset.id);
    else if (a === 'mtab') { misTab = el.dataset.k; render(); }
    else if (a === 'dwear') { window.Costume.wear(el.dataset.id); sfxOk(); render(); }
    else if (a === 'dbuy') { const r = window.Costume.buy(el.dataset.id); if (r === 'poor') UI.toast(tr(DX.poor)); else if (r === 'ok') { UI.refresh(); UI.toast('👗 ' + tr(DX.bought)); sfxOk(); } render(); }
    else if (a === 'close') UI.closeModal();
    else if (a === 'intro') introStep(+el.dataset.p);
    else if (a === 'storyok') UI.closeModal();
    else if (a === 'splan') { const l0 = st(), s0 = l0.story; s0.plan = true; s0.pt = 1; l0.plan = ['class', 'tour', 'rest']; /* 칸마다 한 번씩 누르면 편의점 알바·수업·관광이 되는 시작 값 */ save(); tab = 'week'; render(); }
    else if (a === 'sfree') { tab = 'week'; render(); }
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
  // ---- 텃밭 튜토리얼: 눌러야 할 곳만 밝고 나머지는 어둡게(주변 4장을 덮고 구멍 부분은 그대로 눌림) ----
  let tgKey = '';
  function tutGuide() {
    let lay = $('tutLay');
    const off = () => { if (lay) lay.style.display = 'none'; tgKey = ''; };
    const s = st().story;
    if (!UI.isOpen()) return off();
    let sel = '', tipKey = '';
    if (s.garden && !s.tutDone && document.querySelector('#modalBody .lTut')) { sel = !s.tut.plant ? '[data-act="plant"]' : !s.tut.water ? '[data-act="water"].pulse' : !s.tut.harvest ? '[data-act="harvest"]' : ''; tipKey = !s.tut.plant ? 'tgPlant' : !s.tut.water ? 'tgWater' : 'tgHarvest'; }
    else if (s.pt) { sel = s.pt <= SLOTS ? '[data-act="slot"][data-i="' + (s.pt - 1) + '"]' : '[data-act="go"]'; tipKey = s.pt <= SLOTS ? 'tgSlot' : 'tgGo'; } // 일정 짜기 안내: 칸을 눌러 활동을 고르고 → 시작
    const el = sel && document.querySelector('#modalBody ' + sel); if (!el) return off();
    if (tgKey !== sel) { tgKey = sel; el.scrollIntoView({ block: 'center' }); }
    if (!lay) {
      lay = document.createElement('div'); lay.id = 'tutLay';
      lay.innerHTML = '<i class="tg"></i><i class="tg"></i><i class="tg"></i><i class="tg"></i><i class="tgRing"></i><b class="tgTip"></b><button class="tgSkip"></button>';
      document.body.appendChild(lay); lay.querySelector('.tgSkip').onclick = () => { st().story.tutDone = true; save(); UI.toast('🌱 ' + T().tutDone); off(); };
    }
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, p = 6, x0 = Math.max(0, r.left - p), y0 = Math.max(0, r.top - p), x1 = Math.min(W, r.right + p), y1 = Math.min(H, r.bottom + p);
    const box = (n, l, t, w, h) => { const d = lay.querySelectorAll('.tg')[n].style; d.left = l + 'px'; d.top = t + 'px'; d.width = Math.max(0, w) + 'px'; d.height = Math.max(0, h) + 'px'; };
    box(0, 0, 0, W, y0); box(1, 0, y1, W, H - y1); box(2, 0, y0, x0, y1 - y0); box(3, x1, y0, W - x1, y1 - y0);
    const ring = lay.querySelector('.tgRing').style; ring.left = x0 + 'px'; ring.top = y0 + 'px'; ring.width = (x1 - x0) + 'px'; ring.height = (y1 - y0) + 'px';
    const t = T(), tip = lay.querySelector('.tgTip'), below = y1 + 56 < H;
    tip.textContent = (below ? '▲ ' : '▼ ') + String(t[tipKey]).replace('{n}', s.pt);
    tip.style.left = Math.min(W - 90, Math.max(90, (x0 + x1) / 2)) + 'px'; tip.style.top = (below ? y1 + 10 : y0 - 46) + 'px';
    lay.querySelector('.tgSkip').textContent = t.tgSkip; lay.style.display = 'block';
  }
  function init() {
    const b = $('btnLife'); if (b) b.onclick = () => open();
    const _ac = Store.addCoins; Store.addCoins = function (n, src, bypass) { const g = _ac.call(Store, n, src, bypass); if (src === 'cats') onCats(); if (src !== 'mission' && g > 0) { track('earn', g); if (['fishing', 'crane', 'cats', 'hurdle', 'wash'].includes(src)) track('play', 1); } return g; };
    const at = $('attrib'); if (at) { at.onclick = () => { at.classList.toggle('open'); clearTimeout(at._t); if (at.classList.contains('open')) at._t = setTimeout(() => at.classList.remove('open'), 5000); }; }
    st(); planOk(st()); tick(); setInterval(tick, 1500); setInterval(tutGuide, 250);
  }
  return { init, open, render, activity, iconCanvas, onFarm, gameOpen, stat, perk, onHarvest, isOpen, target, onVisit, updateQuest, state: () => st() };
})();
Life.init();
