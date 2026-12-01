const FONT = "'Noto Sans', 'Noto Sans KR', 'Noto Sans JP', 'Noto Color Emoji', sans-serif";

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

    this.cameras.main.setBounds(0, 0, this.W, this.H).startFollow(this.player, true, 0.12, 0.12).setRoundPixels(true);
    this.physics.world.setBounds(0, 0, this.W, this.H);
    this.physics.add.collider(this.player, this.walls);

    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,SPACE,ESC');
    window.doAction = () => this.interact();
    window.toggleMap = () => this.toggleMap();
    window.checkinSpot = (sp) => this.discover(sp, true);
    window.refreshShopLabels = () => this.refreshLabels();
    this.mapMode = false;
    this.you = this.add.circle(0, 0, 10, 0xff3b3b).setStrokeStyle(3, 0xffffff).setDepth(30).setVisible(false);
    const onResize = () => { if (!this.mapMode) this.setZoomLevel(this.zoomLevel); };
    this.scale.on('resize', onResize);
    this.zoomLevel = this.zoomFor();
    this.setZoomLevel(this.zoomLevel);
    // 마우스 휠 / 두 손가락 핀치로 확대·축소
    this.input.on('wheel', (p, objs, dx, dy) => { if (!this.mapMode) this.setZoomLevel(this.zoomLevel * (dy > 0 ? 0.88 : 1.14)); });
    this.input.addPointer(1);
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
    const z = this.cameras.main.zoom, k = Math.max(1, Math.min(3.5, 0.9 / z));
    Object.values(this.spotUI || {}).forEach((u) => { u.label.setScale(k); u.mark.setScale(k); });
    (this.geo || []).forEach((q) => q.t.setScale(k));
    (this.shops || []).forEach((q) => q.label.setScale(k));
    if (this.you) { this.you.setScale(Math.max(1, 0.9 / z)); this.you.setVisible(z < 0.9 || this.mapMode); if (this.you.visible) this.you.setPosition(this.player.x, this.player.y); }
  }

  zoomFor() { return Math.max(1.5, Math.min(2.5, this.scale.width / 520)); }

  // ---- 텍스처 ----
  makeTextures() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0x222222).fillRect(2, 0, 8, 2);
    g.fillStyle(0xf2c9a0).fillRect(2, 2, 8, 5);
    g.fillStyle(0x222222).fillRect(4, 4, 1, 1).fillRect(7, 4, 1, 1);
    g.fillStyle(0xe03c3c).fillRect(1, 7, 10, 6);
    g.fillStyle(0x334466).fillRect(2, 13, 3, 3).fillRect(7, 13, 3, 3);
    g.generateTexture('hero', 12, 16); g.clear();
    g.fillStyle(0x6b4a2b).fillRect(3, 8, 2, 6);
    g.fillStyle(0x2f8f3f).fillCircle(4, 5, 5);
    g.fillStyle(0x3fb050).fillCircle(3, 4, 3);
    g.generateTexture('tree', 9, 14); g.destroy();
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
      if (s.id === 'dazaifu') { s.placedOk = true; return; }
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
    const g = this.make.graphics({ add: false });
    const { COLS, ROWS, CELL } = this;
    g.fillStyle(0x7ec850).fillRect(0, 0, this.W, this.H);
    for (let i = 0; i < 2500; i++) g.fillStyle(0x6fb843).fillRect(Math.floor(this.rand() * this.W), Math.floor(this.rand() * this.H), 4, 2);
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
    // 오호리 공원: 연못 둘레 산책로와 가로수
    const PK = OSM.park;
    {
      const ring = pp(PK.ring);
      g.lineStyle(9, 0xe0d2a8, 1); g.strokePoints(ring, true, true);
      ring.forEach((q, i) => {
        if (i % 3 || (Math.abs(q.x - 880) < 95 && Math.abs(q.y - 954) < 75)) return;
        const d = Math.hypot(q.x - PK.cx, q.y - PK.cy) || 1, tx = q.x + (q.x - PK.cx) / d * 14, ty = q.y + (q.y - PK.cy) / d * 14;
        g.fillStyle(0x000000, 0.15).fillEllipse(tx, ty + 6, 14, 5);
        g.fillStyle(i % 2 ? 0x2f8f3f : 0x3fa04f).fillCircle(tx, ty, 7); g.fillStyle(0x6fcf6f, 0.5).fillCircle(tx - 2, ty - 2, 3);
      });
    }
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
    // 마리존 인공섬: 모래 둘레 + 잔디
    {
      const pts = pp(OSM.marizon.island), cx = 100, cy = 425;
      g.fillStyle(SAND, 1).fillPoints(pts.map((q) => ({ x: cx + (q.x - cx) * 1.06, y: cy + (q.y - cy) * 1.1 })), true);
      g.fillStyle(0x7ec850, 1).fillPoints(pts.map((q) => ({ x: cx + (q.x - cx) * 0.97, y: cy + (q.y - cy) * 0.96 })), true);
    }
    // 오호리의 섬들: 모래 둘레 + 잔디 + 나무, 가운데 섬에는 정자
    PK.islands.forEach((isl, k) => {
      const pts = pp(isl); let cx = 0, cy = 0; pts.forEach((q) => { cx += q.x / pts.length; cy += q.y / pts.length; });
      g.fillStyle(SAND, 1).fillPoints(pts.map((q) => ({ x: cx + (q.x - cx) * 1.2, y: cy + (q.y - cy) * 1.25 })), true);
      g.fillStyle(0x7ec850, 1).fillPoints(pts, true);
      [[-8, 2], [8, -3], [0, 6]].slice(0, k === 1 ? 2 : 3).forEach(([dx, dy], i) => { g.fillStyle(i % 2 ? 0x2f8f3f : 0x3fa04f).fillCircle(cx + dx * (k === 1 ? 2 : 1), cy + dy, 6); });
      if (k === 1) { g.fillStyle(0x8b5a2b).fillRect(cx - 3, cy - 2, 2, 9).fillRect(cx + 7, cy - 2, 2, 9); g.fillStyle(0xb4382e).fillTriangle(cx - 8, cy - 2, cx + 13, cy - 2, cx + 2, cy - 12); }
    });
    // 다리: 물 위 구간에 난간 → 상판 → 널빤지 순으로 (모든 다리의 난간을 먼저 그려 겹쳐도 깔끔함)
    const decks = OSM.decks.map(pp);
    g.lineStyle(OSM.widths[0] + 12, 0x5b4630, 1); decks.forEach((pts) => g.strokePoints(pts, false, false));
    g.lineStyle(OSM.widths[0] + 2, 0xcdb48a, 1); decks.forEach((pts) => g.strokePoints(pts, false, false));
    g.lineStyle(2, 0xa88f66, 1);
    decks.forEach((pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
        for (let t = 0; t < len; t += 7) { const x = a.x + (b.x - a.x) * t / len, y = a.y + (b.y - a.y) * t / len; g.lineBetween(x - nx * 11, y - ny * 11, x + nx * 11, y + ny * 11); }
      }
    });
    PK.bridges.concat([OSM.marizon.pier]).forEach(([ax, ay, bx, by]) => {
      g.lineStyle(18, 0x5b4630, 1).lineBetween(ax, ay, bx, by);
      g.lineStyle(13, 0xcdb48a, 1).lineBetween(ax, ay, bx, by);
      const len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
      g.lineStyle(2, 0xa88f66, 1);
      for (let t = 0; t < len; t += 6) { const x = ax + (bx - ax) * t / len, y = ay + (by - ay) * t / len; g.lineBetween(x - nx * 6, y - ny * 6, x + nx * 6, y + ny * 6); }
    });
    // 캔버스로 그려 가장자리를 안티앨리어싱(강·해안의 계단 모양 완화)하고, 지도 바탕만 부드럽게 확대. 캐릭터와 건물은 또렷하게 유지
    g.generateTexture('basemap', this.W, this.H); g.destroy();
    this.textures.get('basemap').setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.add.image(0, 0, 'basemap').setOrigin(0).setDepth(0);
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
      const lm = Landmarks.make(this, s);
      this.add.image(s.x, s.y + s.h / 2, lm.key).setOrigin(0.5, 1).setDepth(2);
      this.wall(s.x, s.y, s.w, s.h);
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
        const x = G.x0 + bx * G.bw + 73 + 92 * c, y = G.y0 + by * G.bh + 63 + 80 * r;
        if (x > this.W - 40 || y > this.H - 30) continue;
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
    this.shops = []; this.vacant = [];
    Object.keys(ADS).forEach((id, i) => {
      const s = SPOTS.find((q) => q.id === id); if (!s) return;
      let best = null, bd = 1e9;
      this.slots.forEach((q) => { if (q.taken) return; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < bd) { bd = d; best = q; } });
      if (!best) return;
      best.taken = true;
      const spr = this.add.image(best.x, best.y, Landmarks.shop(this, i)).setDepth(6);
      this.wall(best.x, best.y + 6, 56, 34);
      const label = this.add.text(best.x, best.y - 28, '', { fontFamily: FONT, fontSize: '10px', fontStyle: 'bold', color: '#fff', stroke: '#000', strokeThickness: 3, align: 'center' })
        .setOrigin(0.5, 1).setDepth(21).setResolution(2);
      this.shops.push({ id, x: best.x, y: best.y, spr, label });
    });
    // 나머지는 입점 가능한 빈 점포
    this.slots.forEach((q) => {
      if (q.taken) return;
      this.add.image(q.x, q.y, Landmarks.shop(this, 'vacant')).setDepth(3);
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
    (this.shops || []).forEach((q) => { const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, q.x, q.y); if (d < bd) { bd = d; best = q; } });
    return best;
  }
  getCoupon(shop) {
    if (Api.online) { // 서버가 발급 여부를 판단
      Api.issue(shop.id).then((isNew) => {
        if (isNew) { this.beep(659, 0.1); this.time.delayedCall(100, () => this.beep(988, 0.16)); this.refreshLabels(); }
        UI.openShop(shop, isNew);
      }).catch(() => UI.toast(UI.t('netFail')));
      return;
    }
    const isNew = Store.coupon(shop.id);
    if (isNew) { this.beep(659, 0.1); this.time.delayedCall(100, () => this.beep(988, 0.16)); this.refreshLabels(); }
    UI.openShop(shop, isNew);
  }

  drawGeoLabels() {
    const style = { fontFamily: FONT, fontSize: '13px', fontStyle: 'italic bold', color: '#fff', stroke: '#1d4f7a', strokeThickness: 3 };
    this.geo = [];
    const add = (x, y, names) => {
      const t = this.add.text(x, y, '', style).setOrigin(0.5).setDepth(6).setResolution(2);
      this.geo.push({ t, names });
    };
    const pond = { x: OSM.park.cx, y: OSM.park.cy + 76 }, sea = GEO.xy(33.6040, 130.3600);
    add(sea.x, sea.y, { ko: '하카타만', ja: '博多湾', en: 'Hakata Bay' });
    add(pond.x, pond.y, { ko: '오호리 연못', ja: '大濠公園の池', en: 'Ohori Pond' });
    const nk = GEO.xy(33.5880, 130.4040);
    add(nk.x - 40, nk.y, { ko: '나카강', ja: '那珂川', en: 'Naka River' });
    this.refreshLabels();
  }

  refreshLabels() {
    const l = Store.get().lang;
    SPOTS.forEach((s) => {
      const u = this.spotUI[s.id]; const got = Store.has(s.id);
      u.label.setText(got ? s.name[l] : '???').setColor(got ? '#ffe9a8' : '#ffffff');
      u.mark.setVisible(!got);
    });
    (this.shops || []).forEach((q) => q.label.setText((Store.hasCoupon(q.id) ? '✔ ' : '🎟 ') + ADS[q.id].sponsor[l]));
    (this.geo || []).forEach((q) => q.t.setText(q.names[l]));
  }

  drawTrees() {
    for (let i = 0; i < 900; i++) {
      const x = Math.floor(this.rand() * this.W), y = Math.floor(this.rand() * this.H);
      if (this.onRoad(x, y, 12, 14) || this.overlaps(x, y, 12, 14, 18) || this.isBld(x, y) || this.isBld(x - 8, y) || this.isBld(x + 8, y) || this.isBld(x, y + 8)) continue;
      this.add.image(x, y, 'tree').setDepth(3 + y / 10000);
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
    const s = SPOTS.find((q) => q.id === 'hakata');
    const p = this.freeSpot(s.x, s.y);
    this.player = this.physics.add.sprite(p.x, p.y, 'hero').setDepth(10);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(10, 8).setOffset(1, 8);
  }

  // ---- 동작 ----
  nearestSpot() {
    let best = null, bd = 70;
    SPOTS.forEach((s) => { // 건물 영역(위로 솟은 부분 포함) 가장자리까지의 거리
      const ex = (Landmarks.EXTRA[s.art || s.id] || 20) * 0.6;
      const dx = Math.max(Math.abs(this.player.x - s.x) - s.w / 2, 0), dy = Math.max(s.y - s.h / 2 - ex - this.player.y, this.player.y - (s.y + s.h / 2), 0);
      const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = s; } });
    return best;
  }

  interact() {
    if (this.mapMode) return;
    if (UI.isOpen()) { UI.closeModal(); return; }
    const sh = this.nearestShop();
    if (sh) { this.getCoupon(sh); return; }
    const s = this.nearestSpot();
    if (s) { this.discover(s); return; }
  }

  discover(s, real) {
    const isNew = real ? !Store.has(s.id) : Store.visit(s.id);
    const newReal = real ? Store.checkin(s.id) : false;
    if (real && this.mapMode) this.toggleMap();
    if (real) { const p = this.freeSpot(s.x, s.y); this.player.setPosition(p.x, p.y); }
    if (isNew) {
      let r = 40;
      this.time.addEvent({ delay: 50, repeat: 11, callback: () => { r += 22; this.erase(s.x, s.y, r); } });
      this.refreshLabels(); UI.refresh();
      this.beep(523, 0.1); this.time.delayedCall(110, () => this.beep(784, 0.18));
    }
    if (newReal && !isNew) { this.beep(523, 0.1); this.time.delayedCall(110, () => this.beep(784, 0.18)); }
    UI.openSpot(s, isNew, real);
  }

  beep(freq, dur) {
    if (!Store.get().sound) return;
    try {
      this.audio = this.audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = this.audio.createOscillator(), g = this.audio.createGain();
      o.type = 'square'; o.frequency.value = freq; g.gain.value = 0.05;
      o.connect(g); g.connect(this.audio.destination);
      o.start(); o.stop(this.audio.currentTime + dur);
    } catch (e) {}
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
    if (!UI.isOpen()) {
      vx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      vy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      if (!vx && !vy) { vx = INPUT.x; vy = INPUT.y; }
    }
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
    this.player.setVelocity(mx, my);
    if (vx) this.player.setFlipX(vx < 0);

    const s = this.nearestSpot();
    if (UI.isOpen()) UI.hint(null);
    else if (this.nearestShop()) UI.hint(UI.t('hintShop'));
    else if (s) UI.hint(Store.has(s.id) ? UI.t('hintRe') : UI.t('hint'));
    else UI.hint(null);
  }
}
