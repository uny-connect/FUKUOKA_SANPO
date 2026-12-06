const FONT = "'Noto Sans', 'Noto Sans KR', 'Noto Sans JP', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";

class WalkScene extends Phaser.Scene {
  constructor() { super('walk'); }

  create() {
    this.W = GEO.W; this.H = GEO.H;
    this.CELL = OSM.cell; this.COLS = OSM.cols; this.ROWS = OSM.rows;
    this.placed = []; // 건물/나무가 차지한 사각형 {x,y,w,h}
    this.audio = null;
    this.rand = (() => { let a = 20251201; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

    this.dazaifu = SPOTS.find((s) => s.id === 'dazaifu');
    this.makeTextures();
    this.walls = this.physics.add.staticGroup();
    this.buildMasks();
    this.placeSpots();
    this.bldM = new Uint8Array(0); this.BC = 0; this.BR = 0; this.bldList = []; // OSM 건물은 사용하지 않음 (정돈된 점포 격자로 대체)
    this.drawMap();
    this.addWaterWalls();
    this.drawSpots();
    this.layoutSlots();
    this.drawShops();
    this.drawTrees();
    this.drawGeoLabels();
    this.makeFog();
    this.makePlayer();
    ['side', 'down', 'up'].forEach((d) => this.anims.create({ key: 'walk_' + d, frames: [{ key: 'hero_' + d + '_1' }, { key: 'hero_' + d + '_0' }, { key: 'hero_' + d + '_2' }, { key: 'hero_' + d + '_0' }], frameRate: 12, repeat: -1 }));
    this.faceDir = 'down';

    this.cameras.main.setBounds(0, 0, this.W, this.H).startFollow(this.player, true, 0.12, 0.12).setRoundPixels(true);
    this.physics.world.setBounds(0, 0, this.W, this.H);
    this.physics.add.collider(this.player, this.walls);

    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,SPACE,ESC');
    window.doAction = () => this.interact();
    window.toggleMap = () => this.toggleMap();
    window.refreshShopLabels = () => this.refreshLabels();
    window.sfx = (f, d) => this.beep(f, d); // 미니게임 효과음
    this.mapMode = false;
    this.you = this.add.circle(0, 0, 10, 0xff3b3b).setStrokeStyle(3, 0xffffff).setDepth(30).setVisible(false);
    const onResize = () => { if (!this.mapMode) this.setZoomLevel(this.zoomLevel); };
    this.scale.on('resize', onResize);
    this.zoomLevel = this.zoomFor() * 0.88 * 0.88; // 처음 화면은 휠로 두 번 축소한 크기
    this.setZoomLevel(this.zoomLevel);
    // 마우스 휠 / 두 손가락 핀치로 확대·축소
    this.input.on('wheel', (p, objs, dx, dy) => { if (!this.mapMode) this.setZoomLevel(this.zoomLevel * (dy > 0 ? 0.88 : 1.14)); });
    this.input.addPointer(1);
    // 터치/클릭 이동: 누르거나 끌면 그 지점으로 걷고, 떼도 도착할 때까지 계속 걷는다
    this.dest = null;
    const aim = (p) => { if (this.mapMode || UI.isOpen() || window.MINIGAME_OPEN || this.input.pointer2.isDown) return; const w = this.cameras.main.getWorldPoint(p.x, p.y); this.dest = { x: w.x, y: w.y }; };
    this.input.on('pointerdown', aim);
    this.input.on('pointermove', (p) => { if (p.isDown) aim(p); });
    this.pinch = 0;
    this.events.once('shutdown', () => this.scale.off('resize', onResize));
  }

  minZoom() { return Math.max(0.2, Math.min(this.scale.width / this.W, this.scale.height / this.H)); }
  setZoomLevel(z) {
    this.zoomLevel = Phaser.Math.Clamp(z, this.minZoom(), 4);
    this.cameras.main.setZoom(this.zoomLevel);
    this.applyLabelScale();
  }
  // 축소하면 이름표와 내 위치 표시를 키워서 계속 읽을 수 있게 함
  applyLabelScale() {
    this.updateBase();
    const z = this.cameras.main.zoom, k = Math.max(1, Math.min(3.5, 0.9 / z));
    Object.values(this.spotUI || {}).forEach((u) => { u.label.setScale(k); u.mark.setScale(k); });
    if (this.pin) this.pin.setScale(k);
    (this.geo || []).forEach((q) => q.t.setScale(k));
    (this.shops || []).forEach((q) => q.label.setScale(k));
    if (this.you) { this.you.setScale(Math.max(1, 0.9 / z)); this.you.setVisible(z < 0.9 || this.mapMode); if (this.you.visible) this.you.setPosition(this.player.x, this.player.y); }
  }

  zoomFor() { return Math.max(1.5, Math.min(2.5, this.scale.width / 520)); }

  // 여행객(가방 없음)을 그린다: 옆모습(오른쪽을 봄, 왼쪽은 좌우 반전) / 앞모습 / 뒷모습, 각 방향마다 서 있기 + 걷기 2프레임.
  // 모자·옷은 Costume.look()의 값. 다시 부르면 같은 텍스처의 캔버스를 지우고 새로 그려서 걷는 애니메이션도 그대로 이어진다.
  makeHero() {
    const g = this.make.graphics({ add: false }), L = window.Costume.look(), H = L.hat, T = L.top;
    const SK = 0xf2c9a0, BRN = 0x5a3a22, KHK = 0xb9a36a, SHO = 0x6b4a2b, BLU = T.c, BLD = T.d;
    const R = (c, x, y, w, h) => g.fillStyle(c).fillRect(x, y, w, h);
    const hat = (v) => { // v: 'side' | 'down' | 'up'
      const a = H.a, b = H.b, side = v === 'side';
      if (H.kind === 'brim') { if (side) { R(a, 5, 0, 5, 2); R(a, 4, 1, 7, 1); R(b, 4, 2, 7, 1); R(a, 2, 3, 11, 1); } else { R(a, 4, 0, 6, 2); R(b, 4, 2, 6, 1); R(a, 2, 3, 10, 1); } }
      else if (H.kind === 'cap') { if (side) { R(a, 4, 1, 7, 2); R(a, 5, 0, 5, 1); R(b, 4, 3, 7, 1); R(b, 10, 3, 4, 1); } else if (v === 'down') { R(a, 4, 1, 6, 2); R(a, 5, 0, 4, 1); R(b, 4, 3, 6, 1); } else { R(a, 4, 1, 6, 3); R(a, 5, 0, 4, 1); R(b, 4, 3, 6, 1); } }
      else if (H.kind === 'beret') { R(a, 3, 2, 9, 2); R(a, 4, 1, 7, 1); R(b, 7, 0, 1, 1); }
      else if (H.kind === 'beanie') { R(a, 4, 1, 7, 2); R(b, 4, 3, 7, 1); R(b, 6, 0, 3, 1); }
      else { R(BRN, 4, 2, 7, 2); if (H.kind === 'flower') { const x = side ? 8 : 9; R(a, x - 1, 3, 3, 1); R(a, x, 2, 1, 3); R(b, x, 3, 1, 1); } }
    };
    const scarf = (x, w) => { if (T.scarf) R(T.scarf, x, 7, w, 1); };
    const heroSide = (f) => {
      hat('side');
      R(BRN, 4, 4, 2, 2); R(SK, 6, 4, 5, 3); R(0x222222, 9, 5, 1, 1);                                          // 머리·얼굴·눈
      R(BLU, 5, 7, 5, 6); scarf(5, 5);                                                                       // 옷
      if (f === 1) { R(BLD, 9, 8, 2, 3); R(SK, 10, 11, 2, 1); } else if (f === 2) { R(BLD, 7, 8, 2, 4); R(SK, 7, 12, 2, 1); } else { R(BLD, 8, 8, 2, 4); R(SK, 9, 12, 2, 1); } // 팔
      if (f === 1) { R(KHK, 4, 13, 2, 2); R(SHO, 3, 15, 3, 2); R(KHK, 9, 13, 2, 3); R(SHO, 9, 16, 3, 2); }
      else if (f === 2) { R(KHK, 5, 13, 2, 3); R(SHO, 4, 16, 3, 2); R(KHK, 9, 13, 2, 2); R(SHO, 9, 15, 3, 2); }
      else { R(KHK, 5, 13, 2, 3); R(KHK, 8, 13, 2, 3); R(SHO, 5, 16, 3, 2); R(SHO, 8, 16, 3, 2); }
    };
    const legsFB = (f, top) => { // 앞·뒤 공통 다리: f=1 왼발 들기, f=2 오른발 들기
      const lu = f === 1, ru = f === 2;
      R(KHK, 4, top, 2, lu ? 2 : 3); R(SHO, 4, lu ? 15 : 16, 3, 2);
      R(KHK, 8, top, 2, ru ? 2 : 3); R(SHO, 8, ru ? 15 : 16, 3, 2);
    };
    const heroDown = (f) => {
      hat('down');
      R(BRN, 4, 4, 6, 1); R(SK, 4, 5, 6, 2); R(0x222222, 5, 5, 1, 1); R(0x222222, 8, 5, 1, 1); R(0xd9a07a, 6, 6, 2, 1); // 머리·얼굴
      R(BLU, 3, 7, 8, 6); scarf(4, 6);
      const la = f === 1 ? 3 : 4, ra = f === 2 ? 3 : 4;                                     // 팔 길이로 흔들기
      R(BLD, 1, 8, 2, la); R(SK, 1, 8 + la, 2, 1); R(BLD, 11, 8, 2, ra); R(SK, 11, 8 + ra, 2, 1);
      legsFB(f, 13);
    };
    const heroUp = (f) => {
      hat('up'); R(BRN, 4, 4, 6, 3);                                                         // 뒷머리
      R(BLU, 3, 7, 8, 6); scarf(4, 6);
      const la = f === 1 ? 3 : 4, ra = f === 2 ? 3 : 4;
      R(BLD, 1, 8, 1, la); R(SK, 1, 8 + la, 1, 1); R(BLD, 12, 8, 1, ra); R(SK, 12, 8 + ra, 1, 1);
      legsFB(f, 14);
    };
    [['side', heroSide], ['down', heroDown], ['up', heroUp]].forEach(([d, fn]) => {
      for (let f = 0; f < 3; f++) {
        const key = 'hero_' + d + '_' + f; fn(f);
        if (this.textures.exists(key)) { const cv = this.textures.get(key).getSourceImage(); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); }
        g.generateTexture(key, 14, 18); g.clear();
      }
    });
    g.destroy();
    if (this.player) this.player.setTexture('hero_' + (this.faceDir || 'down') + '_0');
  }

  // ---- 텍스처 ----
  makeTextures() {
    const g = this.make.graphics({ add: false });
    this.makeHero(); window.Costume.onChange = () => this.makeHero();
    // 나무: 3배 해상도로 부드럽게 그려 1/3로 줄여 쓴다 (예전 9x14 도트는 왼쪽이 잘려 깨져 보였음). 여백을 넉넉히 둔다.
    g.setScale(3);
    g.fillStyle(0x000000, 0.16).fillEllipse(7, 14.5, 9, 3);
    g.fillStyle(0x6b4a2b).fillRect(5.8, 8.5, 2.4, 6);
    g.fillStyle(0x2f8f3f).fillCircle(7, 6.2, 5.6);
    g.fillStyle(0x3fa04f).fillCircle(6, 5.2, 4);
    g.fillStyle(0x5cc060, 0.8).fillCircle(5.2, 4.4, 2.2);
    g.generateTexture('tree', 14 * 3, 16 * 3); g.destroy();
    this.textures.get('tree').setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  overlaps(x, y, w, h, pad = 0) {
    return this.placed.some((r) => Math.abs(x - r.x) < (w + r.w) / 2 + pad && Math.abs(y - r.y) < (h + r.h) / 2 + pad);
  }
  wall(x, y, w, h) {
    const z = this.add.zone(x, y, w, h); this.physics.add.existing(z, true); this.walls.add(z);
    this.placed.push({ x, y, w, h });
  }

  // ---- 지도 마스크 (OSM 기반): 물/도로 칸 ----
  buildMasks() {
    const { COLS, ROWS, CELL } = this;
    this.waterM = new Uint8Array(COLS * ROWS);
    this.roadM = new Uint8Array(COLS * ROWS);
    OSM.water.forEach(([r, c0, c1]) => { for (let c = c0; c < c1; c++) this.waterM[r * COLS + c] = 1; });
    const stamp = (g, ax, ay, bx, by, half) => {
      const minx = Math.max(0, Math.floor((Math.min(ax, bx) - half) / CELL)), maxx = Math.min(COLS - 1, Math.floor((Math.max(ax, bx) + half) / CELL));
      const miny = Math.max(0, Math.floor((Math.min(ay, by) - half) / CELL)), maxy = Math.min(ROWS - 1, Math.floor((Math.max(ay, by) + half) / CELL));
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
      for (let r = miny; r <= maxy; r++) for (let c = minx; c <= maxx; c++) {
        const cx = (c + 0.5) * CELL, cy = (r + 0.5) * CELL;
        const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2));
        if (Math.hypot(cx - (ax + t * dx), cy - (ay + t * dy)) <= half) g[r * COLS + c] = 1;
      }
    };
    OSM.roads.forEach((rd) => {
      const p = rd.p, half = OSM.widths[rd.c] / 2 + 5;
      for (let i = 0; i + 3 < p.length; i += 2) stamp(this.roadM, p[i], p[i + 1], p[i + 2], p[i + 3], half);
    });
  }
  cellAt(g, x, y) {
    const c = Math.floor(x / this.CELL), r = Math.floor(y / this.CELL);
    return c >= 0 && r >= 0 && c < this.COLS && r < this.ROWS ? g[r * this.COLS + c] : 0;
  }
  isWater(x, y) { return this.cellAt(this.waterM, x, y) === 1; }
  isRoad(x, y) { return this.cellAt(this.roadM, x, y) === 1; }
  // 사각형이 물(또는 도로)에 걸치는지 검사
  rectBlocked(x, y, w, h, withRoads) {
    for (let dx = -w / 2; dx <= w / 2; dx += 8) for (let dy = -h / 2; dy <= h / 2; dy += 8) {
      if (this.isWater(x + dx, y + dy) || (withRoads && this.isRoad(x + dx, y + dy))) return true;
    }
    return false;
  }
  onRoad(x, y, w, h) { return this.rectBlocked(x, y, w, h, true); }

