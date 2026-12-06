// 미니게임: 모모치 낚시. 화면을 한 번씩 누르기만 하는 모바일 친화 게임 (5판, 약 40초).
// 흐름: 던지기 → 기다림 → 입질(빨리 누르기) → 초록 칸에서 멈추기 → 동전. 하루에 벌 수 있는 동전에는 한도가 있습니다(Store.addCoins).
// 캔버스를 320x480 논리 좌표 그대로 쓰되, 화면에 보이는 크기에 맞춰 내부 해상도를 키운다.
// (작은 캔버스를 CSS로 늘리면 글씨가 깍두기처럼 깨져 보인다)
// 미니게임 공통 화면 부품(토스·카카오 풍): 둥근 흰 카드, 단색 파랑 포인트, 그림자만 있는 글자. 좌표는 모두 320x480 논리 좌표.
window.MG = (function () {
  const FONT = '"Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif';
  const INK = '#191f28', GRAY = '#6b7684', BLUE = '#3182f6', RED = '#f04452';
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fillRR(ctx, x, y, w, h, r, fill, shadow) {
    ctx.save(); if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6; }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
  }
  function txt(ctx, s, x, y, size, color, align) { // 장면 위에 바로 쓰는 흰 글씨: 테두리 대신 부드러운 그림자
    ctx.save(); ctx.font = '800 ' + size + 'px ' + FONT; ctx.textAlign = align || 'center'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
    ctx.fillStyle = color || '#fff'; ctx.fillText(s, x, y); ctx.restore();
  }
  function ink(ctx, s, x, y, size, color, align, weight) { // 카드 위 글씨(그림자 없음)
    ctx.save(); ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT; ctx.textAlign = align || 'center'; ctx.fillStyle = color || INK; ctx.fillText(s, x, y); ctx.restore();
  }
  function chip(ctx, s, x, cy, align, o) {
    o = o || {}; ctx.save(); ctx.font = '700 13px ' + FONT; const w = Math.ceil(ctx.measureText(s).width) + 22; ctx.restore();
    const left = align === 'right' ? x - w : x; fillRR(ctx, left, cy - 14, w, 28, 14, o.bg || 'rgba(25,31,40,.62)');
    ink(ctx, s, left + w / 2, cy + 4.5, 13, o.color || '#fff', 'center', 700);
  }
  function pill(ctx, s, cx, cy, o) {
    o = o || {}; const size = o.size || 14; ctx.save(); ctx.font = '700 ' + size + 'px ' + FONT; const w = Math.ceil(ctx.measureText(s).width) + 30; ctx.restore();
    const h = size + 18; fillRR(ctx, cx - w / 2, cy - h / 2, w, h, h / 2, o.bg || '#fff', true);
    ink(ctx, s, cx, cy + size * 0.36, size, o.color || INK, 'center', 700);
  }
  function header(ctx, title, round, coins) {
    txt(ctx, title, 160, 30, 17);
    chip(ctx, round, 16, 58, 'left'); chip(ctx, coins, 304, 58, 'right');
  }
  function result(ctx, o) { // 가운데 결과 카드
    const w = 240, lines = (o.icon ? 56 : 0) + 34 + (o.sub ? 28 : 0) + (o.tag ? 24 : 0), h = 36 + lines, x = 160 - w / 2, y = (o.cy || 240) - h / 2;
    fillRR(ctx, x, y, w, h, 22, '#fff', true);
    let cy = y + 22;
    if (o.icon) { ctx.save(); ctx.font = '40px ' + FONT; ctx.textAlign = 'center'; ctx.fillText(o.icon, 160, cy + 36); ctx.restore(); cy += 56; }
    ink(ctx, o.title, 160, cy + 22, 21, o.good ? BLUE : RED, 'center', 800); cy += 34;
    if (o.sub) { ink(ctx, o.sub, 160, cy + 20, 16, INK, 'center', 700); cy += 28; }
    if (o.tag) ink(ctx, o.tag, 160, cy + 18, 13, GRAY, 'center', 600);
  }
  function summary(ctx, o) { // 끝 화면: 제목 + 항목 줄 목록
    const rows = o.rows || [], notes = o.notes || [], warns = o.warns || [], top = o.top || 110;
    const h = 24 + 36 + (o.icon ? 50 : 0) + rows.length * 40 + (notes.length + warns.length) * 22 + 18;
    fillRR(ctx, 20, top, 280, h, 24, '#fff', true);
    let y = top + 24; ink(ctx, o.title, 44, y + 24, 20, INK, 'left', 800); y += 40;
    if (o.icon) { ctx.save(); ctx.font = '28px ' + FONT; ctx.textAlign = 'center'; ctx.fillText(o.icon, 160, y + 30); ctx.restore(); y += 50; }
    rows.forEach((r, i) => {
      if (i || o.icon) { ctx.fillStyle = '#f2f4f6'; ctx.fillRect(44, y, 232, 1); }
      ink(ctx, r[0], 44, y + 25, 13, GRAY, 'left', 600); ink(ctx, r[1], 276, y + 25, 16, INK, 'right', 800); y += 40;
    });
    notes.forEach((n) => { ink(ctx, n, 160, y + 16, 12, '#8b95a1', 'center', 600); y += 22; });
    warns.forEach((n) => { ink(ctx, n, 160, y + 16, 12, RED, 'center', 700); y += 22; });
  }
  const CAPMSG = { ko: '오늘의 동전 한도에 도달했어요. 내일 또 와요!', ja: '今日のコイン上限に達しました。また明日！', en: "You've hit today's coin limit. Come back tomorrow!" };
  function blocked() { if (Store.dailyLeft() > 0) return false; UI.toast(CAPMSG[Store.get().lang] || CAPMSG.ko); return true; }
  return { FONT, rr, fillRR, txt, ink, chip, pill, header, result, summary, blocked };
})();


window.fitCanvas = function (cv, ctx) {
  const apply = () => {
    if (!cv.isConnected) { window.removeEventListener('resize', apply); return; } // 게임이 닫혔으면 정리
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const k = Math.min(6, Math.max(1, Math.ceil((r.width * dpr) / 320)));
    if (cv.width !== 320 * k) { cv.width = 320 * k; cv.height = 480 * k; }
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = true;
  };
  apply();
  window.addEventListener('resize', apply);
  return apply;
};

