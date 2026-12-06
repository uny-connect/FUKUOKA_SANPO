// 하카타 명물 농장: 실제 시간으로 자라는 작물을 심고, 물을 주고, 수확해서 동전을 버는 지속형 콘텐츠.
// 접속하지 않은 동안에도 시간은 흐른다(심은 시각 기준). 수확 수입에는 하루 한도(DAILY_CAP)가 있다.
// 저장: Store.get().farm = { plots:[null|{c,t0,w}], harvested:{id:n}, total, sel, daily:{date,earned,harvest,claimed} }
window.Farm = (function () {
  const CROPS = [
    { id: 'strawberry', e: '🍓', cost: 5, sell: 15, min: 15, wm: 3, wc: 2, need: 0, jp: 0, n: { ko: '아마오우 딸기', ja: 'あまおう', en: 'Amaou strawberry' } },
    { id: 'plum', e: '🍑', cost: 10, sell: 30, min: 30, wm: 5, wc: 3, need: 5, jp: 15, n: { ko: '매실(우메)', ja: '梅', en: 'Ume plum' } },
    { id: 'mentai', e: '🐟', cost: 20, sell: 100, min: 120, wm: 20, wc: 6, need: 12, jp: 30, n: { ko: '명란(멘타이코)', ja: '明太子', en: 'Mentaiko' } },
    { id: 'tea', e: '🍵', cost: 40, sell: 280, min: 360, wm: 60, wc: 15, need: 25, jp: 50, n: { ko: '야메차', ja: '八女茶', en: 'Yame tea' } },
    { id: 'noodle', e: '🍜', cost: 70, sell: 550, min: 720, wm: 120, wc: 25, need: 40, jp: 70, n: { ko: '하카타 면(밀)', ja: '博多麺（小麦）', en: 'Hakata noodles' } },
  ];
  const START = 2, MAXP = 8, PLOT_COST = [30, 60, 100, 150, 220, 320], DAILY_CAP = 400, MISSION = 3, MISSION_COINS = 15, FIRST_BONUS = 10;
  const TX = {
    ko: { title: '🌱 하카타 명물 농장', mu: '분', hint: '씨앗을 고른 뒤 빈 밭을 눌러 심어요. 물을 주면(동전) 자라는 시간이 줄어요!', seeds: '씨앗', empty: '빈 밭', ready: '수확 가능!', left: '남은 시간', water: '💧 물주기', waterAll: '💧 모두 물주기', harvest: '수확', harvestAll: '모두 수확',
          locked: '🔒 수확 {n}회', buyPlot: '밭 늘리기', cap: '오늘 수확 수입', mission: '오늘의 임무: {n}개 수확', done: '완료!', lvl: '농부', bonus: '첫 수확 보너스', capHit: '오늘 수확 수입 한도예요. 내일 또 와요!', notEnough: '동전이 부족해요', ready2: '수확할 작물이 {n}개 있어요 🌱', close: '닫기', watered: '물을 줬어요! 시간이 줄었어요', gained: '+{n} 🪙', dex: '수확 기록', coin: '동전' },
    ja: { title: '🌱 博多名物ファーム', mu: '分', hint: '種を選んで空の畑をタップして植えよう。水やり（コイン）で育つ時間が縮まります！', seeds: '種', empty: '空の畑', ready: '収穫できる！', left: '残り', water: '💧 水やり', waterAll: '💧 全部水やり', harvest: '収穫', harvestAll: '全部収穫',
          locked: '🔒 収穫{n}回', buyPlot: '畑を増やす', cap: '今日の収穫収入', mission: '今日のミッション：{n}個収穫', done: '達成！', lvl: '農家', bonus: '初収穫ボーナス', capHit: '今日の収穫収入の上限です。また明日！', notEnough: 'コインが足りません', ready2: '収穫できる作物が{n}個あります 🌱', close: '閉じる', watered: '水をあげました！時間が縮まりました', gained: '+{n} 🪙', dex: '収穫記録', coin: 'コイン' },
    en: { title: '🌱 Hakata Specialty Farm', mu: 'm', hint: 'Pick a seed, then tap an empty plot to plant it. Watering (coins) shortens the wait!', seeds: 'Seeds', empty: 'Empty plot', ready: 'Ready!', left: 'Time left', water: '💧 Water', waterAll: '💧 Water all', harvest: 'Harvest', harvestAll: 'Harvest all',
          locked: '🔒 {n} harvests', buyPlot: 'Add a plot', cap: "Today's harvest income", mission: 'Daily task: harvest {n}', done: 'Done!', lvl: 'Farmer', bonus: 'First-harvest bonus', capHit: "Today's harvest income limit reached. Come back tomorrow!", notEnough: 'Not enough coins', ready2: '{n} crops are ready to harvest 🌱', close: 'Close', watered: 'Watered! Time reduced', gained: '+{n} 🪙', dex: 'Harvest log', coin: 'coins' },
  };
  const $ = (id) => document.getElementById(id);
  const L = () => TX[Store.get().lang] || TX.ko;
  const lang = () => Store.get().lang || 'ko';
  const today = () => new Date().toISOString().slice(0, 10);
  const crop = (id) => CROPS.find((c) => c.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sfx = (f, d) => { if (window.sfx) window.sfx(f, d); };

  function st() {
    const S = Store.get();
    if (!S.farm) S.farm = { plots: Array.from({ length: START }, () => null), harvested: {}, total: 0, sel: 'strawberry', daily: { date: '', earned: 0, harvest: 0, claimed: false } };
    const f = S.farm;
    if (!f.daily || f.daily.date !== today()) f.daily = { date: today(), earned: 0, harvest: 0, claimed: false };
    while (f.plots.length < START) f.plots.push(null);
    return f;
  }
  const save = () => Store.set('farm', Store.get().farm);
  const cutOf = (p) => (p.cut != null ? p.cut : (p.w || 0) * 0.15 * crop(p.c).min * 60000); // 예전 저장(퍼센트식)도 이어서 읽음
  // 튜토리얼 무료 모종(p.mn)은 2분·물주기 1분, 그 외는 작물 표대로
  const baseMin = (p) => p.mn || crop(p.c).min, wmOf = (p) => (p.mn ? 1 : crop(p.c).wm);
  const readyAt = (p) => p.t0 + Math.max(0, baseMin(p) * 60000 - cutOf(p));
  const state = (p) => (!p ? 'empty' : Date.now() >= readyAt(p) ? 'ready' : 'grow');
  const progress = (p) => { const c = crop(p.c), tot = readyAt(p) - p.t0; return Math.max(0, Math.min(1, (Date.now() - p.t0) / tot)); };
  const readyCount = () => st().plots.filter((p) => state(p) === 'ready').length;
  // 열리는 조건: 수확 횟수, 또는 워홀 일기의 일본어 능력치(Life가 있을 때)
  const isOpen = (c, f) => (f.total || 0) >= c.need || (c.jp > 0 && !!window.Life && Life.stat('jp') >= c.jp);
  const neg = (n, sp) => '<span class="neg' + (Store.coins() < n ? ' poor' : '') + '">🪙' + (sp ? ' ' : '') + '−' + n + '</span>'; // 쓰는 돈: 검은색, 가진 돈이 모자라면 빨간색
  const waterCost = (c) => Math.max(1, Math.round(c.wc * (1 - (window.Life ? Life.perk('waterOff') : 0)))); // 체력이 높으면 물주기 할인
  const unlockedCrops = (f) => CROPS.filter((c) => isOpen(c, f));
  const level = (f) => 1 + CROPS.filter((c) => (f.total || 0) >= c.need && c.need > 0).length;
  function fmt(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0') : m + ':' + String(r).padStart(2, '0');
  }

  // ---- 행동 ----
  function plant(i) {
    const f = st(), c = crop(f.sel); if (!c || f.plots[i] || !isOpen(c, f)) return; let fw = false;
    if (c.id === 'strawberry' && (f.free || 0) > 0) { f.free--; fw = true; } // 집주인이 준 모종은 공짜(그 밭의 첫 물주기도 한 번 공짜)
    else if (!Store.spend(c.cost)) { UI.toast(L().notEnough); return; }
    f.plots[i] = { c: c.id, t0: Date.now(), cut: 0 }; if (fw) { f.plots[i].fw = 1; f.plots[i].mn = 68 / 60; } save(); sfx(520, 0.06); UI.refresh(); if (window.Life) Life.onFarm('plant'); render();
  }
  // 물주기: 동전을 내면 작물마다 정해진 분(wm)만큼 남은 시간이 줄어든다(몇 번이든 가능, 남은 시간이 바닥나면 수확)
  function water(i, quiet) {
    const f = st(), p = f.plots[i]; if (!p || state(p) !== 'grow') return false;
    const c = crop(p.c); const fw = !!p.fw; if (fw) delete p.fw; else if (!Store.spend(waterCost(c))) { if (!quiet) UI.toast(L().notEnough); return false; }
    p.cut = cutOf(p) + Math.min(wmOf(p) * 60000, Math.max(0, readyAt(p) - Date.now())); save(); sfx(600, 0.05); UI.refresh(); if (window.Life) Life.onFarm('water');
    if (!quiet) { UI.toast(L().watered); render(); } return true;
  }
  function waterAll() {
    let n = 0, poor = false;
    st().plots.forEach((p, i) => { if (!p || state(p) !== 'grow') return; if (Store.coins() < waterCost(crop(p.c))) { poor = true; return; } if (water(i, true)) n++; });
    if (n) UI.toast(L().watered); else if (poor) UI.toast(L().notEnough);
    render();
  }
  function harvest(i, quiet) {
    const f = st(), p = f.plots[i]; if (!p || state(p) !== 'ready') return 0;
    const c = crop(p.c), room = DAILY_CAP - f.daily.earned;
    if (room <= 0) { if (!quiet) UI.toast(L().capHit); return -1; }
    const gain = Math.min(c.sell + Math.floor(c.sell * (window.Life ? Life.perk('sellUp') : 0)), room); // 접객 능력치가 높으면 값을 조금 더 받음
    Store.addCoins(gain, 'farm', true);
    f.daily.earned += gain; f.daily.harvest++; f.total = (f.total || 0) + 1; f.harvested[c.id] = (f.harvested[c.id] || 0) + 1;
    let extra = 0;
    if (f.harvested[c.id] === 1) { extra += FIRST_BONUS; UI.toast('🎉 ' + L().bonus + ' +' + FIRST_BONUS + ' 🪙'); }
    if (f.daily.harvest >= MISSION && !f.daily.claimed) { f.daily.claimed = true; extra += MISSION_COINS; UI.toast('✅ ' + L().mission.replace('{n}', MISSION) + ' ' + L().done + ' +' + MISSION_COINS + ' 🪙'); }
    if (extra) Store.addCoins(extra, 'farm', true);
    f.plots[i] = null; save(); if (window.Life) Life.onHarvest(c.id); sfx(784, 0.1); setTimeout(() => sfx(988, 0.1), 90); UI.refresh();
    if (!quiet) { UI.toast(c.e + ' ' + L().gained.replace('{n}', gain)); render(); }
    return gain;
  }
  function harvestAll() {
    let sum = 0, blocked = false;
    st().plots.forEach((p, i) => { const g = harvest(i, true); if (g > 0) sum += g; if (g === -1) blocked = true; });
    if (sum) UI.toast('🧺 ' + L().gained.replace('{n}', sum)); else if (blocked) UI.toast(L().capHit);
    render();
  }
  function buyPlot() {
    const f = st(); if (f.plots.length >= MAXP) return;
    const cost = PLOT_COST[f.plots.length - START]; if (!Store.spend(cost)) { UI.toast(L().notEnough); return; }
    f.plots.push(null); save(); UI.refresh(); render();
  }

  // ---- 화면 ----
  let sig = '';
  const signature = () => st().plots.map((p) => (p ? p.c + ':' + state(p) : '-')).join(',') + '|' + st().sel;
  function plotHtml(p, i) {
    const l = lang(), T = L(), f = st();
    if (!p) { const c = crop(f.sel); return '<div class="fRow2 tap" data-act="plant" data-i="' + i + '"><span class="ic gray">＋</span><div class="tx"><b>' + esc(T.empty) + '</b><small>' + esc(c.n[l]) + ' · ' + (c.id === 'strawberry' && f.free > 0 ? ({ ko: '모종 무료 ×', ja: '苗 無料 ×', en: 'Free seedling ×' })[l] + f.free : neg(c.cost, 1)) + '</small></div><span class="chev">›</span></div>'; }
    const c = crop(p.c), s = state(p);
    if (s === 'ready') return '<div class="fRow2 ready"><span class="ic bounce">' + c.e + '</span><div class="tx"><b>' + esc(c.n[l]) + '</b><small class="blue">' + esc(T.ready) + '</small></div><button class="btnP" data-act="harvest" data-i="' + i + '">' + esc(T.harvest) + ' +' + c.sell + '</button></div>';
    const pr = progress(p);
    return '<div class="fRow2"><span class="ic">' + (pr < 0.34 ? '🌱' : '🌿') + '</span><div class="tx"><b>' + esc(c.n[l]) + '</b><small>' + esc(T.left) + ' <span data-left="' + i + '">' + fmt(readyAt(p) - Date.now()) + '</span></small><div class="fBar"><i style="width:' + Math.round(pr * 100) + '%" data-bar="' + i + '"></i></div></div>' +
      '<button class="btnS' + (p.fw ? ' pulse' : '') + '" data-act="water" data-i="' + i + '">💧 −' + wmOf(p) + esc(T.mu) + ' · ' + (p.fw ? ({ ko: '공짜', ja: '無料', en: 'Free' })[l] : neg(waterCost(c))) + '</button></div>';
  }
  function html(hosted) {
    const f = st(), T = L(), l = lang(), sc = crop(f.sel);
    const title = T.title.replace(/^🌱\s*/, '');
    let h = '<div class="farm">' + (hosted ? '' : '<div class="fHead"><div><h2>' + esc(title) + '</h2><p>' + esc(T.lvl) + ' Lv.' + level(f) + '</p></div><div class="fCoin">🪙 ' + Store.coins() + '</div></div>');
    h += '<div class="fStats"><div><small>' + esc(T.cap) + '</small><b>' + f.daily.earned + '<i> / ' + DAILY_CAP + '</i></b></div><div><small>' + esc(T.mission.replace('{n}', MISSION)) + '</small><b>' + (f.daily.claimed ? esc(T.done) : Math.min(f.daily.harvest, MISSION) + '<i> / ' + MISSION + '</i>') + '</b></div></div>';
    h += '<div class="fList">' + f.plots.map(plotHtml).join('');
    if (f.plots.length < MAXP) h += '<div class="fRow2 tap" data-act="buy"><span class="ic gray">＋</span><div class="tx"><b>' + esc(T.buyPlot) + '</b><small>' + neg(PLOT_COST[f.plots.length - START], 1) + '</small></div><span class="chev">›</span></div>';
    h += '</div>';
    const anyReady = f.plots.some((p) => state(p) === 'ready'), anyWater = f.plots.some((p) => p && state(p) === 'grow');
    h += '<h3>' + esc(T.seeds) + '</h3><div class="fChips">';
    CROPS.forEach((c) => {
      const lock = !isOpen(c, f);
      h += '<button class="fChip' + (f.sel === c.id ? ' sel' : '') + (lock ? ' lock' : '') + '" data-act="sel" data-id="' + c.id + '">' + (lock ? '🔒' : c.e) + ' ' + esc(c.n[l]) + '</button>';
    });
    h += '</div><p class="fSeedInfo">' + esc(sc.n[l]) + ' · ' + neg(sc.cost, 1) + ' → +' + sc.sell + ' · ⏱ ' + (sc.min >= 60 ? (sc.min / 60) + 'h' : sc.min + esc(T.mu)) + (f.harvested[sc.id] ? ' · ' + ({ ko: '수확 ', ja: '収穫 ', en: 'Harvested ' })[l] + f.harvested[sc.id] + ({ ko: '번', ja: '回', en: 'x' })[l] : '') + '</p>';
    h += '<p class="fHint">' + esc(T.hint) + '</p><div class="fBtns">' +
      (anyReady ? '<button class="btnBig p" data-act="harvestAll">' + esc(T.harvestAll) + '</button>' : '') +
      (anyWater ? '<button class="btnBig s" data-act="waterAll">' + esc(T.waterAll) + '</button>' : '') +
      (hosted ? '' : '<button class="btnBig g" id="mClose">' + esc(T.close) + '</button>') + '</div></div>';
    sig = signature();
    return h;
  }
  // 허브(Life)가 있으면 허브 안의 텃밭 탭으로 다시 그리고, 없으면 예전처럼 단독 창으로 연다
  function render() {
    if (window.Life) { Life.render(); return; }
    UI.showModal(html(false));
    $('mClose').onclick = UI.closeModal;
    $('modalBody').onclick = onClick;
  }
  function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el || !$('modalBody').querySelector('.fList')) return;
    e.stopPropagation(); handle(el);
  }
  function handle(el) {
    const a = el.dataset.act, i = +el.dataset.i;
    if (a === 'plant') plant(i); else if (a === 'water') water(i); else if (a === 'harvest') harvest(i);
    else if (a === 'waterAll') waterAll(); else if (a === 'harvestAll') harvestAll(); else if (a === 'buy') buyPlot();
    else if (a === 'sel') { const c = crop(el.dataset.id), f = st(); if (c && isOpen(c, f)) { f.sel = c.id; save(); render(); } else if (c) UI.toast(L().locked.replace('{n}', c.need)); }
  }
  function open() { if (window.Life) Life.open('farm'); else render(); }

  // ---- 시계: 남은 시간 갱신 + 배지 ----
  let lastReady = -1;
  function tick() {
    const n = readyCount(), btn = $('btnFarm');
    if (btn) btn.dataset.n = n;
    if (lastReady >= 0 && n > lastReady && !window.MINIGAME_OPEN) { UI.toast(L().ready2.replace('{n}', n)); sfx(880, 0.08); }
    lastReady = n;
    if ($('modalBody') && $('modalBody').querySelector('.fList')) {
      if (signature() !== sig) { render(); return; }
      st().plots.forEach((p, i) => {
        if (!p || state(p) !== 'grow') return;
        const a = document.querySelector('[data-left="' + i + '"]'), b = document.querySelector('[data-bar="' + i + '"]');
        if (a) a.textContent = fmt(readyAt(p) - Date.now()); if (b) b.style.width = Math.round(progress(p) * 100) + '%';
      });
    }
  }
  function init() {
    if ($('btnFarm')) $('btnFarm').onclick = open;
    tick(); setInterval(tick, 1000);
    const n = readyCount();
    if (n) setTimeout(() => UI.toast(L().ready2.replace('{n}', n)), 2500);
  }
  return { init, open, html, handle, readyCount, state: () => st(), CROPS };
})();
Farm.init();