  // 명소 건물이 물/도로 위에 놓이지 않도록 실제 좌표 근처의 빈 자리로 보정
  placeSpots() {
    SPOTS.forEach((s) => {
      if (s.id === 'dazaifu' || s.id === 'marizon' || s.id === 'nakasu' || s.noArt) { s.placedOk = true; return; }
      for (let rad = 0; rad <= 560; rad += 12) {
        const n = rad === 0 ? 1 : Math.ceil(rad / 8);
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2, x = Math.round(s.x + Math.cos(a) * rad), y = Math.round(s.y + Math.sin(a) * rad);
          if (x < s.w / 2 + 12 || y < s.h / 2 + 12 || x > this.W - s.w / 2 - 12 || y > this.H - s.h / 2 - 12) continue; // 지도 밖 금지
          if (!this.rectBlocked(x, y, s.w + 16, s.h + 16, true) && !this.overlapsSpots(x, y, s)) { s.x = x; s.y = y; s.placedOk = true; return; }
        }
      }
    });
  }
  // 그려지는 전체 영역(건물이 위로 솟은 높이 + 이름표)까지 포함해 겹침을 판단
  visBox(s, x, y) {
    const ex = (Landmarks.EXTRA[s.art || s.id] || 20) + 20;
    return { l: x - s.w / 2 - 16, r: x + s.w / 2 + 16, t: y - s.h / 2 - ex, b: y + s.h / 2 + 8 };
  }
  overlapsSpots(x, y, me) {
    const a = this.visBox(me, x, y);
    return SPOTS.some((o) => {
      if (o === me || !o.placedOk) return false;
      const b = this.visBox(o, o.x, o.y);
      return a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    });
  }

  // ---- OSM 건물: 명소 건물과 겹치는 것은 제외하고, 충돌용 마스크(6px 칸)로 래스터화 ----
  isBld(x, y) {
    const c = Math.floor(x / 6), r = Math.floor(y / 6);
    return c >= 0 && r >= 0 && c < this.BC && r < this.BR && this.bldM[r * this.BC + c] === 1;
  }
  // ---- 지도 그리기: 풀밭 + 해안/강 + 도로를 한 번만 그려 텍스처로 보관 ----
  drawMap() {
    const g = this.make.graphics({ add: false });   // 지도 바탕(부드럽게)
    const gp = this.make.graphics({ add: false });  // 지도 위 소품(나무·벤치·가로등·정자): 도트 그대로
    const { COLS, ROWS, CELL } = this;
    g.fillStyle(0x7ec850).fillRect(0, 0, this.W, this.H);
    for (let i = 0; i < 5000; i++) this.rand(); // 예전 풀 점무늬가 쓰던 난수 — 나무 배치가 달라지지 않게 같은 만큼 소모
    // 풀밭 무늬: 점 대신 은은한 타원 얼룩
    { let a = 4242; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
      for (let i = 0; i < 520; i++) g.fillStyle(i % 2 ? 0x72bf46 : 0x8cd45c, 0.2).fillEllipse(r() * this.W, r() * this.H, 30 + r() * 80, 18 + r() * 40); }
    // 물(벡터): 먼저 모래색 테두리, 그 위에 물. 도로(일반) 아래에 모래, 위에 물을 그림
    const pp = (p) => { const o = []; for (let i = 0; i + 1 < p.length; i += 2) o.push({ x: p[i], y: p[i + 1] }); return o; };
    const SAND = 0xe8d9a0, WATER = 0x4a90c8;
    const line = (pts, wd, color) => {
      g.lineStyle(wd, color, 1); g.strokePoints(pts, false, false);
      g.fillStyle(color, 1); pts.forEach((q) => g.fillCircle(q.x, q.y, wd / 2));
    };
    const seaPts = pp(OSM.sea);
    line(seaPts, 22, SAND);
    OSM.rivers.forEach((r) => line(pp(r.p), r.w + 12, SAND));
    OSM.lakes.forEach((l) => { g.lineStyle(10, SAND, 1); g.strokePoints(pp(l), true, true); });
    // 도로: 한 가지 색/굵기. 일반 도로 → 물 → 다리 순으로 그려 강이 끊기지 않게 함
    const PK = OSM.park;
    const ROAD = 0x77778a;
    const drawRoads = (bridge) => {
      const list = OSM.roads.filter((r) => !!r.b === bridge);
      g.lineStyle(OSM.widths[0], ROAD, 1);
      list.forEach((rd) => {
        g.beginPath(); g.moveTo(rd.p[0], rd.p[1]);
        for (let i = 2; i + 1 < rd.p.length; i += 2) g.lineTo(rd.p[i], rd.p[i + 1]);
        g.strokePath();
      });
      g.fillStyle(ROAD, 1);
      list.forEach((rd) => { for (let i = 0; i + 1 < rd.p.length; i += 2) g.fillCircle(rd.p[i], rd.p[i + 1], OSM.widths[0] / 2); });
    };
    drawRoads(false);
    const seaPoly = seaPts.concat([{ x: seaPts[seaPts.length - 1].x - 100, y: -800 }, { x: seaPts[0].x + 100, y: -800 }]);
    g.fillStyle(WATER, 1).fillPoints(seaPoly, true);
    OSM.lakes.forEach((l) => g.fillPoints(pp(l), true));
    OSM.rivers.forEach((r) => line(pp(r.p), r.w, WATER));
    // 마리존: 바다 위 말뚝 위에 지은 하얀 플랫폼 + 뒤쪽 방파제
    {
      const pts = pp(OSM.marizon.island), cx = 92, cy = 430;
      g.fillStyle(0x16406a, 0.28).fillPoints(pts.map((q) => ({ x: cx + (q.x - cx) * 1.04 + 3, y: cy + (q.y - cy) * 1.06 + 5 })), true);
      g.fillStyle(0xb9a77d, 1).fillPoints(pts.map((q) => ({ x: cx + (q.x - cx) * 1.03, y: cy + (q.y - cy) * 1.04 })), true);
      g.fillStyle(0xeee4c8, 1).fillPoints(pts, true);
      g.fillStyle(0xd9cba6, 0.8); for (let y = cy - 36; y < cy + 40; y += 12) g.fillRect(cx - 62, y, 124, 1);
      g.fillStyle(0xaeb3ba, 1).fillRect(cx - 150, cy - 96, 300, 7); g.fillStyle(0x848a93, 1).fillRect(cx - 150, cy - 91, 300, 2); // 방파제
    }
    // 오호리의 섬들: 모래 둘레 + 잔디 + 나무, 가운데 섬에는 정자
    PK.islands.forEach((isl, k) => {
      const pts = pp(isl); let cx = 0, cy = 0; pts.forEach((q) => { cx += q.x / pts.length; cy += q.y / pts.length; });
      g.fillStyle(SAND, 1).fillPoints(pts.map((q) => ({ x: cx + (q.x - cx) * 1.2, y: cy + (q.y - cy) * 1.25 })), true);
      g.fillStyle(0x7ec850, 1).fillPoints(pts, true);
      // 작은 정자: 돌 기단 + 기둥 4개 + 팔각 느낌의 붉은 지붕과 꼭대기 장식
      cx = Math.round(cx); cy = Math.round(cy);
      gp.fillStyle(0x000000, 0.18).fillEllipse(cx, cy + 9, 34, 8);
      gp.fillStyle(0xb8b2a2).fillRect(cx - 14, cy + 2, 28, 6); gp.fillStyle(0x9a9484).fillRect(cx - 14, cy + 6, 28, 2);
      gp.fillStyle(0x8b4a2b).fillRect(cx - 12, cy - 9, 3, 12).fillRect(cx + 9, cy - 9, 3, 12).fillRect(cx - 5, cy - 9, 2, 12).fillRect(cx + 3, cy - 9, 2, 12);
      gp.fillStyle(0xe7dcc0).fillRect(cx - 12, cy - 3, 24, 2);
      gp.fillStyle(0xa8322a).fillTriangle(cx - 19, cy - 8, cx + 19, cy - 8, cx, cy - 22);
      gp.fillStyle(0xc9483a).fillTriangle(cx - 12, cy - 8, cx + 12, cy - 8, cx, cy - 20);
      gp.fillStyle(0x6b2018).fillRect(cx - 19, cy - 9, 38, 2);
      gp.fillStyle(0xf2c14e).fillRect(cx - 1, cy - 26, 2, 5);
    });
    // 다리: 물 위 구간에 난간 → 상판 → 널빤지 순으로 (모든 다리의 난간을 먼저 그려 겹쳐도 깔끔함)
    // 나카스 섬 꾸미기: 두 강 사이의 섬(도로·물을 넘지 않는 땅)을 찾아 잔디밭 공원처럼 나무·벤치·가로등을 놓는다 (충돌 없음, 장식만)
    {
      const CE = this.CELL, COLS = this.COLS, ROWS = this.ROWS;
      const land = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && !this.waterM[r * COLS + c] && !this.roadM[r * COLS + c];
      const isl = new Uint8Array(COLS * ROWS), st = [[2150, 590], [2070, 528]].map(([x, y]) => [Math.floor(x / CE), Math.floor(y / CE)]); // 도로 x=2116이 섬을 둘로 나눔: 두 쪽 모두에서 시작
      while (st.length) { // 섬 땅 채우기(다리·도로 칸은 막혀 있어 건너편으로 새지 않음)
        const [c, r] = st.pop(); if (!land(c, r) || isl[r * COLS + c] || c < 160 || c > 225 || r < 30 || r > 66) continue;
        isl[r * COLS + c] = 1; st.push([c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]);
      }
      const inner = (c, r, k) => { for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) if (!isl[(r + dy) * COLS + c + dx]) return false; return true; };
      let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const cells = [];
      for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (isl[r * COLS + c] && inner(c, r, 1)) cells.push([c, r]);
      cells.forEach(([c, r]) => { g.fillStyle(0x8ad65a, 1).fillCircle(c * CE + CE / 2, r * CE + CE / 2, CE * 0.8); }); // 잔디밭: 칸 대신 겹친 원으로 가장자리를 둥글게
      const used = [];
      const free = (x, y, d) => used.every(([ux, uy]) => Math.hypot(ux - x, uy - y) > d);
      const pick = cells.filter(([c, r]) => inner(c, r, 1)).sort(() => rnd() - 0.5);
      // 숨은 포장마차 자리: 섬의 한가운데 가까운, 주변이 넉넉한 칸 (소품과 겹치지 않게 먼저 잡음)
      this.benches = [];
      const spot = ([c, r]) => [c * CE + CE / 2 + (rnd() - 0.5) * 6, r * CE + CE / 2 + (rnd() - 0.5) * 6];
      // 1) 가로등(붉은 등롱) 2) 벤치 3) 나무 — 종류별로 따로 놓아 골고루 들어가게 함
      let lamps = 0, benches = 0, trees = 0;
      pick.forEach((cr) => { const [x, y] = spot(cr); if (lamps < 5 && free(x, y, 44)) {
        used.push([x, y]); lamps++;
        gp.fillStyle(0x3a3a3a).fillRect(x - 1, y - 10, 2, 12);
        gp.fillStyle(0xff3b30).fillEllipse(x, y - 12, 7, 8); gp.fillStyle(0xffd84a).fillRect(x - 2, y - 15, 4, 1);
      } });
      pick.forEach((cr) => { const [x, y] = spot(cr); if (benches < 4 && free(x, y, 34)) {
        used.push([x, y]); benches++; this.benches.push({ x, y });
        gp.fillStyle(0x8b5a2b).fillRect(x - 6, y - 2, 12, 3).fillRect(x - 6, y + 1, 2, 3).fillRect(x + 4, y + 1, 2, 3);
      } });
      pick.forEach((cr) => { const [x, y] = spot(cr); if (trees < 16 && free(x, y, 26)) {
        const pink = rnd() < 0.28; used.push([x, y]); trees++;
        gp.fillStyle(0x000000, 0.15).fillEllipse(x, y + 8, 16, 6);
        gp.fillStyle(0x6b4a2b).fillRect(x - 1.5, y, 3, 8);
        gp.fillStyle(pink ? 0xf2a0c0 : 0x2f8f3f).fillCircle(x, y - 3, 8); gp.fillStyle(pink ? 0xffd0e0 : 0x4fb050).fillCircle(x - 2, y - 5, 4);
      } });
    }
    // 다리: 길 방향으로 곧은 직사각형 하나씩(그림자 → 난간 → 상판 → 널빤지 → 기둥). 세로 다리를 먼저, 가로 다리를 위에 그려 교차해도 깔끔함
    {
      const list = OSM.decks.map(pp).map((pts) => ({ a: pts[0], b: pts[pts.length - 1], hw: OSM.widths[0] / 2 }))
        .concat(PK.bridges.concat([OSM.marizon.pier]).map(([ax, ay, bx, by]) => ({ a: { x: ax, y: ay }, b: { x: bx, y: by }, hw: 6.5 })));
      const geo = list.map((d) => {
        const len = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) || 1, ux = (d.b.x - d.a.x) / len, uy = (d.b.y - d.a.y) / len;
        return { ...d, len, ux, uy, nx: -uy, ny: ux, A: { x: d.a.x - ux * 3, y: d.a.y - uy * 3 }, B: { x: d.b.x + ux * 3, y: d.b.y + uy * 3 } };
      });
      const quad = (d, hw, off) => g.fillPoints([
        { x: d.A.x + d.nx * hw + off, y: d.A.y + d.ny * hw + off }, { x: d.B.x + d.nx * hw + off, y: d.B.y + d.ny * hw + off },
        { x: d.B.x - d.nx * hw + off, y: d.B.y - d.ny * hw + off }, { x: d.A.x - d.nx * hw + off, y: d.A.y - d.ny * hw + off }], true);
      g.fillStyle(0x16406a, 0.3); geo.forEach((d) => quad(d, d.hw + 3, 3)); // 물 위 그림자
      geo.sort((p, q) => Math.abs(q.ux) - Math.abs(p.ux)); // 세로(|ux|≈0) 먼저, 가로 나중
      geo.forEach((d) => {
        g.fillStyle(0x5b4630, 1); quad(d, d.hw + 3, 0);                 // 난간 바깥(어두운 갈색)
        g.fillStyle(0xcdb48a, 1); quad(d, d.hw, 0);                      // 상판
        g.lineStyle(1.5, 0x8b6b45, 1);                                   // 난간 안쪽 선
        [-1, 1].forEach((sg) => g.lineBetween(d.A.x + d.nx * sg * (d.hw + 1.5), d.A.y + d.ny * sg * (d.hw + 1.5), d.B.x + d.nx * sg * (d.hw + 1.5), d.B.y + d.ny * sg * (d.hw + 1.5)));
        g.lineStyle(2, 0xa88f66, 1);                                     // 널빤지(길과 직각)
        for (let t = 5; t < d.len + 1; t += 6) { const x = d.a.x + d.ux * t, y = d.a.y + d.uy * t; g.lineBetween(x - d.nx * d.hw, y - d.ny * d.hw, x + d.nx * d.hw, y + d.ny * d.hw); }
        g.fillStyle(0x3e2f20, 1);                                        // 양 끝 난간 기둥
        [d.A, d.B].forEach((P) => [-1, 1].forEach((sg) => g.fillRect(P.x + d.nx * sg * (d.hw + 1.5) - 2, P.y + d.ny * sg * (d.hw + 1.5) - 2, 4, 4)));
      });
    }
    // 지도 바탕은 부드럽게: 2배 해상도 조각(텍스처 크기 한도를 넘지 않게 나눔)을 선형 보간으로 확대.
    // 멀리 축소했을 때는 깜빡임을 막으려고 1배 한 장으로 바꿔 보여 준다. 소품(gp)·캐릭터·건물은 도트 그대로.
    const S = 2, TW = 975, TH = 750, PAD = 2, LIN = Phaser.Textures.FilterMode.LINEAR;
    this.baseHi = [];
    for (let ty = 0; ty * TH < this.H; ty++) for (let tx = 0; tx * TW < this.W; tx++) {
      const key = 'basemap_' + tx + '_' + ty;
      // generateTexture는 그래픽의 위치를 무시하므로, 조각마다 새 그래픽에 이동 명령 + 같은 그리기 명령을 복사해 그린다
      const gt = this.make.graphics({ add: false }).setScale(S);
      gt.translateCanvas(-tx * TW, -ty * TH);
      g.commandBuffer.forEach((v) => gt.commandBuffer.push(v));
      gt.generateTexture(key, (TW + PAD) * S, (TH + PAD) * S); gt.destroy();
      this.textures.get(key).setFilter(LIN);
      this.baseHi.push(this.add.image(tx * TW, ty * TH, key).setOrigin(0).setScale(1 / S).setDepth(0));
    }
    g.generateTexture('basemap', this.W, this.H); g.destroy();
    this.textures.get('basemap').setFilter(LIN);
    this.baseLo = this.add.image(0, 0, 'basemap').setOrigin(0).setDepth(0).setVisible(false);
    gp.generateTexture('mapprops', this.W, this.H); gp.destroy();
    this.add.image(0, 0, 'mapprops').setOrigin(0).setDepth(1);
    this.updateBase();
  }
  // 확대해서 볼 때는 2배 해상도 조각, 많이 축소했을 때는 1배 한 장
  updateBase() {
    if (!this.baseHi) return;
    const lo = this.cameras.main.zoom < 1;
    this.baseHi.forEach((im) => im.setVisible(!lo)); this.baseLo.setVisible(lo);
  }

  // 물 칸은 한 줄 런 단위로 충돌 처리 (다리 밑은 이미 비어 있음)
  addWaterWalls() {
    OSM.water.forEach(([r, c0, c1]) => {
      const w = (c1 - c0) * this.CELL, h = this.CELL;
      const z = this.add.zone(c0 * this.CELL + w / 2, r * this.CELL + h / 2, w, h);
      this.physics.add.existing(z, true); this.walls.add(z);
    });
  }

  building(x, y, w, h, color) {
    const g = this.add.graphics().setDepth(2);
    const dark = Phaser.Display.Color.IntegerToColor(color).darken(25).color;
    g.fillStyle(0x000000, 0.18).fillRect(x - w / 2 + 4, y - h / 2 + 4, w, h);
    g.fillStyle(color).fillRect(x - w / 2, y - h / 2, w, h);
    g.fillStyle(dark).fillRect(x - w / 2, y - h / 2, w, 14);
    g.fillStyle(0xffffff, 0.75);
    for (let wx = x - w / 2 + 12; wx < x + w / 2 - 14; wx += 24) g.fillRect(wx, y - h / 2 + 26, 12, 12);
    g.fillStyle(0x4a3220).fillRect(x - 8, y + h / 2 - 20, 16, 20);
    this.wall(x, y, w, h);
  }

  drawSpots() {
    this.spotUI = {};
    SPOTS.forEach((s) => {
      // noArt: 건물 없이 땅(연못) 자체가 명소. 그림·충돌 없이 이름표와 물음표만, 가장자리에서 가까이 가면 발견
      const yat = s.id === 'nakasu'; // 나카스: 일본식 포장마차 2대(그림은 야타이 텍스처)
      const lm = s.noArt ? { h: s.h / 2 + 14 } : yat ? { h: 102 } : Landmarks.make(this, s);
      if (yat) {
        [[-44, 0], [0, 1]].forEach(([dy, v]) => { // 세로로 2대
          const x = s.x, y = s.y + s.h / 2 - 16 + dy;
          this.add.image(x, y, Landmarks.yatai(this, v)).setOrigin(0.5, Landmarks.YATAI_ORIGIN_Y).setScale(Landmarks.SHOP_SCALE).setDepth(2);
          this.wall(x, y + 4, 44, 18);
        });
      } else if (!s.noArt) { this.add.image(s.x, s.y + s.h / 2, lm.key).setOrigin(0.5, 1).setDepth(2); this.wall(s.x, s.y, s.w, s.h); }
      const label = this.add.text(s.x, s.y + s.h / 2 - lm.h - 4, '', {
        fontFamily: FONT, fontSize: '12px', fontStyle: 'bold', color: '#fff', stroke: '#000', strokeThickness: 3, align: 'center',
      }).setOrigin(0.5, 1).setDepth(20).setResolution(2);
      const mark = this.add.text(s.x, s.y, '?', { fontFamily: FONT, fontSize: '28px', color: '#fff', stroke: '#000', strokeThickness: 4 })
        .setOrigin(0.5).setDepth(20).setResolution(2);
      this.spotUI[s.id] = { label, mark, star: null };
    });
    this.refreshLabels();
  }

  // ---- 정돈된 점포 격자(신도시처럼 오와열): 명소 주변의 빈 땅에 같은 크기의 점포 자리를 격자로 배치 ----
  layoutSlots() {
    const G = OSM.grid;
    // 명소별 점포 수 상한: 텐진·하카타·나카스가 가장 많고 모모치는 적음
    const CAP = { tenjin: 54, hakata: 52, nakasu: 44, kenbi: 14, cityhall: 14, kushida: 12, canal: 18, ohori: 8, maizuru: 7, tower: 5, dazaifu: 6, marizon: 3, hawks: 6, museum: 6, fam: 5, stadium: 4, marinemesse: 5, porttower: 5, airport: 8 };
    const WEIGHT = { tenjin: 2.0, hakata: 2.2, nakasu: 2.2, kenbi: 1.2, cityhall: 1.2, kushida: 1.2, marizon: 0.4, tower: 0.5, hawks: 0.6 };
    const cand = [];
    for (let bx = 0; bx * G.bw + G.x0 < this.W; bx++) for (let by = 0; by * G.bh + G.y0 < this.H; by++) {
      for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) {
        const x = G.x0 + bx * G.bw + 81 + 84 * c, y = G.y0 + by * G.bh + 71 + 72 * r;
        if (x > this.W - 40 || y > this.H - 30) continue;
        if (y < 650 || y > 1250) continue; // 북쪽·남쪽 끝 구역의 빈 점포는 두지 않음
        if (this.rectBlocked(x, y, 70, 56, true)) continue;
        if (x > 790 && x < 1426 && y > 690 && y < 1220) continue; // 오호리 공원 안에는 점포를 두지 않음
        if (SPOTS.some((s) => Math.abs(s.x - x) < (s.w + 64) / 2 + 34 && y > s.y - s.h / 2 - 150 && y < s.y + s.h / 2 + 24 + 34)) continue;
        let own = null, bd = 1e9;
        SPOTS.forEach((s) => { const d = Math.hypot(s.x - x, s.y - y) / (WEIGHT[s.id] || 1); if (d < bd) { bd = d; own = s.id; } });
        if (bd > 1100) continue;
        cand.push({ x, y, own, d: bd, taken: false });
      }
    }
    const count = {};
    this.slots = cand.sort((a, b) => a.d - b.d).filter((q) => { count[q.own] = (count[q.own] || 0) + 1; return count[q.own] <= (CAP[q.own] || 10); });
    this.slotCount = {}; this.slots.forEach((q) => { this.slotCount[q.own] = (this.slotCount[q.own] || 0) + 1; });
  }

  drawShops() {
    this.shops = []; this.vacant = []; this.lockShops = []; // 아직 열리지 않은 곳의 점포는 빈 점포 모습으로 둔다
    Object.keys(ADS).forEach((id, i) => {
      const s = SPOTS.find((q) => q.id === id); if (!s) return;
      let best = null, bd = 1e9;
      this.slots.forEach((q) => { if (q.taken) return; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; best = q; } });
      if (!best) return;
      best.taken = true;
      const kind = { hakata: 'ramen', dazaifu: 'mochi', tenjin: 'cafe' }[id] || i;
      const spr = this.add.image(best.x, best.y, Landmarks.shop(this, kind)).setOrigin(0.5, Landmarks.SHOP_ORIGIN_Y).setScale(Landmarks.SHOP_SCALE).setDepth(6);
      const fx = []; if (kind === 'ramen') fx.push(...Landmarks.steam(this, best.x + 24, best.y - 20, 7));
      if (kind === 'cafe') fx.push(...Landmarks.steam(this, best.x - 14, best.y + 4, 7));
      this.lockShops.push({ id, img: spr, real: spr.texture.key, oy: Landmarks.SHOP_ORIGIN_Y, gray: Landmarks.randomShop(this, 41 + i * 13), fx });
      this.wall(best.x, best.y + 6, 56, 34);
      const label = this.add.text(best.x, best.y - 44, '', { fontFamily: FONT, fontSize: '10px', fontStyle: 'bold', color: '#fff', stroke: '#000', strokeThickness: 3, align: 'center' })
        .setOrigin(0.5, 1).setDepth(21).setResolution(2);
      this.shops.push({ id, x: best.x, y: best.y, spr, label });
    });
    // 사진을 보고 그린 특별 점포: 나카스의 등롱 라멘 빌딩, 하카타 옆 크루아상 가판(쿠폰 없는 장식)
    [['nakasu', 'tower'], ['hakata', 'kiosk'], ['hakata', 'burger'], ['tenjin', 'maguro'], ['dazaifu', 'matcha']].forEach(([id, which]) => {
      const s = SPOTS.find((q) => q.id === id); if (!s) return;
      let best = null, bd = 1e9;
      this.slots.forEach((q) => { if (q.taken) return; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; best = q; } });
      if (!best) return;
      best.taken = true;
      const im = this.add.image(best.x, best.y, Landmarks.special(this, which)).setOrigin(0.5, Landmarks.specialOrigin(which)).setScale(Landmarks.SHOP_SCALE).setDepth(6);
      this.lockShops.push({ id, img: im, real: im.texture.key, oy: Landmarks.specialOrigin(which), gray: Landmarks.randomShop(this, 97 + this.lockShops.length * 17), fx: [] });
      this.wall(best.x, best.y + 6, 56, 34);
    });
    // 나머지는 입점 가능한 빈 점포
    let va = 777; const vr = () => { va = (va * 16807) % 2147483647; return va / 2147483647; }; // 점포 모양을 고르는 전용 난수(다른 난수 순서에 영향 없음)
    const recent = []; // 최근 4개와 같은 업종은 피함
    this.slots.forEach((q) => {
      if (q.taken) return;
      let n = 0; for (let t = 0; t < 8; t++) { n = Math.floor(vr() * 1000); if (!recent.includes(n % Landmarks.SHOP_CATS)) break; }
      recent.push(n % Landmarks.SHOP_CATS); if (recent.length > 4) recent.shift();
      this.add.image(q.x, q.y, Landmarks.randomShop(this, n)).setOrigin(0.5, Landmarks.SHOP_ORIGIN_Y).setScale(Landmarks.SHOP_SCALE).setDepth(3);
      this.wall(q.x, q.y + 6, 56, 34);
      this.vacant.push({ x: q.x, y: q.y });
    });
    this.refreshLabels();
  }
  nearestVacant() {
    let best = null, bd = 56;
    (this.vacant || []).forEach((q) => { const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, q.x, q.y); if (d < bd) { bd = d; best = q; } });
    return best;
  }
  nearestShop() {
    let best = null, bd = 80;
    (this.shops || []).forEach((q) => { if (!Store.has(q.id)) return; const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, q.x, q.y); if (d < bd) { bd = d; best = q; } });
    return best;
  }
  nearestBench() {
    let best = null, bd = 28;
    (this.benches || []).forEach((q) => { const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, q.x, q.y); if (d < bd) { bd = d; best = q; } });
    return best;
  }
  rest(b) { // 벤치에 앉아 잠깐 쉬기: 차분한 효과음과 안내
    UI.toast(UI.t('rested'));
    this.beep(392, 0.14); this.time.delayedCall(160, () => this.beep(330, 0.14)); this.time.delayedCall(320, () => this.beep(262, 0.3));
    this.player.setPosition(b.x, b.y + 10);
  }
  getCoupon(shop) {
    if (Api.online) { // 서버가 발급 여부를 판단
      Api.issue(shop.id).then((isNew) => {
        if (isNew) { this.beep(659, 0.1); this.time.delayedCall(100, () => this.beep(988, 0.16)); this.refreshLabels(); }
        UI.openShop(shop, isNew, this.foundSecret(shop));
      }).catch(() => UI.toast(UI.t('netFail')));
      return;
    }
    const isNew = Store.coupon(shop.id);
    if (isNew) { this.beep(659, 0.1); this.time.delayedCall(100, () => this.beep(988, 0.16)); this.refreshLabels(); }
    UI.openShop(shop, isNew, this.foundSecret(shop));
  }
  // 숨은 곳을 처음 발견했는지(배지 지급). 발견하면 효과음
  foundSecret(shop) {
    if (shop.id !== 'hidden' || !Store.secret('hidden')) return false;
    this.time.delayedCall(260, () => { this.beep(523, 0.1); this.time.delayedCall(110, () => this.beep(784, 0.1)); this.time.delayedCall(220, () => this.beep(1047, 0.22)); });
    return true;
  }

  drawGeoLabels() {
    const style = { fontFamily: FONT, fontSize: '13px', fontStyle: 'italic bold', color: '#fff', stroke: '#1d4f7a', strokeThickness: 3 };
    this.geo = [];
    const add = (x, y, names) => {
      const t = this.add.text(x, y, '', style).setOrigin(0.5).setDepth(6).setResolution(2);
      this.geo.push({ t, names });
    };
    const sea = GEO.xy(33.6040, 130.3600);
    add(sea.x, sea.y, { ko: '하카타만', ja: '博多湾', en: 'Hakata Bay' });
    this.refreshLabels();
  }

  refreshLabels() {
    const l = Store.get().lang;
    SPOTS.forEach((s) => {
      const u = this.spotUI[s.id]; const got = Store.has(s.id);
      const open = Life.isOpen(s.id) || got, isT = Life.target() && Life.target().id === s.id; // 잠긴 곳은 이름표도 물음표도 숨김
      u.label.setText(!open ? '' : got ? s.name[l] : isT ? s.name[l] : '???').setColor(got || isT ? '#ffe9a8' : '#ffffff');
      u.label.setVisible(open); u.mark.setVisible(open && !got);
    });
    const tg = Life.target();
    if (!this.textures.exists('pin_px')) { // 도트 위치 핀(16x20을 2배로)
      const cv = document.createElement('canvas'); cv.width = 16; cv.height = 20; const x = cv.getContext('2d'); const P = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
      for (let yy = 0; yy < 20; yy++) for (let xx = 0; xx < 16; xx++) { const d = Math.hypot(xx - 7.5, yy - 7.5), tail = yy >= 12 && Math.abs(xx - 7.5) <= (19 - yy) * 0.8; if (d <= 7.5 || tail) P(xx, yy, 1, 1, (d > 6 && yy < 12) || (tail && (Math.abs(xx - 7.5) > (19 - yy) * 0.8 - 1)) || yy === 19 ? '#2b2b3a' : '#e5484d'); }
      P(5, 5, 6, 6, '#2b2b3a'); P(6, 6, 4, 4, '#ffffff');
      const big = document.createElement('canvas'); big.width = 32; big.height = 40; const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(cv, 0, 0, 32, 40);
      this.textures.addCanvas('pin_px', big); this.textures.get('pin_px').setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    if (!this.pin) this.pin = this.add.image(0, 0, 'pin_px').setOrigin(0.5, 1).setDepth(25);
    this.pin.setVisible(!!tg && !Store.has(tg.id));
    if (tg) { const ex = (Landmarks.EXTRA[tg.art || tg.id] || 20); this.pinBase = tg.y - tg.h / 2 - ex - 22; this.pin.setX(tg.x); }
    (this.shops || []).forEach((q) => { const open = Store.has(q.id); q.label.setText(open ? (Store.hasCoupon(q.id) ? '✔ ' : ({ ko: '쿠폰 ', ja: 'クーポン ', en: 'Coupon ' })[l]) + ADS[q.id].sponsor[l] : '').setVisible(open); });
    (this.lockShops || []).forEach((q) => { // 열린 곳의 점포만 제 모습(색칠된 그림)으로
      const open = Store.has(q.id), tex = open ? q.real : q.gray; // 그 곳을 발견(방문)해야 점포가 색칠된다
      if (q.img.texture.key !== tex) q.img.setTexture(tex).setOrigin(0.5, open ? q.oy : Landmarks.SHOP_ORIGIN_Y).setDepth(open ? 6 : 3);
      (q.fx || []).forEach((p) => p.setVisible(open));
    });
    (this.geo || []).forEach((q) => q.t.setText(q.names[l]));
  }

  drawTrees() {
    for (let i = 0; i < 900; i++) {
      const x = Math.floor(this.rand() * this.W), y = Math.floor(this.rand() * this.H);
      if (OSM.park.islands.some((isl) => { let cx = 0, cy = 0; for (let k = 0; k < isl.length; k += 2) { cx += isl[k] / (isl.length / 2); cy += isl[k + 1] / (isl.length / 2); } return Math.abs(x - cx) < 46 && Math.abs(y - cy) < 40; })) continue; // 정자 섬에는 나무를 심지 않음
      if (this.onRoad(x, y, 12, 14) || this.overlaps(x, y, 12, 14, 18) || this.isBld(x, y) || this.isBld(x - 8, y) || this.isBld(x + 8, y) || this.isBld(x, y + 8)) continue;
      this.add.image(x, y, 'tree').setScale(1 / 3).setDepth(3 + y / 10000);
      this.placed.push({ x, y, w: 12, h: 14 });
    }
  }

  makeFog() {
    this.fog = this.add.renderTexture(0, 0, this.W, this.H).setOrigin(0).setDepth(5);
    const base = this.make.graphics({ add: false });
    base.fillStyle(0x555566, 0.72).fillRect(0, 0, this.W, this.H);
    this.fog.draw(base, 0, 0);
    base.destroy();
    this.eraser = this.make.graphics({ add: false });
    Store.get().visited.forEach((id) => { const s = SPOTS.find((q) => q.id === id); if (s) this.erase(s.x, s.y, 280); });
  }

  erase(x, y, r) {
    this.eraser.clear().fillStyle(0xffffff, 1).fillCircle(0, 0, r);
    this.fog.erase(this.eraser, x, y);
  }

  freeSpot(x, y) {
    const c = [[0, 110], [0, -110], [130, 0], [-130, 0], [0, 170], [170, 0], [-170, 0], [0, -170]];
    for (const [dx, dy] of c) if (!this.overlaps(x + dx, y + dy, 16, 18, 0) && !this.isWater(x + dx, y + dy) && !this.isBld(x + dx, y + dy)) return { x: x + dx, y: y + dy };
    return { x, y: y + 110 };
  }

  makePlayer() {
    const s = SPOTS.find((q) => q.id === (Store.has('airport') ? 'hakata' : 'airport')); // 처음엔 공항 근처에서 시작
    const p = this.freeSpot(s.x, s.y);
    this.player = this.physics.add.sprite(p.x, p.y, 'hero_down_0').setDepth(10);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(10, 8).setOffset(2, 10);
  }

  // ---- 동작 ----
  nearestSpot() {
    let best = null, bd = 70;
    SPOTS.forEach((s) => { // 건물 영역(위로 솟은 부분 포함) 가장자리까지의 거리
      if (!Life.isOpen(s.id) && !Store.has(s.id)) return; // 아직 열리지 않은 곳은 들어갈 수 없음
      const ex = (Landmarks.EXTRA[s.art || s.id] || 20) * 0.6;
      const dx = Math.max(Math.abs(this.player.x - s.x) - s.w / 2, 0), dy = Math.max(s.y - s.h / 2 - ex - this.player.y, this.player.y - (s.y + s.h / 2), 0);
      const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = s; } });
    return best;
  }

  interact() {
    if (this.mapMode || window.MINIGAME_OPEN) return;
    if (UI.isOpen()) { UI.closeModal(); return; }
    const sh = this.nearestShop();
    if (sh) { this.getCoupon(sh); return; }
    const bench = this.nearestBench();
    if (bench) { this.rest(bench); return; }
    const s = this.nearestSpot();
    if (s) { this.discover(s); return; }
  }

  discover(s) {
    const isNew = Store.visit(s.id);
    if (isNew) {
      Life.onVisit(s.id);
      let r = 40;
      this.time.addEvent({ delay: 50, repeat: 11, callback: () => { r += 22; this.erase(s.x, s.y, r); } });
      this.refreshLabels(); UI.refresh();
      this.beep(523, 0.1); this.time.delayedCall(110, () => this.beep(784, 0.18));
    }
    UI.openSpot(s, isNew);
  }

  // 효과음: 컴퓨터 같은 사각파 대신 말렛(마림바·칼림바) 같은 부드러운 울림. 모든 소리가 beep(음높이, 길이)를 거친다.
  // 높은 음 = 맑게 울리고 사라지는 타악 음색(사인파 + 배음 + 말렛 '톡'), 낮은 음(실패·알림) = 둔한 '통' 소리. 짧은 잔향을 살짝 섞는다.
  beep(freq, dur) {
    if (!Store.get().sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!this.audio) {
        const c = this.audio = new AC(), master = c.createGain(); master.gain.value = 0.9;
        const comp = c.createDynamicsCompressor(); master.connect(comp); comp.connect(c.destination);
        const dly = c.createDelay(0.5), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain();
        dly.delayTime.value = 0.085; fb.gain.value = 0.28; lp.type = 'lowpass'; lp.frequency.value = 2400; wet.gain.value = 0.22;
        master.connect(dly); dly.connect(lp); lp.connect(fb); fb.connect(dly); lp.connect(wet); wet.connect(comp);
        this.sfxOut = master;
        const n = c.sampleRate * 0.3, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      }
      const c = this.audio; if (c.state === 'suspended') c.resume();
      const t = c.currentTime, out = this.sfxOut, det = 1 + (Math.random() - 0.5) * 0.006;
      const env = (g, peak, len, atk) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + (atk || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); };
      const osc = (type, fr, peak, len, dest, f0) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0 || fr, t); if (f0) o.frequency.exponentialRampToValueAtTime(fr, t + 0.09); env(g, peak, len); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + len + 0.05); };
      if (freq < 260) { // 낮은 소리: 둔한 '통' (나무통을 두드리는 느낌)
        const len = Math.min(0.45, dur + 0.18);
        osc('sine', freq * det, 0.32, len, out, freq * 1.7);
        const nz = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); nz.buffer = this.noiseBuf; nf.type = 'lowpass'; nf.frequency.value = 500; env(ng, 0.12, 0.07, 0.003); nz.connect(nf); nf.connect(ng); ng.connect(out); nz.start(t); nz.stop(t + 0.1);
      } else { // 맑은 말렛 음
        const len = Math.min(0.75, Math.max(0.32, dur * 2.6));
        osc('sine', freq * det, 0.2, len);
        osc('sine', freq * 2 * det, 0.06, len * 0.55);
        osc('sine', freq * 4.01 * det, 0.02, 0.07); // 말렛이 닿는 '톡'
        osc('triangle', freq * 0.5 * det, 0.05, len * 0.7); // 아래로 받쳐 주는 따뜻함
      }
    } catch (e) { /* 소리가 안 나도 게임은 계속 */ }
  }

  // 전체 지도 보기: 화면에 맞게 축소하고 이름표를 키움. 다시 누르면 복귀
  toggleMap() {
    const cam = this.cameras.main;
    this.mapMode = !this.mapMode;
    if (this.mapMode) {
      UI.hint(null);
      cam.stopFollow(); cam.removeBounds();
      const z = Math.min(this.scale.width / this.W, (this.scale.height - 60) / this.H);
      cam.setZoom(z); cam.centerOn(this.W / 2, this.H / 2 - 30 / z);
      this.applyLabelScale();
    } else {
      cam.setBounds(0, 0, this.W, this.H).startFollow(this.player, true, 0.12, 0.12);
      this.setZoomLevel(this.zoomLevel);
    }
  }

  feetBlocked(x, y) {
    return this.isBld(x - 5, y) || this.isBld(x + 5, y) || this.isBld(x - 5, y + 8) || this.isBld(x + 5, y + 8) || this.isBld(x, y + 4);
  }

  update() {
    const k = this.keys;
    const p1 = this.input.pointer1, p2 = this.input.pointer2;
    if (!this.mapMode && p1.isDown && p2.isDown) {
      const d = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
      if (this.pinch) this.setZoomLevel(this.zoomLevel * d / this.pinch);
      this.pinch = d;
    } else this.pinch = 0;
    if (this.you && this.you.visible) this.you.setPosition(this.player.x, this.player.y);
    if (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.SPACE)) this.interact();
    if (Phaser.Input.Keyboard.JustDown(k.ESC) && UI.isOpen()) UI.closeModal();

    let vx = 0, vy = 0;
    if (this.mapMode) { this.player.setVelocity(0, 0); if (Phaser.Input.Keyboard.JustDown(k.ESC)) this.toggleMap(); return; }
    if (!UI.isOpen() && !window.MINIGAME_OPEN) {
      vx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      vy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      if (vx || vy) this.dest = null;
      else if (this.dest) {
        const dx = this.dest.x - this.player.x, dy = this.dest.y - this.player.y, d = Math.hypot(dx, dy);
        if (d < 6) this.dest = null; else { vx = dx / d; vy = dy / d; }
      }
    } else this.dest = null;
    const len = Math.hypot(vx, vy);
    const speed = k.SHIFT.isDown ? 140 : 260; // 달리기가 기본, Shift는 천천히
    let mx = 0, my = 0;
    if (len > 0) { mx = vx / Math.max(len, 1) * speed; my = vy / Math.max(len, 1) * speed; }
    // 건물 충돌(마스크 검사). 이미 건물 안에 끼어 있으면 빠져나올 수 있게 허용
    const dt = this.game.loop.delta / 1000, px = this.player.x, py = this.player.y;
    if (!this.feetBlocked(px, py)) {
      // 물리 업데이트가 한 프레임 늦게 반영되므로 두 프레임 + 여유 3px 앞을 검사
      const sx = mx ? mx * dt * 2 + Math.sign(mx) * 3 : 0, sy = my ? my * dt * 2 + Math.sign(my) * 3 : 0;
      if (mx && this.feetBlocked(px + sx, py)) mx = 0;
      if (my && this.feetBlocked(px + (mx ? sx : 0), py + sy)) my = 0;
    }
    if (this.dest) { this.stuck = (mx || my) ? 0 : (this.stuck || 0) + dt; if (this.stuck > 0.25) { this.dest = null; this.stuck = 0; } }
    this.player.setVelocity(mx, my);
    // 방향(옆/앞/뒤)과 걷기 애니메이션: 움직이면 걷고, 멈추면 그 방향의 서 있는 그림
    if (vx || vy) {
      this.faceDir = Math.abs(vy) > Math.abs(vx) ? (vy > 0 ? 'down' : 'up') : 'side';
      this.player.setFlipX(this.faceDir === 'side' ? vx < 0 : false);
    }
    if (mx || my) {
      this.player.anims.timeScale = k.SHIFT.isDown ? 0.66 : 1;
      this.player.play('walk_' + this.faceDir, true);
    } else {
      this.player.anims.stop();
      this.player.setTexture('hero_' + this.faceDir + '_0');
    }

    Life.updateQuest(this.player.x, this.player.y);
    { const ac = Life.activity(), z = this.cameras.main.zoom; // 진행 중인 일정 활동: 도트 말풍선
      if (!this.actBub) this.actBub = this.add.image(0, 0, '__DEFAULT').setOrigin(0.5, 1).setDepth(26).setVisible(false);
      if (!ac || this.mapMode) this.actBub.setVisible(false);
      else {
        const key = 'act_' + ac.pix;
        if (!this.textures.exists(key)) { // 20x24 말풍선 + 16x16 도트 아이콘(최근접 확대)
          const cv = document.createElement('canvas'); cv.width = 20; cv.height = 24; const x = cv.getContext('2d'), P = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
          P(0, 0, 20, 20, '#2b2b3a'); P(1, 1, 18, 18, '#ffffff'); [[0, 0], [19, 0], [0, 19], [19, 19]].forEach(([a, b]) => x.clearRect(a, b, 1, 1));
          P(8, 19, 4, 1, '#2b2b3a'); P(9, 19, 2, 1, '#ffffff'); P(8, 20, 1, 1, '#2b2b3a'); P(9, 20, 2, 1, '#ffffff'); P(11, 20, 1, 1, '#2b2b3a'); P(9, 21, 2, 1, '#2b2b3a');
          x.drawImage(Life.iconCanvas(ac.pix), 2, 2); this.textures.addCanvas(key, cv); this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
        const tm = this.time.now; if (this.actBub.texture.key !== key) this.actBub.setTexture(key);
        let ox = 0, oy = Math.sin(tm * 0.008) * 2, rot = 0, sc = 1;
        if (ac.kind === 'class') rot = Math.sin(tm * 0.01) * 0.12; else if (ac.kind === 'job') ox = Math.round(Math.sin(tm * 0.03)); else if (ac.kind === 'rest') { oy = Math.sin(tm * 0.003) * 3; sc = 1 + Math.sin(tm * 0.004) * 0.06; } else oy = -Math.abs(Math.sin(tm * 0.012)) * 4;
        this.actBub.setVisible(true).setScale(Math.max(1, 0.9 / z) * sc).setRotation(rot).setPosition(Math.round(this.player.x + ox), Math.round(this.player.y - 14 + oy));
      }
    }
    if (this.pin && this.pin.visible) this.pin.y = (this.pinBase || 0) + Math.sin(this.time.now * 0.006) * 4;
    const s = this.nearestSpot();
    if (UI.isOpen()) UI.hint(null);
    else if (this.nearestShop()) UI.hint(UI.t('hintShop'));
    else if (this.nearestBench()) UI.hint(UI.t('hintBench'));
    else if (s) UI.hint(Store.has(s.id) ? UI.t('hintRe') : UI.t('hint'));
    else UI.hint(null);
  }
}