window.Fishing = (function () {
  const FISH = [
    { e: '🐟', n: { ko: '전갱이', ja: 'アジ', en: 'Horse mackerel' }, coins: 4, zone: 84, speed: 210, w: 60 },
    { e: '🐠', n: { ko: '도미', ja: 'タイ', en: 'Sea bream' }, coins: 8, zone: 60, speed: 270, w: 30 },
    { e: '🦑', n: { ko: '오징어', ja: 'イカ', en: 'Squid' }, coins: 14, zone: 42, speed: 330, w: 10 },
  ];
  const ROUNDS = 5;
  const TX = {
    ko: { title: '🎣 모모치 낚시', cast: '화면을 눌러 낚싯대를 던져요', wait: '기다리는 중…', bite: '입질! 지금 눌러요!', early: '너무 일찍 당겼어요', late: '놓쳤어요…', reel: '초록 칸에서 눌러요!', perfect: '완벽!', good: '잡았다!', miss: '아깝다…',
          round: '{i} / {n}', gain: '동전', end: '오늘의 수확', earned: '이번에 번 동전', left: '오늘 더 벌 수 있는 동전', cap: '오늘의 동전 한도에 도달했어요', again: '다시 하기', close: '닫기' },
    ja: { title: '🎣 ももち釣り', cast: '画面をタップして竿を投げよう', wait: '待っています…', bite: 'アタリ！今タップ！', early: '早すぎました', late: '逃した…', reel: '緑の所でタップ！', perfect: 'パーフェクト！', good: '釣れた！', miss: '惜しい…',
          round: '{i} / {n}', gain: 'コイン', end: '今日の釣果', earned: '今回のコイン', left: '今日あと稼げるコイン', cap: '今日のコイン上限に達しました', again: 'もう一度', close: '閉じる' },
    en: { title: '🎣 Momochi Fishing', cast: 'Tap to cast your line', wait: 'Waiting…', bite: 'A bite! Tap now!', early: 'Too early!', late: 'Missed it…', reel: 'Tap in the green zone!', perfect: 'Perfect!', good: 'Caught!', miss: 'So close…',
          round: '{i} / {n}', gain: 'coins', end: "Today's catch", earned: 'Coins earned', left: 'Coins you can still earn today', cap: "You've hit today's coin limit", again: 'Play again', close: 'Close' },
  };

  let cur = null; // 시험·점검용: 지금 판 상태를 읽을 수 있게 함
  function start() {
    if (document.getElementById('fish')) return;
    if (MG.blocked()) return;
    const L = TX[Store.get().lang] || TX.ko;
    const ov = document.createElement('div'); ov.id = 'fish';
    ov.innerHTML = '<div class="fishWrap"><canvas id="fishCv" width="320" height="480"></canvas><button id="fishX" aria-label="close">✕</button><div id="fishBtns" hidden><button id="fishAgain" class="primary"></button><button id="fishClose"></button></div></div>';
    document.body.appendChild(ov);
    window.MINIGAME_OPEN = true;
    const cv = document.getElementById('fishCv'), ctx = cv.getContext('2d'); window.fitCanvas(cv, ctx);
    const sfx = (f, d) => { if (window.sfx) window.sfx(f, d); };
    const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 지원 안 하면 무시 */ } };

    let S, raf = 0, last = 0, closed = false;
    function reset() { S = { phase: 'cast', t: 0, round: 1, earned: 0, got: [], fish: null, res: null, marker: 0, dir: 1, zoneC: 0, waitFor: 0, capHit: false, time: 0 }; document.getElementById('fishBtns').hidden = true; }
    reset(); cur = () => S;
    const BAR = { x: 40, y: 392, w: 240, h: 26 };
    const pick = () => { let r = Math.random() * 100; for (const f of FISH) { if ((r -= f.w) < 0) return f; } return FISH[0]; };

    function result(kind, fish, coins) {
      S.phase = 'result'; S.t = 0; S.res = { kind, fish, coins: 0 };
      if (kind === 'perfect' || kind === 'good') {
        const granted = Store.addCoins(coins, 'fishing');
        if (granted < coins) S.capHit = true;
        S.res.coins = granted; S.earned += granted; S.got.push(fish.e); UI.refresh();
        sfx(kind === 'perfect' ? 784 : 659, 0.14); setTimeout(() => sfx(988, 0.16), 120); buzz(40);
      } else sfx(196, 0.2);
    }
    function onTap() {
      if (S.phase === 'cast') { S.phase = 'wait'; S.t = 0; S.waitFor = 1.2 + Math.random() * 1.8; sfx(440, 0.06); }
      else if (S.phase === 'wait') result('early', null, 0);
      else if (S.phase === 'bite') {
        S.fish = pick(); S.phase = 'reel'; S.t = 0; S.marker = 0; S.dir = 1;
        S.zoneC = BAR.w * (0.22 + Math.random() * 0.56); sfx(523, 0.06);
      } else if (S.phase === 'reel') {
        const c = S.marker + 3, d = Math.abs(c - S.zoneC), z = S.fish.zone;
        if (d <= z * 0.15) result('perfect', S.fish, Math.floor(S.fish.coins * 1.5));
        else if (d <= z / 2) result('good', S.fish, S.fish.coins);
        else result('miss', S.fish, 0);
      } else if (S.phase === 'result' && S.t > 0.7) nextRound();
    }
    function nextRound() {
      S.round++;
      if (S.round > ROUNDS || Store.dailyLeft() <= 0) { S.phase = 'end'; document.getElementById('fishBtns').hidden = false; document.getElementById('fishAgain').hidden = Store.dailyLeft() <= 0; }
      else { S.phase = 'cast'; S.t = 0; }
    }
    function update(dt) {
      S.time += dt; S.t += dt;
      if (S.phase === 'wait' && S.t >= S.waitFor) { S.phase = 'bite'; S.t = 0; sfx(880, 0.1); buzz(80); }
      else if (S.phase === 'bite' && S.t > 0.95) result('late', null, 0);
      else if (S.phase === 'reel') {
        S.marker += S.dir * S.fish.speed * dt;
        if (S.marker > BAR.w - 6) { S.marker = BAR.w - 6; S.dir = -1; } else if (S.marker < 0) { S.marker = 0; S.dir = 1; }
        if (S.t > 5) result('miss', S.fish, 0);
      } else if (S.phase === 'result' && S.t > 1.8) nextRound();
    }

    // ---- 그리기 ----
    const FONT = MG.FONT;
    const txt = (s, x, y, size, color, align) => MG.txt(ctx, s, x, y, size, color, align);
    function draw() {
      const t = S.time;
      // 하늘과 바다
      ctx.fillStyle = '#8fd3f0'; ctx.fillRect(0, 0, 320, 170); ctx.fillStyle = '#b5e3f6'; ctx.fillRect(0, 110, 320, 60);
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(250, 70, 26, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(30 + (t * 6) % 40, 50, 46, 10); ctx.fillRect(48 + (t * 6) % 40, 42, 24, 10);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#3480c0' : '#3b8fd0'; ctx.fillRect(0, 170 + i * 40, 320, 40); }
      ctx.fillStyle = '#ffffff55'; for (let i = 0; i < 9; i++) { const y = 190 + i * 32, x = ((i * 77 + t * 20) % 340) - 20; ctx.fillRect(x, y, 26, 2); }
      // 부두와 낚시꾼
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, 332, 120, 14); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(10, 346, 6, 50); ctx.fillRect(100, 346, 6, 50);
      ctx.fillStyle = '#a8743a'; for (let x = 8; x < 120; x += 16) ctx.fillRect(x, 332, 2, 14);
      ctx.fillStyle = '#e8c26a'; ctx.fillRect(42, 290, 24, 5); ctx.fillRect(47, 284, 14, 7);
      ctx.fillStyle = '#f2c9a0'; ctx.fillRect(48, 295, 12, 11); ctx.fillStyle = '#3c78c4'; ctx.fillRect(46, 306, 16, 18); ctx.fillStyle = '#b9a36a'; ctx.fillRect(47, 324, 6, 9); ctx.fillRect(55, 324, 6, 9);
      ctx.fillStyle = '#e0662c'; ctx.fillRect(36, 304, 10, 16);
      // 찌
      const bx = 205, wait = S.phase === 'wait', bite = S.phase === 'bite' || S.phase === 'reel';
      let by = 262 + Math.sin(t * 3) * 3;
      if (S.phase === 'cast') { by = 300; }
      if (bite) by = 262 + 12 + Math.sin(t * 40) * 3;
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(62, 308); ctx.lineTo(100, 250); ctx.stroke();
      ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(100, 250); ctx.quadraticCurveTo((100 + bx) / 2, 240, bx, by); ctx.stroke();
      ctx.strokeStyle = '#ffffff88'; ctx.beginPath(); ctx.ellipse(bx, by + 6, 14 + (t * 20) % 14, 4 + ((t * 20) % 14) / 4, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#e03c3c'; ctx.beginPath(); ctx.arc(bx, by, 7, Math.PI, 0); ctx.fill();
      if (S.phase === 'bite') { ctx.fillStyle = '#ffd84a'; ctx.fillRect(bx - 4, by - 44, 8, 22); ctx.fillRect(bx - 4, by - 17, 8, 8); }
      // 윗줄: 이름·판 수·동전
      MG.header(ctx, TX[Store.get().lang].title, L.round.replace('{i}', Math.min(S.round, ROUNDS)).replace('{n}', ROUNDS), '🪙 ' + Store.coins());
      // 상태 안내
      const msg = { cast: L.cast, wait: L.wait, bite: L.bite, reel: L.reel }[S.phase];
      if (msg) MG.pill(ctx, msg, 160, 334 + (S.phase === 'reel' ? 0 : 20), { bg: S.phase === 'bite' ? '#ffd84a' : '#fff', size: 15 });
      // 낚시 바
      if (S.phase === 'reel') {
        MG.fillRR(ctx, BAR.x - 4, BAR.y - 4, BAR.w + 8, BAR.h + 8, 17, 'rgba(25,31,40,.85)');
        const z = S.fish.zone; MG.fillRR(ctx, BAR.x + S.zoneC - z / 2, BAR.y, z, BAR.h, 13, '#2fb36d'); MG.fillRR(ctx, BAR.x + S.zoneC - z * 0.15, BAR.y, z * 0.3, BAR.h, 13, '#9be8b4');
        MG.fillRR(ctx, BAR.x + S.marker, BAR.y - 5, 6, BAR.h + 10, 3, '#fff', true);
        ctx.font = '28px ' + FONT; ctx.textAlign = 'center'; ctx.fillText(S.fish.e, bx, by + 40 + Math.sin(t * 8) * 4);
      }
      // 결과
      if (S.phase === 'result') {
        const r = S.res;
        if (r.fish && (r.kind === 'perfect' || r.kind === 'good')) MG.result(ctx, { cy: 255, icon: r.fish.e, title: L[r.kind], sub: r.fish.n[Store.get().lang] + (r.coins ? '  +' + r.coins + ' 🪙' : ''), tag: r.coins ? '' : L.cap, good: true });
        else MG.result(ctx, { cy: 255, title: L[r.kind] || L.miss, good: false });
      }
      // 끝: 요약
      if (S.phase === 'end') {
        MG.summary(ctx, { top: 110, title: L.end, icon: S.got.join(' ') || '—', rows: [[L.earned, '+' + S.earned + ' 🪙'], [L.left, String(Store.dailyLeft())]], warns: (S.capHit || Store.dailyLeft() <= 0) ? [L.cap] : [] });
      }
    }
    function frame(ts) {
      if (closed) return;
      const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
      update(dt); draw(); raf = requestAnimationFrame(frame);
    }

    function close() {
      if (closed) return; closed = true; cur = null; cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey); window.MINIGAME_OPEN = false;
      ov.remove(); UI.refresh();
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onTap(); }
    }
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
    window.addEventListener('keydown', onKey);
    document.getElementById('fishX').onclick = close;
    document.getElementById('fishClose').textContent = L.close; document.getElementById('fishClose').onclick = close;
    document.getElementById('fishAgain').textContent = L.again; document.getElementById('fishAgain').onclick = () => { if (MG.blocked()) return; reset(); };
    raf = requestAnimationFrame(frame);
  }
  return { start, state: () => (cur ? cur() : null) };
})();

