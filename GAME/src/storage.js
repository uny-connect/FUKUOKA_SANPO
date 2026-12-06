// localStorage 래퍼. 막혀 있어도 게임이 동작하도록 메모리에 폴백합니다.
window.Store = (function () {
  const KEY = 'fukuoka8bit.v1';
  let state = { visited: [], checkins: [], secrets: [], coins: 20, daily: { date: '', earned: 0 }, lang: 'ko', sound: true, coupons: [], deviceId: '' };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(state, JSON.parse(raw));
  } catch (e) {}
  if (window.SPOTS) { const ids = SPOTS.map((p) => p.id); state.visited = state.visited.filter((id) => ids.includes(id)); state.checkins = (state.checkins || []).filter((id) => ids.includes(id)); }
  // 쿠폰: { id, got(받은 시각), exp(만료 시각), used(사용 시각, 0이면 미사용) }. 예전 형식(문자열 id)은 7일짜리로 바꿔 줌.
  // 기기 익명 ID(서버가 쿠폰을 기기별로 구분하는 데만 쓰는 임의 값, 개인정보 아님)
  if (!state.deviceId) state.deviceId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  let skew = 0; // 서버 시계와 이 기기 시계의 차이(서버가 있으면 서버 시각 기준으로 만료를 판단)
  const now = () => Date.now() + skew;
  const DAY = 86400000;
  const DAILY_CAP = 100; // 미니게임으로 하루에 벌 수 있는 최대 동전
  state.coupons = (state.coupons || []).map((c) => (typeof c === 'string' ? { id: c, got: Date.now(), exp: 0, used: 0 } : Object.assign(c, { used: 0 }))).filter((c) => !window.ADS || ADS[c.id]);
  // 누구나 사용 쿠폰: 한 번 써도 사라지지 않음. exp가 0이면 기간 제한 없음, 가게가 기간을 정했다면 그날까지
  const statusOf = (c) => (c.exp && c.exp < now() ? 'expired' : 'active');
  const couponOf = (id) => { const l = state.coupons.filter((c) => c.id === id); return l[l.length - 1] || null; };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  return {
    get: () => state,
    has: (id) => state.visited.includes(id),
    visit(id) { if (!state.visited.includes(id)) { state.visited.push(id); save(); return true; } return false; },
    // 동전: 미니게임으로 벌고 가게 메뉴 쿠폰을 살 때 씁니다. 미니게임으로 번 동전에는 하루 한도(DAILY_CAP)가 있습니다.
    coins: () => state.coins || 0,
    dailyLeft() { const d = new Date().toISOString().slice(0, 10); if (!state.daily || state.daily.date !== d) return DAILY_CAP; return Math.max(0, DAILY_CAP - state.daily.earned); },
    addCoins(n, src, bypassCap) {
      const d = new Date().toISOString().slice(0, 10);
      if (!state.daily || state.daily.date !== d) state.daily = { date: d, earned: 0 };
      let g = n; if (!bypassCap) g = Math.max(0, Math.min(n, DAILY_CAP - state.daily.earned));
      state.coins = (state.coins || 0) + g; if (!bypassCap) state.daily.earned += g;
      save(); return g;
    },
    spend(n) { if ((state.coins || 0) < n) return false; state.coins -= n; save(); return true; },
    hasSecret: (id) => (state.secrets || []).includes(id),
    secret(id) { state.secrets = state.secrets || []; if (!state.secrets.includes(id)) { state.secrets.push(id); save(); return true; } return false; },
    hasCheckin: (id) => state.checkins.includes(id),
    checkin(id) { if (!state.visited.includes(id)) state.visited.push(id); if (!state.checkins.includes(id)) { state.checkins.push(id); save(); return true; } save(); return false; },
    coupons: () => state.coupons,
    setSkew(ms) { skew = ms; },
    // 서버가 알려 준 쿠폰 목록으로 교체(서버가 기준)
    setCoupons(list) { state.coupons = (list || []).filter((c) => !window.ADS || ADS[c.id]); save(); },
    statusOf,
    couponOf,
    // 받은(유효한) 쿠폰이 있는지: 기간이 지난 쿠폰은 다시 받을 수 있음
    hasCoupon: (id) => { const c = couponOf(id); return !!c && statusOf(c) !== 'expired'; },
    // 쿠폰 받기: 새로 받았으면 true. 유효한 쿠폰이 이미 있으면 false
    coupon(id) {
      const c = couponOf(id); if (c && statusOf(c) !== 'expired') return false;
      const ad = (window.ADS && ADS[id]) || {}, t = Date.now();
      let exp = 0;
      if (ad.validDays) exp = t + ad.validDays * DAY;
      if (ad.until) { const u = new Date(ad.until + 'T23:59:59').getTime(); if (!isNaN(u)) exp = exp ? Math.min(exp, u) : u; }
      state.coupons = state.coupons.filter((x) => x.id !== id); state.coupons.push({ id, got: t, exp, used: 0 }); save(); return true;
    },
    set(k, v) { state[k] = v; save(); },
    reset() { state.visited = []; state.checkins = []; state.secrets = []; state.coins = 0; state.daily = { date: '', earned: 0 }; state.coupons = []; save(); },
  };
})();
