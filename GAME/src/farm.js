// 하카타 명물 농장: 실제 시간으로 자라는 작물을 심고, 물을 주고, 수확해서 동전을 버는 지속형 콘텐츠.
// 접속하지 않은 동안에도 시간은 흐른다(심은 시각 기준). 수확 수입에는 하루 한도(DAILY_CAP)가 있다.
// 저장: Store.get().farm = { plots:[null|{c,t0,w}], harvested:{id:n}, total, sel, daily:{date,earned,harvest,claimed} }
window.Farm = (function () {
  const CROPS = [
    { id: 'strawberry', e: '🍓', cost: 5, sell: 12, min: 10, wm: 2, wc: 2, need: 0, n: { ko: '아마오우 딸기', ja: 'あまおう', en: 'Amaou strawberry' } },
    { id: 'plum', e: '🍑', cost: 10, sell: 26, min: 30, wm: 5, wc: 3, need: 5, n: { ko: '매실(우메)', ja: '梅', en: 'Ume plum' } },
    { id: 'mentai', e: '🐟', cost: 20, sell: 55, min: 120, wm: 20, wc: 6, need: 12, n: { ko: '명란(멘타이코)', ja: '明太子', en: 'Mentaiko' } },
    { id: 'tea', e: '🍵', cost: 40, sell: 120, min: 360, wm: 60, wc: 15, need: 25, n: { ko: '야메차', ja: '八女茶', en: 'Yame tea' } },
    { id: 'noodle', e: '🍜', cost: 70, sell: 230, min: 720, wm: 120, wc: 25, need: 40, n: { ko: '하카타 면(밀)', ja: '博多麺（小麦）', en: 'Hakata noodles' } },
  ];
  const START = 2, MAXP = 8, PLOT_COST = [30, 60, 100, 150, 220, 320], DAILY_CAP = 200, MISSION = 3, MISSION_COINS = 15, FIRST_BONUS = 10;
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
  const readyAt = (p) => { const c = crop(p.c); return p.t0 + Math.max(60000, c.min * 60000 - cutOf(p)); };
  const state = (p) => (!p ? 'empty' : Date.now() >= readyAt(p) ? 'ready' : 'grow');
  const progress = (p) => { const c = crop(p.c), tot = readyAt(p) - p.t0; return Math.max(0, Math.min(1, (Date.now() - p.t0) / tot)); };
  const readyCount = () => st().plots.filter((p) => state(p) === 'ready').length;
  const unlockedCrops = (f) => CROPS.filter((c) => (f.total || 0) >= c.need);
  const level = (f) => 1 + CROPS.filter((c) => (f.total || 0) >= c.need && c.need > 0).length;
  function fmt(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0') : m + ':' + String(r).padStart(2, '0');
  }

  // ---- 행동 ----
  function plant(i) {
    const f = st(), c = crop(f.sel); if (!c || f.plots[i] || (f.total || 0) < c.need) return;
    if (!Store.spend(c.cost)) { UI.toast(L().notEnough); return; }
    f.plots[i] = { c: c.id, t0: Date.now(), cut: 0 }; save(); sfx(520, 0.06); UI.refresh(); render();
  }
  // 물주기: 동전을 내면 작물마다 정해진 분(wm)만큼 남은 시간이 줄어든다(몇 번이든 가능, 남은 시간이 바닥나면 수확)
  function water(i, quiet) {
    const f = st(), p = f.plots[i]; if (!p || state(p) !== 'grow') return false;
    const c = crop(p.c); if (!Store.spend(c.wc)) { if (!quiet) UI.toast(L().notEnough); return false; }
    p.cut = cutOf(p) + Math.min(c.wm * 60000, Math.max(0, readyAt(p) - Date.now())); save(); sfx(600, 0.05); UI.refresh();
    if (!quiet) { UI.toast(L().watered); render(); } return true;
  }
  function waterAll() {
    let n = 0, poor = false;
    st().plots.forEach((p, i) => { if (!p || state(p) !== 'grow') return; if (Store.coins() < crop(p.c).wc) { poor = true; return; } if (water(i, true)) n++; });
    if (n) UI.toast(L().watered); else if (poor) UI.toast(L().notEnough);
    render();
  }
  function harvest(i, quiet) {
    const f = st(), p = f.plots[i]; if (!p || state(p) !== 'ready') return 0;
    const c = crop(p.c), room = DAILY_CAP - f.daily.earned;
    if (room <= 0) { if (!quiet) UI.toast(L().capHit); return -1; }
    const gain = Math.min(c.sell, room);
    Store.addCoins(gain, 'farm', true);
    f.daily.earned += gain; f.daily.harvest++; f.total = (f.total || 0) + 1; f.harvested[c.id] = (f.harvested[c.id] || 0) + 1;
    let extra = 0;
    if (f.harvested[c.id] === 1) { extra += FIRST_BONUS; UI.toast('🎉 ' + L().bonus + ' +' + FIRST_BONUS + ' 🪙'); }
    if (f.daily.harvest >= MISSION && !f.daily.claimed) { f.daily.claimed = true; extra += MISSION_COINS; UI.toast('✅ ' + L().mission.replace('{n}', MISSION) + ' ' + L().done + ' +' + MISSION_COINS + ' 🪙'); }
    if (extra) Store.addCoins(extra, 'farm', true);
    f.plots[i] = null; save(); sfx(784, 0.1); setTimeout(() => sfx(988, 0.1), 90); UI.refresh();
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
    const l = lang(), T = L();
    if (!p) return '<div class="fPlot empty" data-act="plant" data-i="' + i + '"><div class="fArt">🟫</div><small>' + esc(T.empty) + '</small></div>';
    const c = crop(p.c), s = state(p);
    if (s === 'ready') return '<div class="fPlot ready" data-act="harvest" data-i="' + i + '"><div class="fArt bounce">' + c.e + '</div><b>' + esc(c.n[l]) + '</b><small>' + esc(T.ready) + '</small><button data-act="harvest" data-i="' + i + '">' + esc(T.harvest) + ' +' + c.sell + '</button></div>';
    const pr = progress(p), art = pr < 0.34 ? '🌱' : '🌿';
    return '<div class="fPlot grow" data-i="' + i + '"><div class="fArt">' + art + '</div><b>' + esc(c.n[l]) + '</b><div class="fBar"><i style="width:' + Math.round(pr * 100) + '%" data-bar="' + i + '"></i></div><small>' + esc(T.left) + ' <span data-left="' + i + '">' + fmt(readyAt(p) - Date.now()) + '</span></small>' +
      '<button class="wbtn" data-act="water" data-i="' + i + '">💧 −' + c.wm + esc(T.mu) + ' · 🪙' + c.wc + '</button></div>';
  }
  function render() {
    const f = st(), T = L(), l = lang();
    let h = '<div class="farm"><h2>' + esc(T.title) + '</h2>';
    h += '<div class="fTop"><span>👨‍🌾 ' + esc(T.lvl) + ' Lv.' + level(f) + '</span><span>🪙 ' + Store.coins() + '</span></div>';
    h += '<div class="fInfo">' + esc(T.cap) + ' <b>' + f.daily.earned + '/' + DAILY_CAP + '</b> · 📋 ' + esc(T.mission.replace('{n}', MISSION)) + ' <b>' + (f.daily.claimed ? '✔ ' + esc(T.done) : Math.min(f.daily.harvest, MISSION) + '/' + MISSION) + '</b></div>';
    h += '<div class="fGrid">' + f.plots.map(plotHtml).join('');
    if (f.plots.length < MAXP) h += '<div class="fPlot buy" data-act="buy"><div class="fArt">➕</div><small>' + esc(T.buyPlot) + '</small><b>🪙 ' + PLOT_COST[f.plots.length - START] + '</b></div>';
    h += '</div>';
    const anyReady = f.plots.some((p) => state(p) === 'ready'), anyWater = f.plots.some((p) => p && state(p) === 'grow');
    h += '<div class="row fRow">' + (anyWater ? '<button class="fBtn" data-act="waterAll">' + esc(T.waterAll) + '</button>' : '') + (anyReady ? '<button class="fBtn primary" data-act="harvestAll">🧺 ' + esc(T.harvestAll) + '</button>' : '') + '</div>';
    h += '<h3>' + esc(T.seeds) + '</h3><div class="fSeeds">';
    CROPS.forEach((c) => {
      const lock = (f.total || 0) < c.need;
      h += '<div class="fSeed' + (f.sel === c.id ? ' sel' : '') + (lock ? ' lock' : '') + '" data-act="sel" data-id="' + c.id + '"><span class="fe">' + c.e + '</span><b>' + esc(c.n[l]) + '</b>' +
        (lock ? '<small>' + esc(T.locked.replace('{n}', c.need)) + '</small>' : '<small>🪙 ' + c.cost + ' → ' + c.sell + '</small><small>⏱ ' + (c.min >= 60 ? (c.min / 60) + 'h' : c.min + 'm') + '</small>') +
        (f.harvested[c.id] ? '<em>×' + f.harvested[c.id] + '</em>' : '') + '</div>';
    });
    h += '</div><p class="nearShop">' + esc(T.hint) + '</p><button class="primary" id="mClose">' + esc(T.close) + '</button></div>';
    UI.showModal(h); sig = signature();
    $('mClose').onclick = UI.closeModal;
    $('modalBody').onclick = onClick;
  }
  function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el || !$('modalBody').querySelector('.farm')) return;
    e.stopPropagation();
    const a = el.dataset.act, i = +el.dataset.i;
    if (a === 'plant') plant(i); else if (a === 'water') water(i); else if (a === 'harvest') harvest(i);
    else if (a === 'waterAll') waterAll(); else if (a === 'harvestAll') harvestAll(); else if (a === 'buy') buyPlot();
    else if (a === 'sel') { const c = crop(el.dataset.id), f = st(); if (c && (f.total || 0) >= c.need) { f.sel = c.id; save(); render(); } }
  }
  function open() { render(); }

  // ---- 시계: 남은 시간 갱신 + 배지 ----
  let lastReady = -1;
  function tick() {
    const n = readyCount(), btn = $('btnFarm');
    if (btn) btn.dataset.n = n;
    if (lastReady >= 0 && n > lastReady && !window.MINIGAME_OPEN) { UI.toast(L().ready2.replace('{n}', n)); sfx(880, 0.08); }
    lastReady = n;
    if ($('modalBody') && $('modalBody').querySelector('.farm')) {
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
  return { init, open, state: () => st(), CROPS };
})();
Farm.init();