// 미니게임: 캐널시티 인형 알바. 손님이 주문한 인형을 움직이는 집게로 집어 배달하는 일(실력 게임, 운으로 정해지는 뽑기가 아님).
// 흐름: 주문 확인 → 좌우로 움직이는 집게를 보고 알맞은 순간에 누르기 → 집게가 내려가 집기 → 맞게 집으면 동전. 5건이 한 번의 근무입니다.
window.Crane = (function () {
  const DOLLS = [
    { e: '🧸', n: { ko: '곰 인형', ja: 'くまのぬいぐるみ', en: 'teddy bear' } }, { e: '🐰', n: { ko: '토끼 인형', ja: 'うさぎ', en: 'bunny' } },
    { e: '🐱', n: { ko: '고양이 인형', ja: 'ねこ', en: 'kitty' } }, { e: '🐶', n: { ko: '강아지 인형', ja: 'いぬ', en: 'puppy' } },
    { e: '🐼', n: { ko: '판다 인형', ja: 'パンダ', en: 'panda' } }, { e: '🦊', n: { ko: '여우 인형', ja: 'きつね', en: 'fox' } },
    { e: '🐸', n: { ko: '개구리 인형', ja: 'かえる', en: 'froggy' } },
  ];
  const ORDERS = 5, MIN_X = 46, MAX_X = 274, SLOT0 = 47, SLOT_W = 38, TOL = 16;
  const TX = {
    ko: { title: '🧸 캐널시티 인형 알바', order: '주문이 들어왔어요!', want: '{n}을 집어 주세요', go: '알맞은 순간에 눌러요!', ok: '배달 완료!', center: '정확해요!', fast: '빨라요!', wrong: '다른 인형이에요…', empty: '허탕이에요…', gain: '동전',
          round: '{i} / {n}', end: '오늘의 근무 결과', done: '배달한 인형', earned: '이번에 번 동전', left: '오늘 더 벌 수 있는 동전', cap: '오늘의 동전 한도에 도달했어요', again: '다시 일하기', close: '닫기' },
    ja: { title: '🧸 キャナルシティ ぬいぐるみバイト', order: '注文が入りました！', want: '{n}を取ってください', go: 'タイミングよくタップ！', ok: '配達完了！', center: 'ピッタリ！', fast: '速い！', wrong: '違うぬいぐるみです…', empty: '取れませんでした…', gain: 'コイン',
          round: '{i} / {n}', end: '今日のバイト結果', done: '配達した数', earned: '今回のコイン', left: '今日あと稼げるコイン', cap: '今日のコイン上限に達しました', again: 'もう一度働く', close: '閉じる' },
    en: { title: '🧸 Canal City Plush Job', order: 'New order!', want: 'Grab the {n}', go: 'Tap at the right moment!', ok: 'Delivered!', center: 'Spot on!', fast: 'Fast!', wrong: 'Wrong plush…', empty: 'Nothing caught…', gain: 'coins',
          round: '{i} / {n}', end: "Today's shift", done: 'Delivered', earned: 'Coins earned', left: 'Coins you can still earn today', cap: "You've hit today's coin limit", again: 'Work again', close: 'Close' },
  };
  let cur = null;

  function start() {
    if (document.getElementById('fish')) return;
    if (MG.blocked()) return;
    const lang = Store.get().lang, L = TX[lang] || TX.ko;
    const ov = document.createElement('div'); ov.id = 'fish';
    ov.innerHTML = '<div class="fishWrap"><canvas id="fishCv" width="320" height="480"></canvas><button id="fishX" aria-label="close">✕</button><div id="fishBtns" hidden><button id="fishAgain" class="primary"></button><button id="fishClose"></button></div></div>';
    document.body.appendChild(ov);
    window.MINIGAME_OPEN = true;
    const cv = document.getElementById('fishCv'), ctx = cv.getContext('2d'); window.fitCanvas(cv, ctx);
    const sfx = (f, d) => { if (window.sfx) window.sfx(f, d); };
    const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 지원 안 하면 무시 */ } };
    const FONT = '"Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif';

    let S, raf = 0, last = 0, closed = false;
    const shuffle = () => { const a = DOLLS.map((d, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function newOrder() {
      S.shelf = shuffle().map((di, slot) => ({ di, x: SLOT0 + slot * SLOT_W, gone: false }));
      S.target = Math.floor(Math.random() * DOLLS.length); S.phase = 'intro'; S.t = 0; S.moveT = 0; S.clawX = MIN_X; S.dir = 1; S.carry = null; S.res = null;
      S.speed = Math.min(190, 110 + (S.round - 1) * 20);
    }
    function reset() { S = { round: 1, earned: 0, done: 0, capHit: false, time: 0 }; newOrder(); document.getElementById('fishBtns').hidden = true; }
    reset(); cur = () => S;

    function onTap() {
      if (S.phase === 'intro' && S.t > 0.3) { S.phase = 'move'; S.t = 0; S.moveT = 0; sfx(440, 0.05); }
      else if (S.phase === 'move') { S.phase = 'drop'; S.t = 0; S.decided = false; sfx(330, 0.08); }
      else if (S.phase === 'result' && S.t > 0.7) nextRound();
    }
    function nextRound() {
      S.round++;
      if (S.round > ORDERS || Store.dailyLeft() <= 0) { S.phase = 'end'; document.getElementById('fishBtns').hidden = false; document.getElementById('fishAgain').hidden = Store.dailyLeft() <= 0; } else newOrder();
    }
    function decide() { // 집게가 바닥에 닿아 닫힐 때 무엇을 집었는지 결정
      S.decided = true;
      let hit = null, best = 1e9;
      S.shelf.forEach((d) => { const dd = Math.abs(d.x - S.clawX); if (!d.gone && dd <= TOL && dd < best) { best = dd; hit = d; } });
      if (!hit) { S.res = { kind: 'empty', coins: 0, tags: [] }; sfx(196, 0.2); return; }
      if (hit.di !== S.target) { S.res = { kind: 'wrong', coins: 0, tags: [] }; hit.gone = true; S.carry = hit; sfx(220, 0.2); return; }
      const tags = []; let coins = 4;
      if (best <= 6) { coins += 2; tags.push('center'); }
      if (S.moveT <= 4) { coins += 2; tags.push('fast'); }
      const granted = Store.addCoins(coins, 'crane');
      if (granted < coins) S.capHit = true;
      S.earned += granted; S.done++; hit.gone = true; S.carry = hit; UI.refresh();
      S.res = { kind: 'ok', coins: granted, tags };
      sfx(659, 0.12); setTimeout(() => sfx(988, 0.16), 120); buzz(40);
    }
    function update(dt) {
      S.time += dt; S.t += dt;
      if (S.phase === 'move') {
        S.moveT += dt; S.clawX += S.dir * S.speed * dt;
        if (S.clawX > MAX_X) { S.clawX = MAX_X; S.dir = -1; } else if (S.clawX < MIN_X) { S.clawX = MIN_X; S.dir = 1; }
      } else if (S.phase === 'drop') {
        if (S.t >= 0.8 && !S.decided) decide();
        if (S.t >= 1.4) { S.phase = 'result'; S.t = 0; }
      } else if (S.phase === 'result' && S.t > 1.9) nextRound();
    }

    const txt = (s, x, y, size, color, align) => MG.txt(ctx, s, x, y, size, color, align);
    function emoji(e, x, y, size) { ctx.font = size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(e, x, y); }
    function clawY() {
      if (S.phase !== 'drop') return 134;
      const t = S.t; return t < 0.55 ? 134 + (t / 0.55) * 176 : t < 0.8 ? 310 : 310 - Math.min(1, (t - 0.8) / 0.6) * 176;
    }
    function draw() {
      // 가게 벽과 바닥
      ctx.fillStyle = '#ffe3ec'; ctx.fillRect(0, 0, 320, 480); ctx.fillStyle = '#ffc9d9'; for (let x = 0; x < 320; x += 40) ctx.fillRect(x, 0, 20, 70);
      ctx.fillStyle = '#d9a37a'; ctx.fillRect(0, 410, 320, 70); ctx.fillStyle = '#c28d64'; for (let x = 0; x < 320; x += 40) ctx.fillRect(x, 410, 2, 70);
      // 기계: 틀과 유리
      ctx.fillStyle = '#ff6fa0'; ctx.fillRect(14, 78, 292, 300); ctx.fillStyle = '#ffd84a'; ctx.fillRect(14, 78, 292, 8);
      ctx.fillStyle = '#2b1d3a'; ctx.fillRect(26, 108, 268, 244); ctx.fillStyle = '#4a3768'; ctx.fillRect(26, 108, 268, 20);
      ctx.fillStyle = '#ffffff22'; ctx.fillRect(34, 114, 18, 230);
      ctx.fillStyle = '#8a6a4a'; ctx.fillRect(26, 342, 268, 10); // 선반
      ctx.fillStyle = '#c0c0d0'; ctx.fillRect(26, 106, 268, 6); // 레일
      // 헤더
      MG.header(ctx, L.title, L.round.replace('{i}', Math.min(S.round, ORDERS)).replace('{n}', ORDERS), '🪙 ' + Store.coins());
      // 인형들
      S.shelf.forEach((d) => { if (!d.gone) emoji(DOLLS[d.di].e, d.x, 338, 32); });
      // 집게
      const cy = clawY(), cx = S.clawX, closed = S.phase === 'drop' && S.t >= 0.65 || S.phase === 'result';
      ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, 109); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.fillStyle = '#d0d0e0'; ctx.fillRect(cx - 9, 106, 18, 8); ctx.fillStyle = '#e0e0f0'; ctx.fillRect(cx - 8, cy, 16, 9);
      ctx.strokeStyle = '#e0e0f0'; ctx.lineWidth = 3; const open = closed ? 5 : 15;
      ctx.beginPath(); ctx.moveTo(cx - 7, cy + 8); ctx.lineTo(cx - open, cy + 24); ctx.lineTo(cx - open + 4, cy + 28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 7, cy + 8); ctx.lineTo(cx + open, cy + 24); ctx.lineTo(cx + open - 4, cy + 28); ctx.stroke();
      if (S.carry && (S.phase === 'drop' && S.t > 0.8 || S.phase === 'result')) emoji(DOLLS[S.carry.di].e, cx, S.phase === 'result' ? 150 : cy + 34, 30);
      // 하단 안내와 주문서
      MG.fillRR(ctx, 20, 386, 280, 72, 20, '#fff', true);
      emoji(DOLLS[S.target].e, 56, 432, 34);
      const tgt = DOLLS[S.target].n[lang] || DOLLS[S.target].n.ko;
      ctx.font = '700 15px ' + FONT; ctx.textAlign = 'left'; ctx.fillStyle = '#191f28'; ctx.fillText(L.want.replace('{n}', tgt), 86, 418);
      ctx.font = '700 12px ' + FONT; ctx.fillStyle = '#3182f6'; ctx.fillText(S.phase === 'intro' ? L.order : S.phase === 'move' ? L.go : '', 86, 440);
      // 결과
      if (S.phase === 'result' && S.res) {
        if (S.res.kind === 'ok') MG.result(ctx, { cy: 250, icon: DOLLS[S.target].e, title: L.ok, sub: S.res.coins ? '+' + S.res.coins + ' 🪙 ' + L.gain : '', tag: S.res.coins ? S.res.tags.map((k) => L[k]).join(' · ') : L.cap, good: true });
        else MG.result(ctx, { cy: 250, title: L[S.res.kind], good: false });
      }
      if (S.phase === 'end') {
        ctx.fillStyle = '#d9a37a'; ctx.fillRect(0, 384, 320, 96); // 아래 주문서를 가려 버튼과 겹치지 않게
        MG.summary(ctx, { top: 110, title: L.end, rows: [[L.done, S.done + ' / ' + ORDERS], [L.earned, '+' + S.earned + ' 🪙'], [L.left, String(Store.dailyLeft())]], warns: (S.capHit || Store.dailyLeft() <= 0) ? [L.cap] : [] });
      }
    }
    function frame(ts) { if (closed) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    function close() { if (closed) return; closed = true; cur = null; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.MINIGAME_OPEN = false; ov.remove(); UI.refresh(); }
    function onKey(e) { if (e.key === 'Escape') close(); else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onTap(); } }
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
    window.addEventListener('keydown', onKey);
    document.getElementById('fishX').onclick = close;
    document.getElementById('fishClose').textContent = L.close; document.getElementById('fishClose').onclick = close;
    document.getElementById('fishAgain').textContent = L.again; document.getElementById('fishAgain').onclick = () => { if (MG.blocked()) return; reset(); };
    raf = requestAnimationFrame(frame);
  }
  return { start, state: () => (cur ? cur() : null) };
})();

