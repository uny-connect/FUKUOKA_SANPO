// DOM 기반 UI (HUD, 팝업, 도감, 토스트, 모바일 조이스틱)
window.INPUT = { x: 0, y: 0 };
window.UI = (function () {
  const T = {
    ko: { title: '후쿠오카 8BIT 산책', found: '발견', dex: '도감', hint: 'E · 발견하기', hintRe: 'E · 다시 보기', hintShop: 'E · 쿠폰 받기', hintVacant: 'E · 점포 보기', vacantTitle: '입점 가능 점포', vacantBody: '이 자리에 우리 가게를 열어 보세요. 방문자에게 소개되고 쿠폰도 줄 수 있어요. (샘플 안내: 실제 문의처는 추후 연결)', couponNew: '쿠폰을 받았어요!', couponHave: '받은 쿠폰', nearShop: '근처에 쿠폰을 주는 가게가 있어요: ',
          newSpot: '새로운 곳을 발견했어요!', close: '닫기', ad: '음식점 쿠폰 · 샘플', coupon: '쿠폰', emblem: '엠블럼 획득!', myCoupons: '내 쿠폰',
          dexTitle: '후쿠오카 도감', unknown: '아직 가보지 않았어요', visit: '방문함', done: '후쿠오카를 모두 칠했어요!',
          reset: '기록 지우기', resetAsk: '방문 기록을 모두 지울까요?',
          move: '이동: 방향키/WASD · Shift 천천히 · E 상호작용' },
    ja: { title: '福岡 8BIT さんぽ', found: '発見', dex: '図鑑', hint: 'E · 発見する', hintRe: 'E · もう一度見る', hintShop: 'E · クーポンをもらう', hintVacant: 'E · 店舗を見る', vacantTitle: '出店可能な店舗', vacantBody: 'ここにあなたのお店を出しませんか。訪問者に紹介され、クーポンも配れます。（サンプル案内）', couponNew: 'クーポンをゲット！', couponHave: 'もらったクーポン', nearShop: '近くにクーポンのお店があります: ',
          newSpot: '新しい場所を発見！', close: '閉じる', ad: '飲食店クーポン · サンプル', coupon: 'クーポン', emblem: 'エンブレム獲得！', myCoupons: 'マイクーポン',
          dexTitle: '福岡図鑑', unknown: 'まだ行っていません', visit: '訪問済み', done: '福岡を全部塗りました！',
          reset: '記録を消す', resetAsk: '訪問記録をすべて消しますか？',
          move: '移動: 矢印/WASD · Shiftでゆっくり · Eで操作' },
    en: { title: 'Fukuoka 8BIT Walk', found: 'Found', dex: 'Dex', hint: 'E · Discover', hintRe: 'E · View again', hintShop: 'E · Get coupon', hintVacant: 'E · View shop', vacantTitle: 'Vacant shop', vacantBody: 'Open your restaurant here. Visitors will see it and you can hand out coupons. (sample notice)', couponNew: 'Coupon received!', couponHave: 'Coupon in wallet', nearShop: 'A coupon shop is nearby: ',
          newSpot: 'New place discovered!', close: 'Close', ad: 'Restaurant coupon · sample', coupon: 'Coupon', emblem: 'Emblem earned!', myCoupons: 'My coupons',
          dexTitle: 'Fukuoka Dex', unknown: 'Not visited yet', visit: 'Visited', done: 'You painted all of Fukuoka!',
          reset: 'Reset progress', resetAsk: 'Erase all visit records?',
          move: 'Move: arrows/WASD · Shift to slow down · E to interact' },
  };
  const G = {
    ko: { gpsLocating: '내 위치를 확인하는 중…', gpsDenied: '위치 권한이 꺼져 있어요. 브라우저 설정에서 허용해 주세요.', gpsFail: '위치를 가져오지 못했어요. 잠시 뒤 다시 시도해 주세요.', gpsUnsupported: '이 환경에서는 위치 확인을 쓸 수 없어요. (HTTPS 주소가 필요해요)',
          gpsFar: '근처에 명소가 없어요. 가장 가까운 곳: ', checkedIn: '현지 방문 인증 완료!', tipGps: '현지에서 📍 버튼을 누르면 방문 인증 배지를 받아요.', realCount: '현지 방문' },
    ja: { gpsLocating: '現在地を確認中…', gpsDenied: '位置情報が許可されていません。ブラウザの設定で許可してください。', gpsFail: '位置情報を取得できませんでした。', gpsUnsupported: 'この環境では位置情報を使えません（HTTPSが必要です）',
          gpsFar: '近くに名所がありません。最寄り: ', checkedIn: '現地訪問を認証しました！', tipGps: '現地で📍ボタンを押すと訪問認証バッジがもらえます。', realCount: '現地訪問' },
    en: { gpsLocating: 'Finding your location…', gpsDenied: 'Location permission is off. Please allow it in your browser.', gpsFail: 'Could not get your location. Try again.', gpsUnsupported: 'Location is unavailable here (HTTPS required).',
          gpsFar: 'No landmark nearby. Closest: ', checkedIn: 'Verified on location!', tipGps: 'Tap 📍 when you are there to earn a verified badge.', realCount: 'On location' },
  };
  Object.keys(G).forEach((k) => Object.assign(T[k], G[k]));
  const G2 = {
    ko: { couponUse: '사용하기', couponUsed: '사용 완료', couponExpired: '기간 만료', couponActive: '사용 가능', validUntil: '유효기간', leftDays: '{n}일 남음', leftHours: '{n}시간 남음',
          useAsk: '쿠폰을 사용할까요?', useWarn: '가게 직원이 보는 앞에서 눌러 주세요. 한 번 사용하면 되돌릴 수 없어요.', useCancel: '취소', useDone: '사용 완료!', useShow: '이 화면을 가게 직원에게 보여 주면 혜택을 받을 수 있어요.',
          pinInfo: '가게 직원이 가게 코드(PIN)를 입력해야 사용 처리돼요.', pinPh: '가게 코드', pinOk: '확인', wrongPin: '가게 코드가 맞지 않아요.', pinLocked: '시도가 너무 많아요. 10분 뒤에 다시 해 주세요.', netFail: '서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요.', notActive: '이 쿠폰은 지금 사용할 수 없어요.',
          couponShow: '직원에게 보여주기', showTitle: '쿠폰 확인', noLimit: '기간 제한 없음 · 누구나 사용 가능', usedAt: '사용 시각', usedInfo: '이미 사용한 쿠폰이에요.', expiredInfo: '기간이 지났어요. 점포에서 E를 눌러 다시 받을 수 있어요.', noCoupons: '아직 받은 쿠폰이 없어요.' },
    ja: { couponUse: '使う', couponUsed: '使用済み', couponExpired: '期限切れ', couponActive: '利用可', validUntil: '有効期限', leftDays: 'あと{n}日', leftHours: 'あと{n}時間',
          useAsk: 'クーポンを使いますか？', useWarn: 'お店のスタッフの前で押してください。一度使うと元に戻せません。', useCancel: 'キャンセル', useDone: '使用完了！', useShow: 'この画面をお店のスタッフに見せると特典が受けられます。',
          pinInfo: 'お店のスタッフが店舗コード(PIN)を入力すると使用済みになります。', pinPh: '店舗コード', pinOk: '確認', wrongPin: '店舗コードが違います。', pinLocked: '試行が多すぎます。10分後にもう一度お試しください。', netFail: 'サーバーに接続できませんでした。', notActive: 'このクーポンは今は使えません。',
          couponShow: 'スタッフに見せる', showTitle: 'クーポン確認', noLimit: '期限なし・どなたでも利用可', usedAt: '使用時刻', usedInfo: 'すでに使用したクーポンです。', expiredInfo: '期限が切れました。お店でEを押すともう一度もらえます。', noCoupons: 'まだクーポンがありません。' },
    en: { couponUse: 'Use', couponUsed: 'Used', couponExpired: 'Expired', couponActive: 'Valid', validUntil: 'Valid until', leftDays: '{n} days left', leftHours: '{n} hours left',
          useAsk: 'Use this coupon?', useWarn: 'Tap it in front of the staff. It cannot be undone.', useCancel: 'Cancel', useDone: 'Redeemed!', useShow: 'Show this screen to the staff to get the offer.',
          pinInfo: 'Staff must enter the shop code (PIN) to redeem.', pinPh: 'Shop code', pinOk: 'Confirm', wrongPin: 'Wrong shop code.', pinLocked: 'Too many tries. Try again in 10 minutes.', netFail: 'Could not reach the server.', notActive: 'This coupon cannot be used now.',
          couponShow: 'Show to staff', showTitle: 'Coupon', noLimit: 'No expiry · anyone can use', usedAt: 'Used at', usedInfo: 'This coupon has already been used.', expiredInfo: 'It has expired. Press E at the shop to get a new one.', noCoupons: 'No coupons yet.' },
  };
  Object.keys(G2).forEach((k) => Object.assign(T[k], G2[k]));
  Object.assign(T.ko, { secretTitle: '숨은 곳', secretGot: '숨은 곳 발견!', secretUnknown: '아직 찾지 못했어요', hintBench: 'E · 벤치에서 쉬기', rested: '벤치에 앉아 잠시 쉬었어요. 후— 🍃' });
  Object.assign(T.ja, { secretTitle: '隠れスポット', secretGot: '隠れスポット発見！', secretUnknown: 'まだ見つけていません', hintBench: 'E · ベンチで休む', rested: 'ベンチに座ってひと休み。ふぅ〜 🍃' });
  Object.assign(T.en, { secretTitle: 'Hidden spots', secretGot: 'Hidden spot found!', secretUnknown: 'Not found yet', hintBench: 'E · Rest on the bench', rested: 'You rested on the bench for a moment. Phew~ 🍃' });
  const GAMES = { marizon: 'fishing', canal: 'crane', hakata: 'cats' }; // 명소 → 미니게임
  const GAME_BTN = { fishing: 'playFishing', crane: 'playCrane', cats: 'playCats' };
  Object.assign(T.ko, { myCoins: '보유', menuTitle: '동전으로 받는 메뉴', menuHave: '받음 ✔', menuEarn: '🎣 낚시로 동전을 벌어 보세요', notEnough: '동전이 부족해요', menuBought: '메뉴 쿠폰을 받았어요! (하루 동안 유효)', playFishing: '🎣 낚시하기', playCrane: '🧸 인형 알바 하기', playCats: '🐱 고양이 잡기', checkinBonus: '현지 방문 보너스 +20 🪙' });
  Object.assign(T.ja, { myCoins: '所持', menuTitle: 'コインでもらうメニュー', menuHave: 'もらった ✔', menuEarn: '🎣 釣りでコインを稼ごう', notEnough: 'コインが足りません', menuBought: 'メニュークーポンをゲット！（1日有効）', playFishing: '🎣 釣りをする', playCrane: '🧸 ぬいぐるみバイトをする', playCats: '🐱 ねこをつかまえる', checkinBonus: '現地訪問ボーナス +20 🪙' });
  Object.assign(T.en, { myCoins: 'Coins', menuTitle: 'Menu for coins', menuHave: 'Got it ✔', menuEarn: '🎣 Earn coins by fishing', notEnough: 'Not enough coins', menuBought: 'Menu coupon received! (valid for a day)', playFishing: '🎣 Go fishing', playCrane: '🧸 Work the plush job', playCats: '🐱 Catch the cats', checkinBonus: 'On-location bonus +20 🪙' });
  const $ = (id) => document.getElementById(id);
  const lang = () => Store.get().lang;
  const t = (k) => T[lang()][k];
  let modalOpen = false;
  let toastTimer = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function refresh() {
    document.documentElement.lang = lang();
    $('title').textContent = t('title');
    $('btnDex').textContent = t('dex');
    $('btnLang').textContent = lang().toUpperCase();
    $('btnSnd').textContent = Store.get().sound ? '🔊' : '🔇';
    $('help').textContent = t('move');
    const n = Store.get().visited.length;
    $('progress').textContent = t('found') + ' ' + n + '/' + SPOTS.length;
    $('bar').style.width = (100 * n / SPOTS.length) + '%';
    $('coins').textContent = '🪙 ' + Store.coins();
  }

  function showModal(html) { $('modalBody').innerHTML = html; $('modal').classList.add('open'); modalOpen = true; }
  function closeModal() { $('modal').classList.remove('open'); modalOpen = false; }

  function adHtml(spot) {
    const ad = ADS[spot.id];
    if (!ad) return '';
    const l = lang();
    return '<div class="ad"><div class="adTag">🎟' + esc(t('ad')) + '</div><b>' + esc(ad.sponsor[l]) + '</b><div>' +
      esc(ad.tagline[l]) + '</div><div class="coupon">🎟 ' + esc(t('coupon')) + ': ' + esc(ad.coupon[l]) + '</div></div>';
  }

  const p2 = (n) => String(n).padStart(2, '0');
  const fmtD = (ts) => { const d = new Date(ts); return d.getFullYear() + '.' + p2(d.getMonth() + 1) + '.' + p2(d.getDate()); };
  const fmtDT = (ts) => { const d = new Date(ts); return fmtD(ts) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  function leftText(exp) {
    const ms = exp - Date.now(), d = Math.floor(ms / 86400000);
    return d >= 1 ? t('leftDays').replace('{n}', d) : t('leftHours').replace('{n}', Math.max(1, Math.ceil(ms / 3600000)));
  }
  // 내 쿠폰 카드: 가게 정보 + 상태(사용 가능 / 기간 만료) + 직원에게 보여주기 버튼
  function couponCardHtml(c) {
    const st = Store.statusOf(c), ad = ADS[c.id], l = lang();
    const chip = st === 'expired' ? t('couponExpired') : t('couponActive');
    const info = !c.exp ? t('noLimit') : t('validUntil') + ' ' + fmtD(c.exp) + (st === 'active' ? ' · ' + leftText(c.exp) : '');
    return '<div class="ad ' + st + '"><div class="adTag">🎟 ' + esc(t('ad')) + ' <span class="chip ' + st + '">' + esc(chip) + '</span></div><b>' + esc(ad.sponsor[l]) + '</b><div>' + esc(ad.tagline[l]) +
      '</div><div class="coupon">🎟 ' + esc(t('coupon')) + ': ' + esc(ad.coupon[l]) + '</div><small class="cInfo">' + esc(info) + '</small>' +
      (st === 'active' ? '<button class="primary useBtn" data-id="' + esc(c.id) + '">' + esc(t('couponShow')) + '</button>' : '') + '</div>';
  }
  function bindUse() { document.querySelectorAll('.useBtn').forEach((b) => { b.onclick = () => openUse(b.dataset.id); }); }

  // 직원에게 보여 주는 화면: 사용 처리 없이 누구나 몇 번이든. 움직이는 시계와 줄무늬로 오래된 캡처 이미지를 알아보게 함
  function openUse(id) {
    const c = Store.couponOf(id), ad = ADS[id], l = lang();
    if (!c || Store.statusOf(c) !== 'active') { openDex(); return; }
    showModal('<div class="useScreen"><div class="useStripe"></div><div class="useOk">🎟</div><h2>' + esc(t('showTitle')) + '</h2><b>' + esc(ad.sponsor[l]) + '</b><div class="coupon">🎟 ' + esc(ad.coupon[l]) +
      '</div><div class="clock" id="uClock"></div><p>' + esc(t('useShow')) + '</p><button class="primary" id="mClose">' + esc(t('close')) + '</button></div>');
    $('mClose').onclick = closeModal;
    const el = $('uClock'), tick = () => { el.textContent = new Date().toLocaleTimeString(); };
    tick(); const iv = setInterval(() => { if (!document.body.contains(el)) { clearInterval(iv); return; } tick(); }, 250);
  }

  function emblemHtml(spot) {
    return '<div class="emblemGet"><span class="emb">' + spot.emblem + '</span><span>' + esc(t('emblem')) + '<br>' + esc(spot.name[lang()]) + '</span></div>';
  }

  function nearShopHtml(spot) {
    const ad = ADS[spot.id];
    return ad ? '<p class="nearShop">🎟 ' + esc(t('nearShop') + ad.sponsor[lang()]) + '</p>' : '';
  }

  // 가게 점포: 건물 크기와 상관없이 같은 카드로 소개하고 쿠폰을 줌 (이미 받았으면 상태와 사용 버튼을 보여 줌)
  function openShop(shop, isNew, newSecret) {
    const ad = ADS[shop.id], l = lang(), sp = SPOTS.find((q) => q.id === shop.id), c = Store.couponOf(shop.id);
    const st = c ? Store.statusOf(c) : null;
    const eyebrow = isNew ? t('couponNew') : st === 'expired' ? t('couponExpired') : t('couponHave');
    const note = st === 'expired' ? '<p class="nearShop">' + esc(t('expiredInfo')) + '</p>' : '';
    const sec = newSecret ? SECRETS.find((x) => x.id === shop.id) : null;
    const secretBlock = sec ? '<div class="emblemGet secretGet"><span class="emb secret">' + sec.emblem + '</span><span>' + esc(t('secretGot')) + '<br>' + esc(sec.name[l]) + '</span></div>' : '';
    showModal(secretBlock + '<div class="eyebrow">' + esc(eyebrow) + '</div><h2>' + esc(ad.sponsor[l]) + '</h2>' + (c ? couponCardHtml(c) : adHtml(shop)) + note + menuHtml(shop.id) +
      (sp ? '<p class="nearShop">📍 ' + esc(sp.name[l]) + '</p>' : '') + '<button id="mClose">' + esc(t('close')) + '</button>');
    $('mClose').onclick = closeModal; bindUse(); bindBuy(shop);
  }

  // 동전으로 받는 메뉴 목록과 구매
  function menuHtml(pid) {
    const ad = ADS[pid], ms = ad.menus || [], l = lang();
    if (!ms.length) return '';
    let h = '<h3 class="menuHead">🪙 ' + esc(t('menuTitle')) + ' <small>' + esc(t('myCoins')) + ' ' + Store.coins() + '</small></h3>';
    let canBuy = false;
    ms.forEach((m, i) => {
      const id = pid + '#m' + i, c = Store.couponOf(id), have = c && Store.statusOf(c) === 'active';
      if (!have && Store.coins() >= m.price) canBuy = true;
      h += '<div class="menuRow"><span>' + esc(m.name[l]) + '</span>' + (have ? '<span class="chip">' + esc(t('menuHave')) + '</span>' : '<button class="buy" data-m="' + esc(id) + '"' + (Store.coins() < m.price ? ' disabled' : '') + '>' + m.price + ' 🪙</button>') + '</div>';
    });
    if (!canBuy) h += '<small class="cInfo">' + esc(t('menuEarn')) + '</small>';
    return h;
  }
  function bindBuy(shop) {
    document.querySelectorAll('.buy').forEach((b) => { b.onclick = () => {
      const mid = b.dataset.m, ad = ADS[mid];
      if (!ad || Store.hasCoupon(mid)) return;
      if (!Store.spend(ad.price)) { toast(t('notEnough')); return; }
      Store.coupon(mid); refresh(); toast(t('menuBought')); openShop({ id: ad.parent }, false);
    }; });
  }
  function openVacant() {
    showModal('<div class="eyebrow">🏪</div><h2>' + esc(t('vacantTitle')) + '</h2><p>' + esc(t('vacantBody')) + '</p><button class="primary" id="mClose">' + esc(t('close')) + '</button>');
    $('mClose').onclick = closeModal;
  }

  function openSpot(spot, isNew, real) {
    const l = lang();
    showModal('<div class="eyebrow">' + (isNew ? esc(t('newSpot')) : esc(t('visit'))) + '</div><h2>' + esc(spot.name[l]) + '</h2><p>' +
      esc(spot.desc[l]) + '</p>' + (isNew ? emblemHtml(spot) : '') + (Store.hasCheckin(spot.id) ? '<p class="realBadge">📍 ' + esc(t('checkedIn')) + '</p>' : '<p class="nearShop">📍 ' + esc(t('tipGps')) + '</p>') + nearShopHtml(spot) + (GAMES[spot.id] ? '<button class="primary gameBtn" id="mGame">' + esc(t(GAME_BTN[GAMES[spot.id]])) + '</button>' : '') + '<button class="primary" id="mClose">' + esc(t('close')) + '</button>');
    $('mClose').onclick = closeModal;
    if ($('mGame')) $('mGame').onclick = () => { closeModal(); ({ fishing: Fishing, crane: Crane, cats: Cats })[GAMES[spot.id]].start(); };
    if (isNew && Store.get().visited.length === SPOTS.length) setTimeout(() => toast(t('done')), 300);
  }

  function openDex() {
    const l = lang();
    let h = '<h2>' + esc(t('dexTitle')) + ' ' + Store.get().visited.length + '/' + SPOTS.length + '</h2><p class="realBadge">📍 ' + esc(t('realCount')) + ' ' + Store.get().checkins.length + '/' + SPOTS.length + '</p><div class="emblems">';
    SPOTS.forEach((s) => { h += '<div class="emb' + (Store.has(s.id) ? '' : ' off') + (Store.hasCheckin(s.id) ? ' real' : '') + '" title="' + esc(Store.has(s.id) ? s.name[l] : '???') + '">' + (Store.has(s.id) ? s.emblem : '?') + '</div>'; });
    h += '</div>';
    // 숨은 곳 배지
    const secFound = SECRETS.filter((x) => Store.hasSecret(x.id)).length;
    h += '<p class="realBadge secretBadge">🔍 ' + esc(t('secretTitle')) + ' ' + secFound + '/' + SECRETS.length + '</p><div class="emblems">';
    SECRETS.forEach((x) => { const got = Store.hasSecret(x.id); h += '<div class="emb secret' + (got ? '' : ' off') + '" title="' + esc(got ? x.name[l] + ' — ' + x.desc[l] : t('secretUnknown')) + '">' + (got ? x.emblem : '?') + '</div>'; });
    h += '</div>';
    const order = { active: 0, used: 1, expired: 2 };
    const mine = Store.coupons().filter((c) => ADS[c.id]).sort((x, y) => order[Store.statusOf(x)] - order[Store.statusOf(y)]);
    h += '<h3>🎟 ' + esc(t('myCoupons')) + '</h3>';
    if (mine.length) mine.forEach((c) => { h += couponCardHtml(c); }); else h += '<p class="nearShop">' + esc(t('noCoupons')) + '</p>';
    h += '<ul class="dex">';
    SPOTS.forEach((s) => {
      const got = Store.has(s.id);
      h += '<li class="' + (got ? 'got' : '') + '"><span>' + (got ? '✔' : '·') + '</span><div><b>' + esc(got ? s.name[l] : '???') + '</b>' +
        (ADS[s.id] ? ' <em>🎟</em>' : '') + (Store.hasCheckin(s.id) ? ' <em>📍</em>' : '') + '<small>' + esc(got ? s.desc[l] : t('unknown')) + '</small></div></li>';
    });
    h += '</ul><div class="row"><button id="mReset">' + esc(t('reset')) + '</button><button class="primary" id="mClose">' + esc(t('close')) + '</button></div>';
    showModal(h);
    $('mClose').onclick = closeModal;
    bindUse();
    $('mReset').onclick = () => { if (confirm(t('resetAsk'))) { Store.reset(); location.reload(); } };
  }

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function hint(msg) { const el = $('hint'); el.textContent = msg || ''; el.style.display = msg ? 'block' : 'none'; }

  function initJoystick() {
    const joy = $('joy'), knob = $('knob');
    const R = 40; let id = null;
    function move(e) {
      const r = joy.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      INPUT.x = Math.abs(dx) / R > 0.25 ? dx / R : 0;
      INPUT.y = Math.abs(dy) / R > 0.25 ? dy / R : 0;
    }
    function end() { id = null; knob.style.transform = ''; INPUT.x = 0; INPUT.y = 0; }
    joy.addEventListener('pointerdown', (e) => { id = e.pointerId; joy.setPointerCapture(id); move(e); });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    joy.addEventListener('pointerup', end);
    joy.addEventListener('pointercancel', end);
  }

  // ---- GPS 체크인: 위치는 이 기기 안에서 거리 계산에만 쓰고 저장·전송하지 않음 ----
  function meters(lat1, lng1, lat2, lng2) {
    const R = 6371000, r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  function onPosition(lat, lng, acc) {
    let best = null, bd = 1e12;
    SPOTS.forEach((s) => { if (s.lat == null) return; const d = meters(lat, lng, s.lat, s.lng); if (d < bd) { bd = d; best = s; } });
    if (best && bd <= best.radius + Math.min(acc || 0, 100)) { window.checkinSpot && window.checkinSpot(best); return; }
    toast(t('gpsFar') + (best ? best.name[lang()] + ' ' + (bd >= 1000 ? (bd / 1000).toFixed(1) + 'km' : Math.round(bd) + 'm') : ''));
  }
  function checkin() {
    const fake = new URLSearchParams(location.search).get('gps'); // 테스트용: ?gps=위도,경도
    if (fake) { const [la, ln] = fake.split(',').map(Number); if (isFinite(la) && isFinite(ln)) { onPosition(la, ln, 0); return; } }
    if (!navigator.geolocation) { toast(t('gpsUnsupported')); return; }
    toast(t('gpsLocating'));
    navigator.geolocation.getCurrentPosition(
      (p) => onPosition(p.coords.latitude, p.coords.longitude, p.coords.accuracy),
      (e) => toast(e && e.code === 1 ? t('gpsDenied') : t('gpsFail')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
  }

  function init() {
    $('btnGps').onclick = checkin;
    $('btnDex').onclick = openDex;
    $('btnMap').onclick = () => window.toggleMap && window.toggleMap();
    $('btnLang').onclick = () => { const o = ['ko', 'ja', 'en']; Store.set('lang', o[(o.indexOf(lang()) + 1) % 3]); refresh(); if (modalOpen) closeModal(); };
    $('btnSnd').onclick = () => { Store.set('sound', !Store.get().sound); refresh(); };
    $('btnAct').onclick = () => window.doAction && window.doAction();
    $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
    initJoystick();
    refresh();
  }

  return { init, refresh, openSpot, openShop, openVacant, openDex, closeModal, toast, hint, t, isOpen: () => modalOpen };
})();
