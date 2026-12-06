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
    { id: 'fishing', e: '🎣', base: 6, need: {}, gain: { sta: 2 }, n: { ko: '어시장 알바', ja: '魚市場バイト', en: 'Fish market' }, g: () => Fishing },
    { id: 'cats', e: '🐱', base: 7, need: { jp: 10 }, gain: { jp: 2 }, n: { ko: '역 안내 알바', ja: '駅案内バイト', en: 'Station guide' }, g: () => Cats },
    { id: 'crane', e: '🧸', base: 9, need: { svc: 12 }, gain: { svc: 3 }, n: { ko: '캐널시티 매장 알바', ja: 'キャナルシティ店員', en: 'Canal City shop' }, g: () => Crane },
    { id: 'wash', e: '🛁', base: 10, need: { chm: 12 }, gain: { svc: 2, chm: 1 }, n: { ko: '동물원 알바', ja: '動物園バイト', en: 'Zoo keeper' }, g: () => Wash },
    { id: 'hurdle', e: '🏃', base: 12, need: { sta: 55 }, gain: { sta: 3 }, n: { ko: '스포츠센터 알바', ja: 'スポーツセンター', en: 'Sports center' }, g: () => Hurdle },
  ];
  const EAT = { strawberry: { hs: -4 }, plum: { fat: -4 }, mentai: { hs: -8 }, tea: { fat: -10 }, noodle: { sta: 2, hs: -6 } }; // 텃밭에서 딴 걸 먹으면
  const EAT_ORDER = ['noodle', 'tea', 'mentai', 'plum', 'strawberry'];

  const TX = {
    ko: { title: '워홀 일기', date: (y, w) => y + '년차 · ' + Math.ceil(w / (52 / 12)) + '월 · ' + w + '주', tabs: { week: '이번 주', farm: '텃밭', me: '내 정보' }, close: '닫기',
      class: '일본어 수업', rest: '휴식·식사', tour: '관광·산책', classD: '일본어↑ · 피로↑', restD: '피로↓ · 향수병↓ (텃밭에서 딴 걸 먹으면 더 좋아요)', tourD: '향수병↓ · 매력↑', jobD: (b) => '기본 약 ' + b + ' 🪙 · 피로↑',
      plan: '이번 주 일정', planHint: '칸을 누르면 다른 활동으로 바뀌어요. 하루에 한 주씩 진행해요.', go: '이번 주 시작', locked: '🔒 {n}: {s} {v} 필요', wageLine: '수입', capLeft: '오늘 워홀 수입 한도',
      done: '오늘의 한 주를 마쳤어요', next: '다음 주는 내일 시작돼요. 그동안 텃밭을 돌봐요 🌱', result: '지난 일정 결과', total: '이번 주 수입', capHit: '오늘 워홀 수입 한도에 도달했어요', bonus: '추가 근무(미니게임)', bonusHint: '직접 일하면 미니게임으로 동전을 더 벌어요.',
      ate: '텃밭에서 딴 {c}을(를) 먹었어요', noate: '먹을 것이 없었어요(텃밭에서 수확하면 먹을 수 있어요)', event: '이번 달 이야기', needCoins: '동전이 부족해요',
      endTitle: '{y}년차 결산', endKind: '올해의 칭호', endBonus: '결산 보너스', endNext: '{n}년차 시작', endNote: '워홀 생활은 계속돼요. 동전과 텃밭, 능력치는 그대로예요.',
      me: '내 정보', status: '상태', perks: '혜택', perkWater: '물주기 {n}% 할인', perkSell: '수확 값 +{n}%', pantry: '창고(텃밭에서 수확)', empty: '아직 없어요', endings: '지난 결산', none: '아직 결산이 없어요',
      unlockJp: '일본어 {n} 이상이면 {c} 씨앗이 열려요' },
    ja: { title: 'ワーホリ日記', date: (y, w) => y + '年目 · ' + Math.ceil(w / (52 / 12)) + '月 · ' + w + '週', tabs: { week: '今週', farm: '畑', me: 'ステータス' }, close: '閉じる',
      class: '日本語レッスン', rest: '休息・食事', tour: '観光・散歩', classD: '日本語↑ · 疲れ↑', restD: '疲れ↓ · ホームシック↓（畑の作物を食べるともっと効果）', tourD: 'ホームシック↓ · 魅力↑', jobD: (b) => '基本 約' + b + ' 🪙 · 疲れ↑',
      plan: '今週の予定', planHint: 'マスをタップすると別の活動に変わります。1日に1週ずつ進みます。', go: '今週をスタート', locked: '🔒 {n}：{s} {v} 必要', wageLine: '収入', capLeft: '今日のワーホリ収入の上限',
      done: '今日の1週間は終わりました', next: '次の週は明日から。畑のお世話をしましょう 🌱', result: '前回の結果', total: '今週の収入', capHit: '今日のワーホリ収入の上限に達しました', bonus: '追加勤務（ミニゲーム）', bonusHint: '自分で働くとミニゲームでコインがもっと稼げます。',
      ate: '畑の{c}を食べました', noate: '食べるものがありませんでした（畑で収穫すると食べられます）', event: '今月のできごと', needCoins: 'コインが足りません',
      endTitle: '{y}年目のまとめ', endKind: '今年の称号', endBonus: 'まとめボーナス', endNext: '{n}年目スタート', endNote: 'ワーホリ生活は続きます。コインも畑も能力もそのままです。',
      me: 'ステータス', status: '状態', perks: '特典', perkWater: '水やり {n}% 割引', perkSell: '収穫の値 +{n}%', pantry: '倉庫（畑で収穫）', empty: 'まだありません', endings: '過去のまとめ', none: 'まだまとめはありません',
      unlockJp: '日本語 {n} 以上で {c} の種が解放されます' },
    en: { title: 'Working Holiday Diary', date: (y, w) => 'Year ' + y + ' · Month ' + Math.ceil(w / (52 / 12)) + ' · Wk ' + w, tabs: { week: 'This week', farm: 'Garden', me: 'Me' }, close: 'Close',
      class: 'Japanese class', rest: 'Rest & meals', tour: 'Sightseeing', classD: 'Japanese↑ · Fatigue↑', restD: 'Fatigue↓ · Homesick↓ (eating your harvest helps more)', tourD: 'Homesick↓ · Charm↑', jobD: (b) => 'Base ~' + b + ' 🪙 · Fatigue↑',
      plan: "This week's plan", planHint: 'Tap a slot to change the activity. One week per day.', go: 'Start the week', locked: '🔒 {n}: needs {s} {v}', wageLine: 'Income', capLeft: "Today's working-holiday income limit",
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

  let tab = 'week';

  // ---- 저장 ----
  function st() {
    const S = Store.get();
    if (!S.life) S.life = { year: 1, week: 1, stats: { jp: 5, sta: 50, svc: 5, chm: 5 }, fat: 10, hs: 10, lastDay: '', plan: ['class', 'job:fishing', 'rest'], pantry: {}, endings: [], ev: null, last: null, end: null, daily: { date: '', earned: 0 } };
    const l = S.life;
    if (!l.daily || l.daily.date !== today()) l.daily = { date: today(), earned: 0 };
    return l;
  }
  const save = () => Store.set('life', st());
  const canPlay = () => { const l = st(); return l.lastDay !== today() && !l.end; };
  const meets = (job, l) => Object.keys(job.need).every((k) => l.stats[k] >= job.need[k]);
  const jobOf = (id) => JOBS.find((j) => j.id === id);
  function pay(n) { const l = st(), g = Math.max(0, Math.min(n, LIFE_CAP - l.daily.earned)); if (g > 0) { l.daily.earned += g; Store.addCoins(g, 'life', true); } save(); UI.refresh(); return g; }
  const planOk = (l) => { l.plan = (l.plan || []).slice(0, SLOTS); while (l.plan.length < SLOTS) l.plan.push('rest'); l.plan = l.plan.map((a) => { if (a.startsWith('job:')) { const j = jobOf(a.slice(4)); return j && meets(j, l) ? a : 'rest'; } return ['class', 'rest', 'tour'].includes(a) ? a : 'rest'; }); };
  const actList = (l) => ['class'].concat(JOBS.filter((j) => meets(j, l)).map((j) => 'job:' + j.id), ['rest', 'tour']);

  // ---- 농장과의 연결 ----
  const stat = (k) => st().stats[k] || 0;
  function perk(name) { const l = st(); if (name === 'waterOff') return l.stats.sta >= 70 ? 0.3 : l.stats.sta >= 40 ? 0.15 : 0; if (name === 'sellUp') return l.stats.svc / 500; return 0; }
  function onHarvest(id) { const l = st(); l.pantry[id] = Math.min(9, (l.pantry[id] || 0) + 1); save(); } // 수확하면 창고에도 하나 쌓임(먹을 수 있음)

  // ---- 주 진행 ----
  function pickEvent(l) { const n = (l.year - 1) * 13 + Math.floor((l.week - 1) / 4); return n % EVENTS.length; }
  function startWeek() {
    const l = st(); if (!canPlay()) return;
    planOk(l);
    const d = { jp: 0, sta: 0, svc: 0, chm: 0, fat: 0, hs: 0 }, add = (o) => Object.keys(o).forEach((k) => { d[k] += o[k]; });
    const wageMul = l.fat >= 80 ? 0.6 : l.fat >= 60 ? 0.85 : 1, classMul = l.hs >= 80 ? 0.5 : 1;
    const lines = []; let wage = 0; const pantry = Object.assign({}, l.pantry);
    l.plan.forEach((a) => {
      if (a === 'class') { const g = { jp: Math.round(4 * classMul), fat: 8 }; add(g); lines.push({ a, d: g }); }
      else if (a === 'rest') {
        const g = { fat: -25, hs: -6 }; let eat = null;
        for (const c of EAT_ORDER) { if ((pantry[c] || 0) > 0) { eat = c; pantry[c]--; break; } }
        if (eat) add(EAT[eat]); add(g); lines.push({ a, d: g, eat });
      } else if (a === 'tour') { const g = { hs: -14, chm: 3, fat: 6 }; add(g); lines.push({ a, d: g }); }
      else { const j = jobOf(a.slice(4)); const w = Math.round(j.base * (1 + (l.stats.jp + l.stats.svc) / 200) * wageMul); wage += w; const g = Object.assign({ fat: 12, hs: 3 }, j.gain); add(g); lines.push({ a, d: g, wage: w }); }
    });
    d.fat -= 5; d.hs += 2; // 한 주를 보내며 자연스럽게 생기는 변화
    l.pantry = pantry;
    ['jp', 'sta', 'svc', 'chm'].forEach((k) => { l.stats[k] = clamp(l.stats[k] + d[k]); });
    l.fat = clamp(l.fat + d.fat); l.hs = clamp(l.hs + d.hs);
    const paid = pay(wage);
    l.last = { year: l.year, week: l.week, lines, wage, paid, capHit: paid < wage, jobs: l.plan.filter((a) => a.startsWith('job:')).map((a) => a.slice(4)).filter((v, i, arr) => arr.indexOf(v) === i) };
    l.lastDay = today();
    if (l.week >= WEEKS) { l.end = makeEnding(l); } else {
      l.week++;
      if ((l.week - 1) % 4 === 0) l.ev = { i: pickEvent(l) };
    }
    save(); sfxOk(); render();
  }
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
    if (canPlay()) {
      planOk(l);
      h += '<h3>' + esc(t.plan) + '</h3><div class="lList">' + l.plan.map((a, i) => '<div class="fRow2 tap" data-act="slot" data-i="' + i + '"><span class="ic">' + actIcon(a) + '</span><div class="tx"><b>' + esc(actName(a)) + '</b><small>' + esc(actDesc(a)) + '</small></div><span class="chev">⇄</span></div>').join('') + '</div>';
      const lock = JOBS.find((j) => !meets(j, l));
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
    h += '<h3>' + esc(t.endings) + '</h3><p class="fSeedInfo">' + (l.endings.length ? l.endings.map((e) => ENDINGS[e.key].e + ' ' + e.year + '·' + esc(tr(ENDINGS[e.key].n))).join('<br>') : esc(t.none)) + '</p>';
    return h;
  }
  function render() {
    const l = st(), t = T();
    const sc = $('modalBody').scrollTop;
    let h = '<div class="farm life"><div class="fHead"><div><h2>' + esc(t.title) + '</h2><p>' + esc(t.date(l.year, l.week)) + '</p></div><div class="fCoin">🪙 ' + Store.coins() + '</div></div>';
    h += '<div class="lTabs">' + ['week', 'farm', 'me'].map((k) => '<button class="lTab' + (tab === k ? ' sel' : '') + '" data-act="tab" data-t="' + k + '">' + esc(t.tabs[k]) + ((k === 'week' && canPlay()) ? ' <i class="dot"></i>' : '') + ((k === 'farm' && window.Farm && Farm.readyCount() ? ' <i class="dot"></i>' : '')) + '</button>').join('') + '</div>';
    h += tab === 'week' ? weekHtml(l) : tab === 'farm' ? Farm.html(true) : meHtml(l);
    h += '<div class="fBtns"><button class="btnBig g" data-act="close">' + esc(t.close) + '</button></div></div>';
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
    else if (a === 'close') UI.closeModal();
    else if (tab === 'farm' && window.Farm) Farm.handle(el);
  }
  function open(k) { if (k) tab = k; render(); }

  // ---- 허브 버튼의 배지: 수확할 작물 수 + 새 주 진행 가능 ----
  function tick() { const b = $('btnLife'); if (!b) return; const n = (window.Farm ? Farm.readyCount() : 0) + ((canPlay() || st().ev || st().end) ? 1 : 0); b.dataset.n = n; }
  function init() {
    const b = $('btnLife'); if (b) b.onclick = () => open();
    st(); planOk(st()); tick(); setInterval(tick, 1500);
  }
  return { init, open, render, stat, perk, onHarvest, state: () => st() };
})();
Life.init();