// 미니게임: 하카타역 고양이 잡기. 광장을 가로질러 도망 다니는 고양이를 15초 동안 터치해서 잡습니다(강아지를 건드리면 시간이 줄어요).
// 동전 = 2.3 × √점수(점수가 높을수록 완만하게 늘어남), 한 판 최대 40개(하루 한도에도 포함). 실력으로만 정해지고 운으로 정해지는 상품은 없습니다.
window.Cats = (function () {
  const TIME = 15, MAX_COINS = 40, HIT_R = 30;
  const KINDS = [
    { k: 'cat', e: '🐱', w: 60, v: 2, sp: [90, 130] }, { k: 'calico', e: '🐈', w: 24, v: 4, sp: [150, 190] },
    { k: 'gold', e: '😺', w: 6, v: 8, sp: [200, 240] }, { k: 'dog', e: '🐕', w: 10, v: 0, sp: [95, 125] },
  ];
  const TX = {
    ko: { title: '🐱 하카타 고양이 잡기', ready: '화면을 눌러 시작!', how: '고양이를 터치해서 잡아요', dog: '강아지는 건드리지 마요! (−2초)', time: '남은 시간', caught: '잡은 고양이', combo: '콤보', hitdog: '앗! 강아지!',
          end: '결과', earned: '이번에 번 동전', left: '오늘 더 벌 수 있는 동전', cap: '오늘의 동전 한도에 도달했어요', max: '한 판 최대 {n}개까지 받아요', again: '다시 하기', close: '닫기' },
    ja: { title: '🐱 博多 ねこつかまえ', ready: 'タップしてスタート！', how: 'ねこをタップしてつかまえよう', dog: '犬にはさわらないで！(−2秒)', time: '残り時間', caught: 'つかまえたねこ', combo: 'コンボ', hitdog: 'あっ！犬！',
          end: '結果', earned: '今回のコイン', left: '今日あと稼げるコイン', cap: '今日のコイン上限に達しました', max: '1回最大{n}枚までもらえます', again: 'もう一度', close: '閉じる' },
    en: { title: '🐱 Hakata Cat Catch', ready: 'Tap to start!', how: 'Tap the cats to catch them', dog: "Don't touch the dogs! (−2s)", time: 'Time left', caught: 'Cats caught', combo: 'Combo', hitdog: 'Oops! A dog!',
          end: 'Result', earned: 'Coins earned', left: 'Coins you can still earn today', cap: "You've hit today's coin limit", max: 'Up to {n} coins per round', again: 'Play again', close: 'Close' },
  };
  let cur = null;

  function start() {
    if (document.getElementById('fish')) return;
    if (MG.blocked()) return;
    const L = TX[Store.get().lang] || TX.ko;
    const ov = document.createElement('div'); ov.id = 'fish';
    ov.innerHTML = '<div class="fishWrap"><canvas id="fishCv" width="320" height="480"></canvas><button id="fishX" aria-label="close">✕</button><div id="fishBtns" hidden><button id="fishAgain" class="primary"></button><button id="fishClose"></button></div></div>';
    document.body.appendChild(ov);
    window.MINIGAME_OPEN = true;
    const cv = document.getElementById('fishCv'), ctx = cv.getContext('2d'); window.fitCanvas(cv, ctx);
    const sfx = (f, d) => { if (window.sfx) window.sfx(f, d); };
    const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 지원 안 하면 무시 */ } };
    const FONT = '"Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif';

    let S, raf = 0, last = 0, closed = false;
    function reset() { S = { phase: 'ready', t: 0, left: TIME, score: 0, caught: 0, combo: 0, comboT: 9, ents: [], pops: [], spawnT: 0.4, earned: 0, capHit: false, time: 0 }; document.getElementById('fishBtns').hidden = true; }
    reset(); cur = () => S;
    const pickKind = () => { let r = Math.random() * 100; for (const k of KINDS) { if ((r -= k.w) < 0) return k; } return KINDS[0]; };

    function spawn() {
      const k = pickKind(), sp = k.sp[0] + Math.random() * (k.sp[1] - k.sp[0]), fromLeft = Math.random() < 0.5;
      const e = { ...k, x: fromLeft ? -24 : 344, y: 110 + Math.random() * 330, vx: (fromLeft ? 1 : -1) * sp, ph: Math.random() * 6, amp: 10 + Math.random() * 26, fq: 2 + Math.random() * 3, t: 0 };
      e.y0 = e.y; S.ents.push(e);
    }
    function pop(text, x, y, color) { S.pops.push({ text, x, y, t: 0, color }); }
    function onTap(px, py) {
      if (S.phase === 'ready') { S.phase = 'play'; S.t = 0; sfx(440, 0.06); return; }
      if (S.phase !== 'play') return;
      let hit = null, best = 1e9;
      S.ents.forEach((e) => { const d = Math.hypot(e.x - px, e.y - py); if (d <= HIT_R && d < best) { best = d; hit = e; } });
      if (!hit) { S.combo = 0; sfx(180, 0.05); return; }
      S.ents.splice(S.ents.indexOf(hit), 1);
      if (hit.k === 'dog') { S.left = Math.max(0, S.left - 2); S.combo = 0; pop(L.hitdog, hit.x, hit.y, '#ffb0a0'); sfx(150, 0.25); buzz(120); return; }
      S.combo = S.comboT <= 1.5 ? S.combo + 1 : 1; S.comboT = 0;
      const v = hit.v + Math.floor(S.combo / 3); S.score += v; S.caught++;
      pop('+' + v, hit.x, hit.y, hit.k === 'gold' ? '#ffd84a' : '#fff'); sfx(hit.k === 'gold' ? 988 : 660, 0.08); buzz(25);
    }
    function finish() {
      S.phase = 'end'; S.t = 0;
      const want = Math.min(MAX_COINS, Math.floor(2.3 * Math.sqrt(S.score))), granted = Store.addCoins(want, 'cats');
      if (granted < want) S.capHit = true; S.earned = granted; UI.refresh();
      if (granted > 0) { sfx(784, 0.12); setTimeout(() => sfx(1047, 0.18), 130); }
      document.getElementById('fishBtns').hidden = false; document.getElementById('fishAgain').hidden = Store.dailyLeft() <= 0;
    }
    function update(dt) {
      S.time += dt; S.t += dt;
      S.pops.forEach((p) => { p.t += dt; }); S.pops = S.pops.filter((p) => p.t < 0.8);
      if (S.phase !== 'play') return;
      S.left -= dt; S.comboT += dt;
      if (S.left <= 0) { S.left = 0; finish(); return; }
      S.spawnT -= dt;
      const maxN = S.t > 7 ? 5 : 4;
      if (S.spawnT <= 0 && S.ents.length < maxN) { spawn(); S.spawnT = Math.max(0.4, 0.8 - S.t * 0.025); }
      S.ents.forEach((e) => { e.t += dt; e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * e.fq + e.ph) * e.amp; });
      S.ents = S.ents.filter((e) => e.x > -40 && e.x < 360);
    }

    const txt = (s, x, y, size, color, align) => MG.txt(ctx, s, x, y, size, color, align);
    // 도트 동물(정면). 왼쪽 절반만 적고 좌우로 거울처럼 붙인다. 고양이=뾰족한 귀·수염·주황 줄무늬·꼬리, 강아지=늘어진 갈색 귀·큰 검은 코·내민 혀·빨간 목줄
    const U = 3, mir = (rows) => rows.map((h) => h + h.split('').reverse().join(''));
    const CAT = mir(['..o.....', '..po....', '.oppooo.', 'occccdcd', 'occccccc', 'oceecccc', 'oceecccc', 'occcwwwn', 'occccwww', '.occcccc', '.ocdccdc', '.occcccc', '.owwo...', '.oooo...']);
    const DOG = mir(['...ooooo', '..occccc', '.obbcccc', 'obbbcccc', 'obbbcecc', 'obbbcecc', 'obbbcwww', 'obbbcwnn', 'obbbcwwp', '.obbcwwp', '.orrrrrr', '.obbcccc', '.obbcccc', '.obbo...', '.oooo...']);
    function pet(e) {
      const dog = e.k === 'dog', rows = dog ? DOG : CAT, cal = e.k === 'calico', gold = e.k === 'gold';
      const pal = dog ? { o: '#3a2412', c: '#b8803f', b: '#6b3f1a', w: '#f7ecd8', e: '#111', n: '#111', p: '#f06a7a', r: '#e5484d' }
        : { o: '#4a2a0c', c: gold ? '#ffd84a' : cal ? '#ffffff' : '#f0a040', d: gold ? '#e0a820' : cal ? '#f0a040' : '#c07418', p: '#ff9db4', w: '#ffffff', e: '#222', n: '#ff7a9a' };
      const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x * U), Math.round(y * U), w * U, h * U); };
      const bob = Math.floor(e.t * 8) % 2 ? -1 : 0, sway = Math.floor(e.t * 6) % 2;
      ctx.save(); ctx.translate(0, bob * U * 0.5);
      const Q = (c, x, y, w, h) => R(c, x - 8, y - 7, w, h); // 스프라이트 칸 좌표로 그리기
      // 꼬리(몸 뒤)
      if (dog) { Q(pal.o, 14, 8 - sway, 2, 1); Q(pal.c, 14, 9 - sway, 2, 3); Q(pal.o, 16, 8 - sway, 1, 5); Q(pal.o, 14, 12 - sway, 2, 1); }
      else { Q(pal.o, 15, 6, 3, 1); Q(pal.c, 15 + sway, 7, 2, 5); Q(pal.o, 14 + sway, 7, 1, 5); Q(pal.o, 17 + sway, 7, 1, 5); Q(pal.o, 15 + sway, 12, 2, 1); }
      rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch !== '.' && pal[ch]) R(pal[ch], x - 8, y - 7, 1, 1); } });
      if (cal) { Q('#2b2b2b', 4, 2, 3, 3); Q('#f0a040', 9, 3, 3, 3); }
      if (!dog) { ctx.fillStyle = '#fff'; ctx.fillRect(-11 * U, 0.4 * U, 3 * U, 1); ctx.fillRect(-11 * U, 1.6 * U, 3 * U, 1); ctx.fillRect(8 * U, 0.4 * U, 3 * U, 1); ctx.fillRect(8 * U, 1.6 * U, 3 * U, 1); } // 수염
      ctx.restore();
    }
    function draw() {
      // 역 광장: 건물 윗부분 + 타일 바닥
      ctx.fillStyle = '#e8dcc6'; ctx.fillRect(0, 0, 320, 80); ctx.fillStyle = '#7fb4d6'; ctx.fillRect(18, 18, 284, 44);
      ctx.fillStyle = '#ffffff55'; for (let x = 30; x < 300; x += 14) ctx.fillRect(x, 18, 2, 44);
      ctx.fillStyle = '#b5683a'; ctx.fillRect(0, 68, 320, 12); ctx.fillStyle = '#f3ead8'; ctx.fillRect(136, 0, 48, 32); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(160, 14, 10, 0, 7); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(160, 14); ctx.lineTo(160, 7); ctx.moveTo(160, 14); ctx.lineTo(166, 14); ctx.stroke();
      for (let y = 80; y < 480; y += 40) for (let x = 0; x < 320; x += 40) { ctx.fillStyle = ((x + y) / 40) % 2 ? '#cfc7b8' : '#d8d0c2'; ctx.fillRect(x, y, 40, 40); }
      ctx.fillStyle = '#6fa04f'; [30, 290].forEach((x) => { ctx.fillRect(x - 14, 96, 28, 14); }); ctx.fillStyle = '#2f8f3f'; [30, 290].forEach((x) => { ctx.beginPath(); ctx.arc(x, 92, 12, 0, 7); ctx.fill(); });
      // 헤더
      MG.fillRR(ctx, 12, 86, 296, 36, 18, 'rgba(25,31,40,.72)');
      txt(L.time + ' ' + Math.ceil(S.left), 28, 109, 14, '#fff', 'left'); txt('🪙 ' + Store.coins(), 294, 109, 14, '#fff', 'right');
      MG.fillRR(ctx, 140, 100, 90, 8, 4, 'rgba(255,255,255,.25)'); MG.fillRR(ctx, 140, 100, Math.max(8, 90 * (S.left / TIME)), 8, 4, S.left < 8 ? '#f04452' : '#3182f6');
      // 고양이·강아지
      S.ents.forEach((e) => {
        if (e.k === 'gold') { ctx.fillStyle = '#ffd84a66'; ctx.beginPath(); ctx.arc(e.x, e.y, 26 + Math.sin(S.time * 8) * 3, 0, 7); ctx.fill(); }
        ctx.save(); ctx.translate(e.x, e.y); pet(e); ctx.restore();
      });
      S.pops.forEach((p) => txt(p.text, p.x, p.y - p.t * 50, 18, p.color));
      if (S.phase === 'play' && S.combo >= 2) txt(L.combo + ' ' + S.combo, 160, 134, 15, '#9be89b');
      if (S.phase === 'play') txt(L.caught + ' ' + S.caught + ' · ' + S.score, 160, 470, 14, '#fff');
      // 시작 안내
      if (S.phase === 'ready') {
        MG.fillRR(ctx, 20, 150, 280, 220, 24, '#fff', true);
        MG.ink(ctx, L.title, 160, 196, 19, '#191f28', 'center', 800); MG.ink(ctx, L.how, 160, 236, 15, '#4e5968'); MG.ink(ctx, L.dog, 160, 262, 13, '#f04452'); MG.ink(ctx, L.max.replace('{n}', MAX_COINS), 160, 288, 13, '#8b95a1', 'center', 600);
        MG.fillRR(ctx, 44, 314, 232, 40, 20, '#3182f6'); MG.ink(ctx, L.ready, 160, 340, 15, '#fff', 'center', 800);
      }
      if (S.phase === 'end') {
        MG.summary(ctx, { top: 110, title: L.end, rows: [[L.caught, S.caught + '  (' + S.score + ')'], [L.earned, '+' + S.earned + ' 🪙'], [L.left, String(Store.dailyLeft())]], notes: Math.floor(2.3 * Math.sqrt(S.score)) > MAX_COINS ? [L.max.replace('{n}', MAX_COINS)] : [], warns: (S.capHit || Store.dailyLeft() <= 0) ? [L.cap] : [] });
      }
    }
    function frame(ts) { if (closed) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    function close() { if (closed) return; closed = true; cur = null; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.MINIGAME_OPEN = false; ov.remove(); UI.refresh(); }
    function onKey(e) { if (e.key === 'Escape') close(); else if ((e.key === ' ' || e.key === 'Enter') && S.phase === 'ready') { e.preventDefault(); onTap(0, 0); } }
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); onTap((e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * 480 / r.height); });
    window.addEventListener('keydown', onKey);
    document.getElementById('fishX').onclick = close;
    document.getElementById('fishClose').textContent = L.close; document.getElementById('fishClose').onclick = close;
    document.getElementById('fishAgain').textContent = L.again; document.getElementById('fishAgain').onclick = () => { if (MG.blocked()) return; reset(); };
    raf = requestAnimationFrame(frame);
  }
  return { start, state: () => (cur ? cur() : null) };
})();

