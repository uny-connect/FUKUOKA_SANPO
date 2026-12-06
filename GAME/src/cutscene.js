// 도트 컷신: 160x90 캔버스에 코드로 그린 장면(배경 + 주인공 + 인물) 위에 타자기 대사가 나온다.
// 월간 이벤트 12종(`Cutscene.event(i, done)`)과 주요 스토리 장면(`Cutscene.story(key, done)`: arrive, school, newyear)에서 쓴다.
window.Cutscene = (function () {
  const W = 160, H = 90;
  const lang = () => Store.get().lang || 'ko';
  const pick = (o) => (o && (o[lang()] || o.ko)) || '';
  const L = (ko, ja, en) => ({ ko, ja, en });
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  let c, raf = 0, run = null;

  // ---- 그리기 도구 ----
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; };
  function sky(a, b, h) { const n = 9, H2 = h || H; for (let i = 0; i < n; i++) R(0, i * H2 / n, W, Math.ceil(H2 / n) + 1, mix(a, b, i / (n - 1))); }
  function skyline(col, base) { for (let i = 0; i < 13; i++) { const h = 8 + rnd(i) * 22; R(i * 13, base - h, 11, h + 40, col); } }
  function heart(x, y, col) { R(x, y, 2, 2, col); R(x + 3, y, 2, 2, col); R(x, y + 1, 5, 2, col); R(x + 1, y + 3, 3, 1, col); R(x + 2, y + 4, 1, 1, col); }
  function person(x, y, o) { // 14x18 기준 도트를 2배로, 발 밑 가운데가 (x,y)
    o = o || {}; c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(2, 2);
    const q = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
    const sk = o.skin || '#f2c9a0', top = o.top || '#e5484d', pa = o.pants || '#33415c', hair = o.hair || '#2b2b3a';
    if (o.pack) q(-6, -13, 3, 8, '#8a5a2b');
    q(-3, -5, 2, 5, pa); q(1, -5, 2, 5, pa); q(-3, -1, 2, 1, '#222'); q(1, -1, 2, 1, '#222');
    q(-4, -12, 8, 7, top); q(-5, -12, 1, 6, top); q(4, -12, 1, 6, top); q(-5, -6, 1, 1, sk); q(4, -6, 1, 1, sk);
    if (o.apron) q(-3, -11, 6, 6, '#fff');
    q(-3, -18, 6, 6, sk); q(-3, -18, 6, 2, hair); q(-3, -16, 1, 2, hair); q(2, -16, 1, 2, hair);
    q(-2, -15, 1, 1, '#222'); q(1, -15, 1, 1, '#222');
    if (o.glasses) { q(-3, -16, 3, 1, '#555'); q(0, -16, 3, 1, '#555'); }
    if (o.gran) q(-1, -20, 2, 2, hair);
    if (o.hat) { q(-4, -19, 8, 2, o.hat); q(-3, -21, 6, 2, o.hat); }
    if (o.band) q(-3, -18, 6, 1, '#fff');
    c.restore();
  }
  function hero(x, y, dir, flip, f) {
    const tx = window.GAME && GAME.textures, key = 'hero_' + (dir || 'down') + '_' + (f || 0);
    c.imageSmoothingEnabled = false;
    if (tx && tx.exists(key)) {
      const im = tx.get(key).getSourceImage(); c.save(); c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1);
      c.drawImage(im, -14, -36, 28, 36); c.restore();
    } else person(x, y, { top: '#3b82f6', hat: '#e8c547' });
  }

  // ---- 효과 ----
  const petals = (t, col) => { for (let i = 0; i < 30; i++) R((rnd(i) * W + t * (7 + rnd(i + 9) * 9)) % W, (rnd(i + 3) * H + t * (13 + rnd(i + 5) * 10)) % H, 2, 1, col); };
  const rain = (t) => { for (let i = 0; i < 60; i++) { const x = (rnd(i) * W + t * 40) % W, y = (rnd(i + 7) * H + t * 150) % H; R(x, y, 1, 5, '#a9bddc'); } };
  const steam = (t) => { c.save(); for (let i = 0; i < 16; i++) { const k = ((t * 0.25 + rnd(i)) % 1); c.globalAlpha = 0.55 * (1 - k); R(20 + rnd(i + 2) * 120 + Math.sin(t + i) * 3, 74 - k * 46, 4, 3, '#ffffff'); } c.restore(); };
  const confetti = (t) => { const cols = ['#e5484d', '#ffd84d', '#3b82f6', '#4caf50', '#ff8fb1']; for (let i = 0; i < 36; i++) R((rnd(i) * W + Math.sin(t * 2 + i) * 4) % W, (rnd(i + 4) * H + t * (20 + rnd(i) * 20)) % H, 2, 2, cols[i % 5]); };
  const stars = (n) => { for (let i = 0; i < n; i++) R(rnd(i) * W, rnd(i + 50) * 46, 1, 1, '#fff'); };
  function fireworks(t) {
    const cols = ['#ff6b81', '#ffd84d', '#6ee7ff', '#a78bfa'];
    for (let k = 0; k < 4; k++) { const ph = (t * 0.45 + k * 0.27) % 1, cx = 28 + k * 36 + (k % 2) * 6, cy = 22 + (k % 3) * 8, r = ph * 24; c.save(); c.globalAlpha = Math.max(0, 1 - ph); for (let j = 0; j < 16; j++) { const a = j / 16 * Math.PI * 2; R(cx + Math.cos(a) * r, cy + Math.sin(a) * r + ph * ph * 8, 2, 2, cols[k]); } c.restore(); }
  }

  // ---- 장면 ----
  const SC = {
    roof(t) {
      sky('#8fd0ff', '#e6f6ff', 64); skyline('#9ab3cf', 50); R(0, 64, W, 26, '#b9a68c'); R(0, 64, W, 2, '#9c8a72');
      for (let i = 0; i < 5; i++) { const x = 12 + i * 22; R(x, 56, 16, 10, '#8a5a2b'); R(x + 1, 57, 14, 3, '#5b3a1a'); for (let k = 0; k < 3; k++) { const h = 4 + Math.round(Math.sin(t * 2 + i + k) + (i % 2)); R(x + 2 + k * 5, 56 - h, 3, h, '#4caf50'); R(x + 2 + k * 5, 55 - h, 3, 1, '#7bd07f'); } }
      person(118, 88, { gran: true, hair: '#eeeeee', top: '#d6728a', pants: '#6b5b7a', apron: true });
      const b = Math.round(Math.sin(t * 3)); R(98, 70 + b, 8, 6, '#b5651d'); R(100, 64 + b, 4, 6, '#4caf50'); R(101, 62 + b, 2, 2, '#e5484d');
      hero(66, 88, 'down');
    },
    park(t) {
      sky('#bfe3ff', '#fff1f5', 60); skyline('#c9d8ea', 52); R(0, 60, W, 30, '#9bd36b'); R(22, 70, 116, 16, '#6fb7ee'); R(22, 70, 116, 2, '#a6d8f8'); R(30 + (t * 8) % 90, 76, 14, 1, '#a6d8f8');
      [28, 132].forEach((x) => { R(x - 2, 42, 4, 22, '#7a5238'); R(x - 18, 24, 36, 22, '#ffb7c9'); R(x - 22, 30, 44, 12, '#ffc8d6'); R(x - 12, 18, 24, 8, '#ffd3df'); });
      hero(82, 70, 'down'); petals(t, '#ffc0d0'); petals(t + 3, '#ffffff');
    },
    exam(t) {
      R(0, 0, W, H, '#efe6d2'); R(0, 72, W, 18, '#b98f5e'); R(6, 6, 88, 44, '#8a5a2b'); R(9, 9, 82, 38, '#2f5d46'); c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.fillText('あいう  N4', 16, 32); R(14, 38, 30 + Math.sin(t) * 2, 1, '#fff');
      R(108, 12, 38, 30, '#8a5a2b'); R(110, 14, 34, 26, '#bfe3ff'); R(126, 14, 2, 26, '#8a5a2b'); R(110, 26, 34, 2, '#8a5a2b');
      hero(80, 78, 'down'); R(52, 62, 56, 5, '#a9753f'); R(54, 67, 3, 14, '#8a5a2b'); R(103, 67, 3, 14, '#8a5a2b'); R(70, 59, 16, 3, '#fff'); R(76 + Math.sin(t * 4) * 3, 57, 2, 2, '#ffd84d');
    },
    storm(t) {
      sky('#3d4660', '#6b7690', 66); [20, 70, 120].forEach((x) => R(x, 8 + Math.sin(t + x) * 1, 40, 12, '#2f374d')); R(0, 66, W, 24, '#4a5568'); R(28, 78, 26, 2, '#7f93b3'); R(104, 82, 22, 2, '#7f93b3');
      R(78, 40, 2, 20, '#333'); hero(80, 88, 'down'); R(60, 38, 40, 4, '#e5484d'); R(64, 34, 32, 4, '#e5484d'); R(70, 31, 20, 3, '#e5484d');
      rain(t); if (Math.sin(t * 2.3) > 0.96) { c.save(); c.globalAlpha = 0.5; R(0, 0, W, H, '#fff'); c.restore(); }
    },
    izakaya(t) {
      R(0, 0, W, H, '#3a2216'); R(0, 0, W, 10, '#2a160c'); [20, 60, 100, 140].forEach((x) => { R(x - 6, 10, 12, 14, '#e5484d'); R(x - 6, 10, 12, 2, '#222'); R(x - 6, 22, 12, 2, '#222'); R(x - 3, 14, 6, 5, '#ffd84d'); });
      R(8, 38, 144, 2, '#8a5a2b'); ['#2f9e8f', '#c0392b', '#e8c547', '#3b82f6', '#8e5bd1', '#2f9e8f', '#c0392b', '#e8c547'].forEach((col, i) => { R(14 + i * 18, 28, 5, 10, col); R(15 + i * 18, 25, 3, 3, col); });
      hero(50, 82, 'down'); person(112, 82, { top: '#2f9e8f', hair: '#5a3b2a' }); R(0, 62, W, 28, '#8a5a2b'); R(0, 62, W, 3, '#b98757');
      const d = Math.round(Math.abs(Math.sin(t * 2)) * 6); R(66 + d, 50, 9, 11, '#ffd84d'); R(66 + d, 48, 9, 3, '#fff'); R(86 - d, 50, 9, 11, '#ffd84d'); R(86 - d, 48, 9, 3, '#fff'); if (d < 2) { R(78, 44, 2, 2, '#fff'); R(82, 42, 2, 2, '#fff'); }
    },
    call(t) {
      R(0, 0, W, H, '#2b3350'); R(0, 72, W, 18, '#4a3f5a'); R(10, 10, 32, 26, '#1b2240'); R(26, 16, 9, 9, '#ffe9a6'); stars(8); R(0, 58, 46, 18, '#7b83c7');
      hero(66, 88, 'down'); R(96, 8, 52, 74, '#111'); R(99, 12, 46, 66, '#cfe9ff');
      R(104, 32, 14, 14, '#f2c9a0'); R(104, 29, 14, 5, '#8a8a8a'); R(107, 37, 2, 2, '#222'); R(113, 37, 2, 2, '#222'); R(108, 42, 6, 1, '#c0392b');
      R(126, 36, 14, 14, '#f2c9a0'); R(126, 34, 14, 4, '#333'); R(129, 41, 2, 2, '#222'); R(135, 41, 2, 2, '#222'); R(130, 46, 6, 1, '#c0392b');
      const k = (t * 0.6) % 1; heart(120, 70 - k * 30, '#ff6b81'); heart(106 + Math.sin(t * 2) * 3, 26, '#ff8fb1');
    },
    shop(t) {
      R(0, 0, W, H, '#f4f1ea'); R(0, 0, W, 9, '#2ea36a'); R(0, 9, W, 2, '#fff'); R(0, 74, W, 16, '#cfd6dd');
      [[4, 20], [4, 36], [112, 20], [112, 36]].forEach(([x, y], r) => { R(x, y + 12, 44, 3, '#9aa5b1'); for (let i = 0; i < 6; i++) R(x + 2 + i * 7, y + 3, 5, 9, ['#e5484d', '#ffd84d', '#3b82f6', '#4caf50', '#ff8fb1', '#fff'][(i + r) % 6]); });
      hero(72, 80, 'down'); R(50, 62, 56, 20, '#d9dee4'); R(50, 62, 56, 3, '#b6bec8'); R(86, 52, 14, 10, '#555'); R(88, 54, 10, 4, '#7dd3fc');
      person(128, 88, { hair: '#eeeeee', hat: '#556', top: '#7d6b4f' }); R(120, 66, 3, 8, '#f2c9a0'); heart(124, 44 - (t * 8) % 12, '#ff6b81');
    },
    tourist(t) {
      sky('#8fd0ff', '#e6f6ff', 56); skyline('#a7b8cc', 52); R(0, 56, W, 34, '#6d7480'); for (let i = 0; i < 6; i++) R(i * 30 + 6, 80, 16, 2, '#e9e9e9');
      R(26, 30, 3, 34, '#555'); R(16, 30, 24, 8, '#2f6fd1'); R(20, 33, 16, 2, '#fff');
      hero(52, 88, 'side'); person(108, 88, { pack: true, hat: '#e8c547', top: '#2fbf71', pants: '#b08a5a' });
      const b = Math.round(Math.sin(t * 4) * 2); R(106, 24 + b, 20, 16, '#fff'); R(110, 40 + b, 4, 3, '#fff'); c.fillStyle = '#222'; c.font = 'bold 13px sans-serif'; c.fillText('?', 113, 37 + b);
    },
    festival(t) {
      sky('#7cc8ff', '#e9f7ff', 72); R(0, 72, W, 18, '#c9b79c'); R(0, 12, W, 1, '#333'); for (let i = 0; i < 8; i++) R(8 + i * 20, 13, 12, 10, i % 2 ? '#e5484d' : '#fff');
      R(56, 56, 48, 18, '#8a2b2b'); R(56, 56, 48, 2, '#ffd84d'); R(64, 40, 32, 16, '#c0392b'); R(72, 26, 16, 14, '#e5484d'); R(78, 16, 4, 10, '#ffd84d'); for (let i = 0; i < 6; i++) if (Math.sin(t * 5 + i) > 0) R(60 + i * 8, 59, 3, 3, '#ffd84d');
      const x1 = ((t * 34) % 200) - 20, x2 = ((t * 34 + 70) % 200) - 20; [x1, x2].forEach((x, i) => person(x, 88 - Math.abs(Math.sin(t * 9 + i)) * 2, { top: '#2b4a9a', pants: '#f4f4f4', band: true }));
      hero(128, 88, 'down'); confetti(t);
    },
    market(t) {
      R(0, 0, W, H, '#fbf3e4'); R(0, 76, W, 14, '#d8c9a8'); [18, 34, 50].forEach((y, r) => { R(6, y + 10, 144, 3, '#8a5a2b'); for (let i = 0; i < 16; i++) R(10 + i * 9, y + 3, 6, 7, ['#e5484d', '#4caf50', '#ffd84d', '#ff9f43'][(i + r) % 4]); });
      R(100, 4, 46, 22, '#fff'); R(100, 4, 46, 3, '#e5484d'); c.fillStyle = '#e5484d'; c.font = 'bold 13px sans-serif'; c.fillText('¥ ↑', 112, 22 - Math.abs(Math.sin(t * 3)) * 2);
      hero(54, 88, 'down'); R(62, 72, 14, 9, '#b5651d'); R(62, 72, 14, 2, '#8a5a2b'); const s = (t * 14) % 10; R(40, 52 + s, 2, 3, '#7dd3fc');
    },
    sick(t) {
      R(0, 0, W, H, '#222a45'); R(0, 80, W, 10, '#3a3560'); R(10, 10, 34, 28, '#161c34'); R(28, 16, 9, 9, '#ffe9a6'); stars(8);
      R(24, 56, 112, 26, '#8f9bd6'); R(28, 48, 24, 12, '#fff'); R(54, 50, 78, 32, '#6f7bc4'); for (let i = 0; i < 5; i++) R(58 + i * 14, 50, 4, 32, '#8793d4');
      R(34, 44, 14, 14, '#f2c9a0'); R(34, 42, 14, 5, '#2b2b3a'); R(36, 51, 3, 2, '#ff8a8a'); R(43, 51, 3, 2, '#ff8a8a'); R(32, 40, 18, 5, '#9fd3ff');
      R(104, 38, 4, 14, '#fff'); R(104, 44, 4, 8, '#e5484d'); const k = (t * 0.7) % 1; R(50, 38 + k * 6, 2, 3, '#7dd3fc'); c.fillStyle = '#fff'; c.font = 'bold 9px sans-serif'; c.globalAlpha = 1 - k; c.fillText('z', 62 + k * 10, 40 - k * 14); c.fillText('Z', 72 + k * 10, 34 - k * 14); c.globalAlpha = 1;
    },
    onsen(t) {
      sky('#2d2b5a', '#f2a36b', 56); stars(14); R(0, 40, W, 20, '#3b3a5c'); for (let i = 0; i < 9; i++) R(i * 20, 44 + (i % 3) * 3, 22, 20, '#4b4a6a');
      R(0, 52, W, 38, '#5b5b6b'); for (let i = 0; i < 8; i++) R(i * 22 - 4, 52 + (i % 2) * 3, 24, 8, '#6d6d7f'); R(16, 58, 128, 30, '#6fc3df'); for (let i = 0; i < 5; i++) R(24 + i * 24 + Math.sin(t + i) * 3, 82 + (i % 2) * 2, 12, 1, '#a6e1f2');
      R(52, 56, 14, 12, '#f2c9a0'); R(52, 54, 14, 5, '#2b2b3a'); R(53, 50, 12, 4, '#fff'); R(54, 63, 2, 2, '#222'); R(61, 63, 2, 2, '#222');
      R(96, 58, 14, 12, '#f2c9a0'); R(96, 56, 14, 5, '#6b4423'); R(98, 65, 2, 2, '#222'); R(105, 65, 2, 2, '#222'); R(16, 68, 128, 20, 'rgba(111,195,223,0.55)'); steam(t);
    },
    airport(t) {
      sky('#6fb4ff', '#dff1ff', 56); R(130, 8, 14, 14, '#ffe27a'); R(((t * 5) % 200) - 30, 14, 26, 5, '#fff'); R(((t * 3 + 90) % 200) - 30, 28, 20, 4, '#fff');
      const px = ((t * 22) % 220) - 30, py = 30 - Math.max(0, px - 80) * 0.15; R(px, py, 28, 6, '#fff'); R(px + 28, py + 1, 4, 4, '#fff'); R(px + 8, py + 6, 10, 3, '#c3ccd8'); R(px, py - 4, 5, 5, '#2f6fd1');
      R(0, 50, W, 22, '#cfd8e3'); for (let i = 0; i < 12; i++) R(4 + i * 13, 56, 9, 6, '#7fb2e5'); R(0, 72, W, 18, '#555b66'); for (let i = 0; i < 6; i++) R(i * 30 + 6, 82, 16, 2, '#fff');
      hero(60, 88, 'down'); R(78, 76, 12, 12, '#e5484d'); R(80, 72, 8, 4, '#333'); R(78, 80, 12, 1, '#9b2c2f');
    },
    school(t) {
      R(0, 0, W, H, '#efe6d2'); R(0, 72, W, 18, '#b98f5e'); R(6, 6, 90, 46, '#8a5a2b'); R(9, 9, 84, 40, '#2f5d46'); c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.fillText('あ い う', 18, 36);
      R(112, 12, 36, 30, '#8a5a2b'); R(114, 14, 32, 26, '#bfe3ff'); R(129, 14, 2, 26, '#8a5a2b');
      person(104, 82, { glasses: true, hair: '#222', top: '#4a5568', pants: '#222' }); R(98, 56 + Math.round(Math.sin(t * 4)), 3, 8, '#f2c9a0');
      hero(46, 86, 'up'); R(30, 70, 32, 4, '#a9753f'); if (Math.sin(t * 3) > 0) R(92, 40, 2, 2, '#ffd84d');
    },
    newyear(t) {
      sky('#0b1030', '#2a2f6a', 74); stars(30); skyline('#161a38', 66); for (let i = 0; i < 20; i++) if (rnd(i + 90) > 0.5) R(2 + i * 8, 58 + rnd(i) * 8, 2, 2, '#ffe9a6');
      R(0, 70, W, 20, '#161a38'); fireworks(t); hero(80, 88, 'up');
    },
  };

  // ---- 대사 ----
  const WHO = { gran: L('옆집 할머니', '隣のおばあちゃん', 'Granny next door'), mate: L('알바 동료', 'バイト仲間', 'Coworker'), mom: L('엄마', 'お母さん', 'Mom'), cust: L('단골손님', '常連さん', 'Regular customer'), tour: L('관광객', '観光客', 'Tourist'), crowd: L('사람들', '人々', 'Crowd'), tana: L('다나카 선생님', '田中先生', 'Ms. Tanaka') };
  const EVT = [
    { scene: 'roof', lines: [{ t: L('옥상에서 텃밭을 가꾸는데, 옆집 할머니가 올라오셨어요.', '屋上で畑の世話をしていると、隣のおばあちゃんが上がってきました。', 'While you tend the roof garden, your neighbor comes up.') }, { w: WHO.gran, t: L('어머, 텃밭이 예쁘네! 딸기 모종 좀 나눠 줄까?', 'あら、いい畑ね！いちごの苗、分けてあげましょうか？', "Oh, what a lovely garden! Shall I share some strawberry seedlings?") }] },
    { scene: 'park', lines: [{ t: L('오호리 공원에 벚꽃이 흐드러지게 폈어요.', '大濠公園の桜が満開です。', 'The cherry blossoms are in full bloom at Ohori Park.') }, { t: L('분홍빛 꽃잎이 바람에 흩날려요. 꽃놀이를 갈까요, 일하러 갈까요?', '桜の花びらが風に舞います。お花見？それともバイト？', 'Petals dance in the wind. Go hanami, or go to work?') }] },
    { scene: 'exam', lines: [{ t: L('일본어 능력시험 접수 안내가 도착했어요.', '日本語能力試験の受付案内が届きました。', 'The JLPT registration notice has arrived.') }, { t: L('시험장에 앉은 모습을 떠올리니 손에 땀이 나요.', '試験会場に座る自分を想像すると、手に汗がにじみます。', 'Imagining yourself in the exam room makes your palms sweat.') }] },
    { scene: 'storm', lines: [{ t: L('하늘이 어두워지더니 거센 비바람이 몰아쳐요.', '空が暗くなり、激しい風雨が吹きつけます。', 'The sky darkens and a fierce storm hits.') }, { t: L('옥상 텃밭이 걱정돼요. 어떻게 할까요?', '屋上の畑が心配です。どうしましょう？', "You worry about the roof garden. What will you do?") }] },
    { scene: 'izakaya', lines: [{ w: WHO.mate, t: L('오늘 일 끝나고 한잔 어때요? 제가 좋은 가게 알아요!', '今日バイトのあと、一杯どう？いい店知ってるよ！', 'Drinks after work? I know a great place!') }, { t: L('왁자지껄한 이자카야 분위기에 마음이 들썩여요.', '賑やかな居酒屋の雰囲気に心が弾みます。', 'The lively izakaya atmosphere lifts your mood.') }] },
    { scene: 'call', lines: [{ t: L('밤늦게 휴대폰이 울려요. 고향 가족의 영상통화예요.', '夜遅くスマホが鳴ります。故郷の家族からのビデオ通話です。', 'Late at night your phone rings: a video call from home.') }, { w: WHO.mom, t: L('밥은 잘 챙겨 먹고 있니? 보고 싶다.', 'ご飯はちゃんと食べてる？会いたいな。', 'Are you eating well? We miss you.') }] },
    { scene: 'shop', lines: [{ t: L('편의점 계산대 앞에 단골손님이 서 있어요.', 'コンビニのレジの前に常連さんが立っています。', 'A regular customer stands at the register.') }, { w: WHO.cust, t: L('일본어가 많이 늘었네요. 대단해요!', '日本語、上手になったね。すごいよ！', 'Your Japanese has improved a lot. Impressive!') }] },
    { scene: 'tourist', lines: [{ t: L('길을 잃은 관광객이 말을 걸어요.', '道に迷った観光客に話しかけられました。', 'A lost tourist speaks to you.') }, { w: WHO.tour, t: L('すみません、駅はどちらですか？', 'すみません、駅はどちらですか？', 'Excuse me, where is the station?') }] },
    { scene: 'festival', lines: [{ t: L('하카타 거리가 야마카사 축제로 들썩여요.', '博多の街が山笠祭りで盛り上がっています。', 'Hakata is buzzing with the Yamakasa festival.') }, { w: WHO.crowd, t: L('오이삿사! 오이삿사!', 'おいっさ！おいっさ！', 'Oissa! Oissa!') }] },
    { scene: 'market', lines: [{ t: L('장바구니를 들고 마트에 갔는데 가격표가 낯설어요.', '買い物かごを持ってスーパーへ。値札が見慣れません。', 'You head to the market, but the price tags look unfamiliar.') }, { t: L('지난달보다 많이 올랐어요. 한숨이 나와요.', '先月よりかなり上がっています。ため息が出ます。', "Prices are way up from last month. You sigh.") }] },
    { scene: 'sick', lines: [{ t: L('아침부터 목이 따끔하더니 열이 올라요.', '朝から喉が痛く、熱が出てきました。', 'Your throat has hurt since morning and now you have a fever.') }, { t: L('이불 속에서 끙끙 앓아요. 병원에 가야 할까요?', '布団の中でうなっています。病院に行くべき？', 'You groan under the blanket. Should you see a doctor?') }] },
    { scene: 'onsen', lines: [{ t: L('친구가 후츠카이치 온천 여행에 초대했어요.', '友達が二日市温泉の旅行に誘ってくれました。', 'A friend invites you to a hot spring trip.') }, { t: L('뜨끈한 물에 몸을 담그면 피로가 싹 녹을 것 같아요.', '熱いお湯に浸かれば、疲れも溶けていきそうです。', 'A soak in the hot water would melt the fatigue away.') }] },
  ];
  const STORY = {
    arrive: { scene: 'airport', lines: [{ t: L('후쿠오카 공항에 비행기가 내려앉았어요.', '福岡空港に飛行機が着陸しました。', 'The plane touches down at Fukuoka Airport.') }, { t: L('1년짜리 워킹홀리데이 비자와 캐리어 하나, 그리고 두근거리는 마음.', '1年間のワーホリビザとスーツケース一つ、そしてドキドキする気持ち。', 'A one-year working holiday visa, one suitcase, and a racing heart.') }, { t: L('오늘부터 후쿠오카가 내 집이에요.', '今日から福岡が私の家です。', 'From today, Fukuoka is home.') }] },
    school: { scene: 'school', lines: [{ t: L('이웃 야마다 씨의 소개로 일본어 학원에 등록했어요.', '隣の山田さんの紹介で、日本語学校に登録しました。', "You enroll at the language school Ms. Yamada recommended.") }, { w: WHO.tana, t: L('はじめまして！ 오늘부터 같이 열심히 해 봐요.', 'はじめまして！今日から一緒にがんばりましょう。', "Nice to meet you! Let's work hard together.") }, { t: L('칠판의 낯선 글자가 조금씩 눈에 익기 시작해요.', '黒板の見慣れない文字が、少しずつ目に馴染んできます。', 'The unfamiliar letters on the board slowly start to look familiar.') }] },
    newyear: { scene: 'newyear', lines: [{ t: L('한 해가 저물고, 밤하늘에 불꽃이 올라가요.', '一年が暮れ、夜空に花火が上がります。', 'The year draws to a close, and fireworks light the night sky.') }, { t: L('낯설었던 도시가 어느새 익숙한 우리 동네가 됐어요.', '見知らぬ街が、いつの間にか慣れ親しんだ我が街になりました。', 'The once-strange city has become your own neighborhood.') }, { t: L('새해에도 후쿠오카에서의 이야기는 계속돼요.', '新しい年も、福岡での物語は続きます。', 'Your story in Fukuoka goes on in the new year.') }] },
  };
  const BTN = { next: L('다음', '次へ', 'Next'), go: L('계속', '続ける', 'Continue') };

  // ---- 재생 ----
  function frame(now) {
    if (!run) return; const cv = $('csCv'); if (!cv) { run = null; return; }
    c = cv.getContext('2d'); c.imageSmoothingEnabled = false; const t = (now - run.t0) / 1000;
    c.save(); SC[run.scene](t); c.restore();
    const ln = run.lines[run.i], full = pick(ln.t), dt = Math.min(0.1, (now - run.last) / 1000); run.last = now;
    if (run.ch < full.length) { run.ch = Math.min(full.length, run.ch + dt * 36); const el = $('csTx'); if (el) el.textContent = full.slice(0, Math.floor(run.ch)); }
    raf = requestAnimationFrame(frame);
  }
  function showLine() {
    const ln = run.lines[run.i]; run.ch = 0; $('csWho').textContent = ln.w ? pick(ln.w) : ''; $('csTx').textContent = '';
    $('csNext').textContent = pick(run.i === run.lines.length - 1 ? BTN.go : BTN.next);
  }
  function advance() {
    if (!run) return; const full = pick(run.lines[run.i].t);
    if (run.ch < full.length) { run.ch = full.length; $('csTx').textContent = full; return; }
    if (run.i < run.lines.length - 1) { run.i++; showLine(); return; }
    const done = run.done; run = null; cancelAnimationFrame(raf); if (done) done();
  }
  function play(spec, done) {
    cancelAnimationFrame(raf);
    UI.showModal('<div class="farm life cs"><canvas id="csCv" class="csCv" width="' + W + '" height="' + H + '"></canvas><div class="csCap" id="csCap"><b id="csWho"></b><p id="csTx"></p></div><div class="fBtns"><button class="btnBig p" id="csNext"></button></div></div>');
    $('modalBody').onclick = (e) => { if (e.target.closest('#csNext') || e.target.closest('#csCap') || e.target.closest('#csCv')) advance(); };
    const now = performance.now(); run = { scene: spec.scene, lines: spec.lines, i: 0, ch: 0, done, t0: now, last: now }; showLine(); raf = requestAnimationFrame(frame);
  }
  return {
    event(i, done) { const s = EVT[i % EVT.length]; if (!s) { if (done) done(); return; } play(s, done); },
    story(key, done) { if (!STORY[key]) { if (done) done(); return; } play(STORY[key], done); },
  };
})();
