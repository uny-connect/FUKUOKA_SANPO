// 쿠폰 서버 연결. 서버가 있으면(online) 쿠폰 발급·사용을 서버가 판단하고,
// 없으면(예: 정적 서버로만 열었을 때) 기존처럼 이 기기 안에서만 동작합니다.
// 쿠폰은 기본이 '누구나 사용'(서버 없음)입니다. 1인 1회·직원 확인이 필요한 경우에만 true 로 바꾸고 server/ 를 함께 배포하세요.
const USE_COUPON_SERVER = false;

window.Api = (function () {
  let online = false;

  async function call(method, url, body) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal });
      const json = await r.json().catch(() => ({}));
      return { status: r.status, json };
    } finally { clearTimeout(to); }
  }
  const dev = () => Store.get().deviceId;

  async function init() {
    if (!USE_COUPON_SERVER) return;
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 1500);
      const r = await fetch('/api/health', { signal: ctl.signal }); clearTimeout(to);
      const j = await r.json();
      if (!j.ok) return;
      online = true; Store.setSkew(j.now - Date.now());
      await sync();
    } catch (e) { online = false; }
  }
  async function sync() {
    const r = await call('GET', '/api/coupons?device=' + encodeURIComponent(dev()));
    if (r.status === 200) { Store.setSkew(r.json.now - Date.now()); Store.setCoupons(r.json.coupons); }
  }
  // 쿠폰 받기 → 새로 받았으면 true
  async function issue(shopId) {
    const r = await call('POST', '/api/coupon', { device: dev(), shopId });
    if (r.status !== 200) throw new Error(r.json.error || 'fail');
    Store.setSkew(r.json.now - Date.now()); Store.setCoupons(r.json.coupons);
    return r.json.isNew;
  }
  // 사용 처리: 가게 직원이 입력한 PIN을 서버가 확인
  async function redeem(shopId, pin) {
    try {
      const r = await call('POST', '/api/redeem', { device: dev(), shopId, pin });
      if (r.status === 200) { Store.setSkew(r.json.now - Date.now()); Store.setCoupons(r.json.coupons); return { ok: true }; }
      return { ok: false, error: r.json.error || 'fail' };
    } catch (e) { return { ok: false, error: 'net' }; }
  }
  return { init, sync, issue, redeem, get online() { return online; } };
})();