// 미니게임: 헤이와다이 허들 높이 뛰기. 달려가는 선수가 허들 앞에서 한 번 눌러 뛴다.
// 누르는 순간의 게이지가 점프 높이, 누르는 위치(허들까지의 거리)가 포물선의 어느 지점에서 허들을 넘는지를 정한다. 5개 허들, 갈수록 높아짐.
window.Hurdle = (function () {
  const ROUNDS = 5, HEIGHTS = [26, 40, 54, 68, 82], MAXH = 112, RUN = 120, T = 0.8, GROUND = 330, HX = 250, X0 = 28;
  const TX = {
    ko: { title: '🏃 헤이와다이 허들 높이 뛰기', ready: '화면을 눌러 달리기 시작!', go: '게이지가 높을 때, 허들 앞에서 눌러요!', clear: '허들 통과!', perfect: '아슬아슬!', hit: '허들에 걸렸어요…', low: '점프가 낮았어요', gain: '동전', power: '점프력',
          round: '{i} / {n}', end: '오늘의 기록', done: '넘은 허들', earned: '이번에 번 동전', left: '오늘 더 벌 수 있는 동전', cap: '오늘의 동전 한도에 도달했어요', again: '다시 뛰기', close: '닫기' },
    ja: { title: '🏃 平和台 ハードル高跳び', ready: '画面をタップしてスタート！', go: 'ゲージが高い時、ハードルの前でタップ！', clear: 'クリア！', perfect: 'ギリギリ！', hit: 'ハードルに当たった…', low: 'ジャンプが低い', gain: 'コイン', power: 'ジャンプ力',
          round: '{i} / {n}', end: '今日の記録', done: '越えたハードル', earned: '今回のコイン', left: '今日あと稼げるコイン', cap: '今日のコイン上限に達しました', again: 'もう一度', close: '閉じる' },
    en: { title: '🏃 Heiwadai Hurdle Jump', ready: 'Tap to start running!', go: 'Tap when the gauge is high, near the hurdle!', clear: 'Cleared!', perfect: 'Just made it!', hit: 'Hit the hurdle…', low: 'Jump too low', gain: 'coins', power: 'Power',
          round: '{i} / {n}', end: "Today's record", done: 'Cleared', earned: 'Coins earned', left: 'Coins you can still earn today', cap: "You've hit today's coin limit", again: 'Run again', close: 'Close' },
  };
  let cur = null;
  function start() {
    if (document.getElementById('fish')) return;
    if (MG.blocked()) return;
    const L = TX[Store.get().lang] || TX.ko;
    const ov = document.createElement('div'); ov.id = 'fish';
    ov.innerHTML = '<div class="fishWrap"><canvas id="fishCv" width="320" height="480"></canvas><button id="fishX" aria-label="close">✕</button><div id="fishBtns" hidden><button id="fishAgain" class="primary"></button><button id="fishClose"></button></div></div>';
    document.body.appendChild(ov);
    window.MINIGAME_OPEN = true;
    const cv = document.getElementById('fishCv'), ctx = cv.getContext('2d'); window.fitCanvas(cv, ctx);
    const sfx = (f, d) => { if (window.sfx) window.sfx(f, d); };
    const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 지원 안 하면 무시 */ } };
    const FONT = '"Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif';
    let S, raf = 0, last = 0, closed = false;
    const gauge = () => 0.5 - 0.5 * Math.cos(S.time * 5.2); // 0~1 왕복
    function newRound() { S.phase = 'ready'; S.t = 0; S.x = X0; S.air = -1; S.H = 0; S.res = null; S.minClear = 1e9; S.hitDone = false; S.fall = 0; }
    function reset() { S = { round: 1, earned: 0, done: 0, capHit: false, time: 0 }; newRound(); document.getElementById('fishBtns').hidden = true; }
    reset(); cur = () => S;
    const hurdleH = () => HEIGHTS[Math.min(S.round, ROUNDS) - 1];
    const lift = () => (S.air >= 0 ? S.H * 4 * (S.air / T) * (1 - S.air / T) : 0); // 발이 땅에서 뜬 높이
    function onTap() {
      if (S.phase === 'ready' && S.t > 0.25) { S.phase = 'run'; S.t = 0; sfx(440, 0.05); }
      else if (S.phase === 'run' && S.air < 0) { S.H = 20 + gauge() * (MAXH - 20); S.air = 0; sfx(523, 0.08); }
      else if (S.phase === 'result' && S.t > 0.6) next();
    }
    function next() { S.round++; if (S.round > ROUNDS || Store.dailyLeft() <= 0) { S.phase = 'end'; document.getElementById('fishBtns').hidden = false; document.getElementById('fishAgain').hidden = Store.dailyLeft() <= 0; } else newRound(); }
    function finish(kind) {
      S.phase = 'result'; S.t = 0;
      if (kind === 'clear') {
        const margin = S.minClear - hurdleH(); const perfect = margin <= 6;
        const coins = 3 + S.round + (perfect ? 2 : 0), granted = Store.addCoins(coins, 'hurdle');
        if (granted < coins) S.capHit = true;
        S.earned += granted; S.done++; UI.refresh(); S.res = { kind: perfect ? 'perfect' : 'clear', coins: granted };
        sfx(659, 0.12); setTimeout(() => sfx(988, 0.16), 120); buzz(40);
      } else { S.res = { kind, coins: 0 }; sfx(196, 0.2); buzz(80); }
    }
    function update(dt) {
      S.time += dt; S.t += dt;
      if (S.phase !== 'run') return;
      S.x += RUN * dt;
      if (S.air >= 0) { S.air += dt; if (S.air >= T) S.air = -2; } // -2: 착지 후
      const hx = HX, h = hurdleH();
      // 허들 위를 지날 때 발 높이 검사(몸 폭 ±7)
      if (!S.hitDone && S.x + 7 >= hx - 4 && S.x - 7 <= hx + 4) {
        const y = S.air >= 0 ? lift() : 0;
        if (y < h) { S.hitDone = true; S.hit = true; finish(S.air >= 0 ? 'hit' : 'low'); return; }
        S.minClear = Math.min(S.minClear, y);
      }
      if (S.x - 7 > hx + 4 && !S.hitDone) { S.hitDone = true; finish('clear'); return; }
      if (S.x > 300 && !S.hitDone) { S.hitDone = true; finish('low'); }
    }
    const txt = (s, x, y, size, color, align) => MG.txt(ctx, s, x, y, size, color, align);
    function draw() {
      // 하늘·스탠드·트랙
      ctx.fillStyle = '#8fd0f0'; ctx.fillRect(0, 0, 320, 480);
      ctx.fillStyle = '#b9c2cc'; ctx.fillRect(0, 150, 320, 110); ctx.fillStyle = '#9aa4b0'; for (let x = 0; x < 320; x += 16) ctx.fillRect(x, 150, 2, 110);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#e85a5a', '#f2c14e', '#5aa8e8', '#fff'][i % 4]; ctx.fillRect((i * 37) % 316, 160 + ((i * 53) % 90), 4, 5); } // 관중
      ctx.fillStyle = '#6fb36a'; ctx.fillRect(0, 260, 320, 70); ctx.fillStyle = '#d9663c'; ctx.fillRect(0, GROUND, 320, 60);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, GROUND + 24, 320, 2);
      // 허들
      const h = hurdleH();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(HX - 4, GROUND - h, 8, 4); ctx.fillStyle = '#e03a3a'; ctx.fillRect(HX - 3, GROUND - h + 4, 6, h - 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(HX - 14, GROUND - 4, 28, 4);
      // 선수 (몸 + 머리)
      const y = S.phase === 'result' && S.res && S.res.kind !== 'clear' && S.res.kind !== 'perfect' ? 0 : lift();
      const px = Math.min(S.x, 300), py = GROUND - y;
      ctx.font = '34px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(y > 4 ? '🤸' : '🏃', px, py - 2);
      // 헤더
      MG.header(ctx, L.title, L.round.replace('{i}', Math.min(S.round, ROUNDS)).replace('{n}', ROUNDS), '🪙 ' + Store.coins());
      // 게이지
      const gx = 40, gy = 410, gw = 240, gh = 22;
      MG.fillRR(ctx, gx - 4, gy - 4, gw + 8, gh + 8, 15, 'rgba(25,31,40,.85)'); MG.fillRR(ctx, gx, gy, gw, gh, 11, 'rgba(255,255,255,.18)');
      const need = Math.min(1, (h - 20 + 14) / (MAXH - 20)); // 이 높이를 넘으려면 대략 필요한 게이지
      MG.fillRR(ctx, gx + gw * need, gy, Math.max(8, gw * (1 - need)), gh, 11, '#2fb36d');
      const gv = S.phase === 'run' && S.air >= 0 || S.phase === 'result' ? (S.H - 20) / (MAXH - 20) : gauge();
      MG.fillRR(ctx, gx + gw * Math.max(0, Math.min(1, gv)) - 3, gy - 6, 6, gh + 12, 3, '#fff', true);
      txt(L.power, 160, gy - 12, 12, '#fff');
      if (S.phase === 'ready') MG.pill(ctx, L.ready, 160, 112, { size: 15 }); else if (S.phase === 'run') MG.pill(ctx, L.go, 160, 112, { size: 11 });
      if (S.phase === 'result' && S.res) {
        if (S.res.kind === 'clear' || S.res.kind === 'perfect') MG.result(ctx, { cy: 220, icon: '🏅', title: L[S.res.kind], sub: S.res.coins ? '+' + S.res.coins + ' 🪙 ' + L.gain : '', tag: S.res.coins ? '' : L.cap, good: true });
        else MG.result(ctx, { cy: 220, title: L[S.res.kind], good: false });
      }
      if (S.phase === 'end') {
        ctx.fillStyle = '#d9663c'; ctx.fillRect(0, 384, 320, 96);
        MG.summary(ctx, { top: 100, title: L.end, rows: [[L.done, S.done + ' / ' + ROUNDS], [L.earned, '+' + S.earned + ' 🪙'], [L.left, String(Store.dailyLeft())]], warns: (S.capHit || Store.dailyLeft() <= 0) ? [L.cap] : [] });
      }
    }
    function frame(ts) { if (closed) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    function close() { if (closed) return; closed = true; cur = null; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.MINIGAME_OPEN = false; ov.remove(); UI.refresh(); }
    function onKey(e) { if (e.key === 'Escape') close(); else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onTap(); } }
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
    window.addEventListener('keydown', onKey);
    document.getElementById('fishX').onclick = close;
    document.getElementById('fishClose').textContent = L.close; document.getElementById('fishClose').onclick = close;
    document.getElementById('fishAgain').textContent = L.again; document.getElementById('fishAgain').onclick = () => { if (MG.blocked()) return; reset(); };
    raf = requestAnimationFrame(frame);
  }
  return { start, state: () => (cur ? cur() : null) };
})();

