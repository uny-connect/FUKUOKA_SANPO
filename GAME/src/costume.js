// 캐릭터 꾸미기: 모자·옷 목록, 계절 계산, 구매·착용. 그림은 WalkScene.makeHero가 look()의 값으로 그린다.
// 계절은 게임 속 달(주차) 기준: 12~2 겨울, 3~5 봄, 6~8 여름, 9~11 가을. 지금 계절에 맞는 옷(과 사계절 옷)만 살 수 있고, 산 옷은 언제든 입을 수 있다.
window.Costume = (function () {
  const MP = (ko, ja, en) => ({ ko, ja, en });
  const SEASONS = [ // 0 봄 1 여름 2 가을 3 겨울
    { e: '🌸', n: MP('봄', '春', 'Spring') }, { e: '🌻', n: MP('여름', '夏', 'Summer') }, { e: '🍁', n: MP('가을', '秋', 'Autumn') }, { e: '⛄', n: MP('겨울', '冬', 'Winter') },
  ];
  // s: 계절(-1=사계절), cost: 코인, 색은 0xRRGGBB. hat.kind: brim 챙 넓은 모자 / cap 야구모자 / beret 베레모 / beanie 털모자 / flower 머리꽃 / none
  const ITEMS = [
    { id: 'hat_straw', slot: 'hat', s: -1, cost: 0, e: '👒', n: MP('밀짚모자', '麦わら帽子', 'Straw hat'), kind: 'brim', a: 0xe8c26a, b: 0xd8483a },
    { id: 'hat_none', slot: 'hat', s: -1, cost: 0, e: '🙂', n: MP('맨머리', '帽子なし', 'No hat'), kind: 'none' },
    { id: 'hat_flower', slot: 'hat', s: 0, cost: 40, e: '🌸', n: MP('벚꽃 머리핀', '桜のヘアピン', 'Sakura pin'), kind: 'flower', a: 0xf7a8c4, b: 0xffffff },
    { id: 'hat_cap', slot: 'hat', s: 1, cost: 50, e: '🧢', n: MP('여름 야구모자', '夏のキャップ', 'Summer cap'), kind: 'cap', a: 0xffffff, b: 0x3c78c4 },
    { id: 'hat_bucket', slot: 'hat', s: 1, cost: 60, e: '👒', n: MP('밝은 챙모자', '明るいつば帽子', 'Sun hat'), kind: 'brim', a: 0xfff3b0, b: 0x3cb4a0 },
    { id: 'hat_beret', slot: 'hat', s: 2, cost: 60, e: '🍂', n: MP('단풍색 베레모', '紅葉色のベレー帽', 'Maple beret'), kind: 'beret', a: 0xb5452a, b: 0x5a3a22 },
    { id: 'hat_beanie', slot: 'hat', s: 3, cost: 60, e: '🧶', n: MP('털모자', 'ニット帽', 'Wool beanie'), kind: 'beanie', a: 0xd8483a, b: 0xffffff },
    { id: 'top_tee', slot: 'top', s: -1, cost: 0, e: '👕', n: MP('파란 티셔츠', '青いTシャツ', 'Blue tee'), c: 0x3c78c4, d: 0x2f5f9a },
    { id: 'top_green', slot: 'top', s: -1, cost: 70, e: '👕', n: MP('초록 후드', '緑のパーカー', 'Green hoodie'), c: 0x4a9a5a, d: 0x367544 },
    { id: 'top_cardi', slot: 'top', s: 0, cost: 80, e: '🧥', n: MP('분홍 카디건', 'ピンクのカーディガン', 'Pink cardigan'), c: 0xf2a0b8, d: 0xd9809c },
    { id: 'top_yellow', slot: 'top', s: 1, cost: 80, e: '👕', n: MP('노란 반팔', '黄色いTシャツ', 'Yellow tee'), c: 0xf5c542, d: 0xd9a520 },
    { id: 'top_maple', slot: 'top', s: 2, cost: 90, e: '🧥', n: MP('단풍색 니트', '紅葉色のニット', 'Maple knit'), c: 0xc8702a, d: 0x9c5420 },
    { id: 'top_coat', slot: 'top', s: 3, cost: 120, e: '🧣', n: MP('빨간 코트·목도리', '赤いコートとマフラー', 'Red coat & scarf'), c: 0xc83a3a, d: 0x962a2a, scarf: 0xf5f0e0 },
  ];
  const byId = (id) => ITEMS.find((x) => x.id === id);
  const week = () => { const S = Store.get(); return (S.life && S.life.week) || 1; };
  const month = () => Math.ceil(week() / (52 / 12));
  const season = () => { const m = month(); return m === 12 || m <= 2 ? 3 : m <= 5 ? 0 : m <= 8 ? 1 : 2; };
  function data() {
    const S = Store.get(); let c = S.cos;
    if (!c) c = S.cos = { own: ['hat_straw', 'hat_none', 'top_tee'], hat: 'hat_straw', top: 'top_tee' };
    return c;
  }
  const owned = (id) => data().own.includes(id);
  const buyable = (it) => it.s === -1 || it.s === season();
  function look() { const c = data(); return { hat: byId(c.hat) || byId('hat_straw'), top: byId(c.top) || byId('top_tee') }; }
  function changed() { Store.set('cos', data()); if (api.onChange) api.onChange(); }
  function wear(id) { const it = byId(id); if (!it || !owned(id)) return false; data()[it.slot] = id; changed(); return true; }
  function buy(id) {
    const it = byId(id); if (!it || owned(id) || !buyable(it)) return 'no';
    if (!Store.spend(it.cost)) return 'poor';
    data().own.push(id); data()[it.slot] = id; changed(); return 'ok';
  }
  // 미리보기용 데이터 주소: 게임 안의 앞모습 텍스처를 4배로 키워 그린다.
  function preview() {
    try {
      const im = window.GAME.textures.get('hero_down_0').getSourceImage(), cv = document.createElement('canvas'); cv.width = 14 * 6; cv.height = 18 * 6;
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL();
    } catch (e) { return ''; }
  }
  const api = { ITEMS, SEASONS, byId, season, month, owned, buyable, look, wear, buy, preview, onChange: null };
  return api;
})();