// 미니게임: 동식물원 동물 목욕. 비누 거품을 묻힌 스펀지로 동물 몸의 진흙을 문질러 씻긴다(드래그 또는 연타). 동물마다 제한 시간이 있고 빨리 끝낼수록 동전이 늘어남.
window.Wash = (function () {
  const ANIMALS = [
    { e: '🐘', n: { ko: '코끼리', ja: 'ゾウ', en: 'Elephant' }, spots: 7, time: 16 }, { e: '🦒', n: { ko: '기린', ja: 'キリン', en: 'Giraffe' }, spots: 7, time: 16 },
    { e: '🐼', n: { ko: '판다', ja: 'パンダ', en: 'Panda' }, spots: 6, time: 14 }, { e: '🦁', n: { ko: '사자', ja: 'ライオン', en: 'Lion' }, spots: 6, time: 14 },
    { e: '🐧', n: { ko: '펭귄', ja: 'ペンギン', en: 'Penguin' }, spots: 5, time: 12 },
  ];
  const ROUNDS = 4, R = 22;
  const TX = {
    ko: { title: '🛁 동물 목욕 시키기', ready: '{n}가 진흙투성이예요! 화면을 눌러 시작', go: '스펀지로 진흙을 문질러요!', clean: '깨끗해졌어요!', late: '시간 초과…', gain: '동전', left2: '남은 시간',
          round: '{i} / {n}', end: '오늘의 목욕 결과', done: '씻긴 동물', earned: '이번에 번 동전', left: '오늘 더 벌 수 있는 동전', cap: '오늘의 동전 한도에 도달했어요', again: '다시 씻기기', close: '닫기' },
    ja: { title: '🛁 どうぶつお風呂', ready: '{n}が泥だらけ！タップでスタート', go: 'スポンジで泥をこすろう！', clean: 'きれいになった！', late: 'タイムアップ…', gain: 'コイン', left2: '残り時間',
          round: '{i} / {n}', end: '今日のお風呂結果', done: '洗った動物', earned: '今回のコイン', left: '今日あと稼げるコイン', cap: '今日のコイン上限に達しました', again: 'もう一度', close: '閉じる' },
    en: { title: '🛁 Animal Bath Time', ready: 'The {n} is muddy! Tap to start', go: 'Scrub the mud with the sponge!', clean: 'All clean!', late: "Time's up…", gain: 'coins', left2: 'Time left',
          round: '{i} / {n}', end: "Today's baths", done: 'Washed', earned: 'Coins earned', left: 'Coins you can still earn today', cap: "You've hit today's coin limit", again: 'Wash again', close: 'Close' },
  };
  let cur = null;
  function start() {
    if (document.getElementById('fish')) return;
    if (MG.blocked()) return;
    const lang = Store.get().lang, L = TX[lang] || TX.ko;
    const ov = document.createElement('div'); ov.id = 'fish';
    ov.innerHTML = '<div class="fishWrap"><canvas id="fishCv" width="320" height="480"></canvas><button id="fishX" aria-label="close">✕</button><div id="fishBtns" hidden><button id="fishAgain" class="primary"></button><button id="fishClose"></button></div></div>';
    document.body.appendChild(ov);
    window.MINIGAME_OPEN = true;
    const cv = document.getElementById('fishCv'), ctx = cv.getContext('2d'); window.fitCanvas(cv, ctx);
    const sfx = (f, d) => { if (window.sfx) window.sfx(f, d); };
    const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 지원 안 하면 무시 */ } };
    const FONT = '"Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif';
    let S, raf = 0, last = 0, closed = false, down = false, px = 160, py = 240, hasPtr = false, bubbles = [];
    const order = () => { const a = ANIMALS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, ROUNDS); };
    function newRound() {
      const A = ANIMALS[S.seq[S.round - 1]]; S.A = A; S.phase = 'ready'; S.t = 0; S.left = A.time; S.res = null;
      S.spots = Array.from({ length: A.spots }, (_, i) => { const a = i / A.spots * Math.PI * 2 + Math.random() * 0.6, r = 14 + Math.random() * 34; return { x: 160 + Math.cos(a) * r * 1.2, y: 236 + Math.sin(a) * r, p: 0 }; });
    }
    function reset() { S = { round: 1, earned: 0, done: 0, capHit: false, time: 0, seq: order() }; newRound(); bubbles = []; document.getElementById('fishBtns').hidden = true; }
    reset(); cur = () => S;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 480]; };
    function scrub(x, y, amt) {
      S.spots.forEach((s) => { if (s.p < 1 && Math.hypot(s.x - x, s.y - y) <= R) { s.p = Math.min(1, s.p + amt); if (s.p >= 1) { sfx(740, 0.05); for (let i = 0; i < 5; i++) bubbles.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, t: 0 }); } } });
      if (S.spots.every((s) => s.p >= 1)) win();
    }
    function win() {
      if (S.phase !== 'play') return;
      const coins = 4 + Math.round(4 * S.left / S.A.time), granted = Store.addCoins(coins, 'wash');
      if (granted < coins) S.capHit = true;
      S.earned += granted; S.done++; UI.refresh(); S.phase = 'result'; S.t = 0; S.res = { kind: 'clean', coins: granted };
      sfx(659, 0.12); setTimeout(() => sfx(988, 0.16), 120); buzz(40);
    }
    function next() { S.round++; if (S.round > ROUNDS || Store.dailyLeft() <= 0) { S.phase = 'end'; document.getElementById('fishBtns').hidden = false; document.getElementById('fishAgain').hidden = Store.dailyLeft() <= 0; } else newRound(); }
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); const [x, y] = pos(e); px = x; py = y; hasPtr = true; down = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
      if (S.phase === 'ready' && S.t > 0.25) { S.phase = 'play'; S.t = 0; sfx(440, 0.05); }
      else if (S.phase === 'result' && S.t > 0.6) next();
      else if (S.phase === 'play') { scrub(x, y, 0.34); bubbles.push({ x, y, vx: 0, vy: -24, t: 0 }); }
    });
    cv.addEventListener('pointermove', (e) => {
      const [x, y] = pos(e); const d = Math.hypot(x - px, y - py); px = x; py = y; hasPtr = true;
      if (down && S.phase === 'play' && d > 0) { scrub(x, y, d / 90); if (Math.random() < 0.5) bubbles.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0 }); }
    });
    const up = () => { down = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function update(dt) {
      S.time += dt; S.t += dt;
      bubbles.forEach((b) => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; }); bubbles = bubbles.filter((b) => b.t < 0.8);
      if (S.phase === 'play') { S.left -= dt; if (S.left <= 0) { S.left = 0; S.phase = 'result'; S.t = 0; S.res = { kind: 'late', coins: 0 }; sfx(196, 0.2); } }
      else if (S.phase === 'result' && S.t > 1.9) next();
    }
    const txt = (s, x, y, size, color, align) => MG.txt(ctx, s, x, y, size, color, align);
    function draw() {
      // 욕조 타일 배경
      ctx.fillStyle = '#bfe9f2'; ctx.fillRect(0, 0, 320, 480); ctx.fillStyle = '#a8dbe8'; for (let y = 0; y < 480; y += 40) for (let x = (y / 40 % 2) * 20; x < 320; x += 40) ctx.fillRect(x, y, 20, 20);
      ctx.fillStyle = '#6fc3dc'; ctx.fillRect(20, 120, 280, 250); ctx.fillStyle = '#8fd6ea'; ctx.fillRect(28, 128, 264, 234);
      ctx.fillStyle = '#ffffff55'; for (let i = 0; i < 6; i++) ctx.fillRect(40 + i * 44 + Math.sin(S.time * 2 + i) * 4, 140 + (i % 3) * 70, 24, 3);
      MG.header(ctx, L.title, L.round.replace('{i}', Math.min(S.round, ROUNDS)).replace('{n}', ROUNDS), '🪙 ' + Store.coins());
      // 동물과 진흙
      ctx.font = '120px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(S.A.e, 160, 270);
      S.spots.forEach((s) => { if (s.p < 1) { ctx.fillStyle = 'rgba(110,72,40,' + (0.95 - s.p * 0.6) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, 15 * (1 - s.p * 0.55), 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(80,48,24,.7)'; ctx.fillRect(s.x - 3, s.y - 2, 4, 3); } });
      bubbles.forEach((b) => { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - b.t / 0.8) + ')'; ctx.fillStyle = 'rgba(255,255,255,' + 0.4 * (1 - b.t / 0.8) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, 4 + b.t * 6, 0, 7); ctx.fill(); ctx.stroke(); });
      // 시간 막대
      const tw = 240 * (S.phase === 'ready' ? 1 : S.left / S.A.time);
      MG.fillRR(ctx, 40, 396, 240, 12, 6, 'rgba(25,31,40,.35)'); MG.fillRR(ctx, 40, 396, Math.max(12, tw), 12, 6, S.left < 4 && S.phase === 'play' ? '#f04452' : '#3182f6');
      txt(L.left2, 160, 430, 12, '#fff');
      const name = S.A.n[lang] || S.A.n.ko;
      if (S.phase === 'ready') MG.pill(ctx, L.ready.replace('{n}', name), 160, 212, { size: 12 });
      else if (S.phase === 'play') MG.pill(ctx, L.go, 160, 104, { size: 13 });
      if (hasPtr && (S.phase === 'play' || S.phase === 'ready')) { ctx.font = '34px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('🧽', px, py + 10); }
      if (S.phase === 'result' && S.res) {
        if (S.res.kind === 'clean') MG.result(ctx, { cy: 220, icon: S.A.e, title: L.clean, sub: S.res.coins ? '+' + S.res.coins + ' 🪙 ' + L.gain : '', tag: S.res.coins ? '' : L.cap, good: true }); else MG.result(ctx, { cy: 220, title: L.late, good: false });
      }
      if (S.phase === 'end') {
        ctx.fillStyle = '#bfe9f2'; ctx.fillRect(0, 384, 320, 96);
        MG.summary(ctx, { top: 100, title: L.end, rows: [[L.done, S.done + ' / ' + ROUNDS], [L.earned, '+' + S.earned + ' 🪙'], [L.left, String(Store.dailyLeft())]], warns: (S.capHit || Store.dailyLeft() <= 0) ? [L.cap] : [] });
      }
    }
    function frame(ts) { if (closed) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    function close() { if (closed) return; closed = true; cur = null; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.MINIGAME_OPEN = false; ov.remove(); UI.refresh(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    window.addEventListener('keydown', onKey);
    document.getElementById('fishX').onclick = close;
    document.getElementById('fishClose').textContent = L.close; document.getElementById('fishClose').onclick = close;
    document.getElementById('fishAgain').textContent = L.again; document.getElementById('fishAgain').onclick = () => { if (MG.blocked()) return; reset(); };
    raf = requestAnimationFrame(frame);
  }
  return { start, state: () => (cur ? cur() : null) };
})();
