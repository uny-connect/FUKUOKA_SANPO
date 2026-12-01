// 랜드마크/가게 픽셀 아트. 이미지 파일 없이 코드로 그려서 텍스처로 만듭니다.
// 실제 건물의 특징(후쿠오카 타워의 삼각 거울, 다자이후의 도리이 등)을 단순화한 일러스트입니다.
window.Landmarks = (function () {
  // 건물 바닥(충돌 영역)의 아래쪽이 텍스처 맨 아래에 오도록 그립니다. extra = 충돌 영역보다 위로 솟는 높이
  const EXTRA = { hakata: 60, canal: 36, tenjin: 80, tower: 100, nakasu: 14, maizuru: 46, ohori: 26, dazaifu: 36, marina: 40, dome: 56, museum: 36, ruins: 24, stadium: 30, shrine: 40, civic: 64, hall: 36, porttower: 120, terminal: 66, cmuseum: 56 };

  const win = (g, x, y, w, h, cols, rows, gap, color = 0xfff6c8, a = 0.9) => {
    g.fillStyle(color, a);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.fillRect(x + c * (w + gap), y + r * (h + gap), w, h);
  };

  const archWin = (g, x, y, w, h, c) => { g.fillStyle(c).fillRect(x, y + w / 2, w, h - w / 2).fillCircle(x + w / 2, y + w / 2, w / 2); };

  // 신사 그림: 토리이만 (k = 크기 배율). 모든 좌표는 정수로 그려 가장자리가 깨끗하게 나온다.
  const torii = (g, W, H, k) => {
    const R = Math.round, cx = R(W / 2), ph = R(54 * k), pw = R(7 * k), sp = R(22 * k), yb = H - R(14 * k);
    g.fillStyle(0xe8d9a8).fillRect(0, yb, W, R(14 * k));
    g.fillStyle(0xd4c48e).fillRect(cx - R(7 * k), yb, R(14 * k), R(14 * k));
    [-1, 1].forEach((sg) => {
      const lx = cx + sg * R(34 * k);
      g.fillStyle(0xaab0a8).fillRect(lx - R(5 * k), yb - R(4 * k), R(10 * k), R(4 * k)).fillRect(lx - R(2 * k), yb - R(16 * k), R(4 * k), R(12 * k)).fillRect(lx - R(6 * k), yb - R(24 * k), R(12 * k), R(8 * k));
      g.fillStyle(0x8d948b).fillRect(lx - R(8 * k), yb - R(28 * k), R(16 * k), R(4 * k));
      g.fillStyle(0xffe08a).fillRect(lx - R(3 * k), yb - R(22 * k), R(6 * k), R(4 * k));
    });
    g.fillStyle(0xd9423a).fillRect(cx - sp - R(pw / 2), yb - ph, pw, ph).fillRect(cx + sp - R(pw / 2), yb - ph, pw, ph);
    g.fillRect(cx - sp - R(5 * k), yb - R(ph * 0.62), 2 * sp + R(10 * k), R(4 * k));
    g.fillRect(cx - sp - R(10 * k), yb - ph - R(2 * k), 2 * sp + R(20 * k), R(6 * k));
    g.fillStyle(0x222222).fillRect(cx - sp - R(14 * k), yb - ph - R(8 * k), 2 * sp + R(28 * k), R(6 * k));
    g.fillRect(cx - sp - R(16 * k), yb - ph - R(11 * k), R(6 * k), R(4 * k)).fillRect(cx + sp + R(10 * k), yb - ph - R(11 * k), R(6 * k), R(4 * k));
    g.fillRect(cx - R(3 * k), yb - ph - R(2 * k), R(6 * k), R(R(ph * 0.38) - R(2 * k)));
  };

  const ART = {
    // 하카타역: 유리 파사드와 가운데 시계탑
    hakata(g, W, H) {
      // 광장 바닥과 계단
      g.fillStyle(0xcfc7b8).fillRect(0, H - 10, W, 10);
      g.fillStyle(0xb9b09f); for (let i = 0; i < 6; i++) g.fillRect(W / 2 - 24 + i * 8, H - 10, 1, 10);
      // 본관: 크림색 벽 + 큰 유리 커튼월
      g.fillStyle(0xe8dcc6).fillRect(0, H - 84, W, 74);
      g.fillStyle(0xd8c9a8).fillRect(0, H - 84, 18, 74).fillRect(W - 18, H - 84, 18, 74);
      g.fillStyle(0x7fb4d6).fillRect(22, H - 76, W - 44, 52);
      g.fillStyle(0xffffff, 0.45); for (let x = 28; x < W - 24; x += 12) g.fillRect(x, H - 76, 2, 52);
      g.lineStyle(1, 0xffffff, 0.4); for (let y = H - 66; y < H - 26; y += 12) g.lineBetween(22, y, W - 22, y);
      // 갈색 지붕 띠와 붉은 간판
      g.fillStyle(0xb5683a).fillRect(0, H - 92, W, 8);
      g.fillStyle(0x8f4f2a).fillRect(0, H - 86, W, 2);
      g.fillStyle(0xd8483a).fillRect(W / 2 - 30, H - 22, 60, 8);
      // 가운데 시계탑
      g.fillStyle(0xf3ead8).fillRect(W / 2 - 18, H - 132, 36, 42);
      g.fillStyle(0x5f7f9f).fillTriangle(W / 2 - 22, H - 132, W / 2 + 22, H - 132, W / 2, H - 150);
      g.fillStyle(0xffffff).fillCircle(W / 2, H - 114, 11);
      g.lineStyle(2, 0x333333).strokeCircle(W / 2, H - 114, 11).lineBetween(W / 2, H - 114, W / 2, H - 122).lineBetween(W / 2, H - 114, W / 2 + 6, H - 114);
      // 출입구
      archWin(g, W / 2 - 14, H - 40, 28, 30, 0x3a2a20);
    },
    // 캐널시티 하카타: 가운데 운하 광장을 감싸는 곡선 건물 — 왼쪽 크림색 상가, 오른쪽 높은 유리 건물
    canal(g, W, H) {
      // 바닥 광장
      g.fillStyle(0xe8d9b8).fillRect(0, H - 22, W, 22);
      // 왼쪽 건물: 크림색 + 갈색 지붕 띠 + 주황 차양
      g.fillStyle(0xf0dcc0).fillRect(0, H - 82, W * 0.5, 60);
      g.fillStyle(0xffffff, 0.25).fillEllipse(W * 0.12, H - 52, W * 0.3, 70);
      g.fillStyle(0xb5683a).fillRect(0, H - 90, W * 0.5, 9);
      g.fillStyle(0xd98a50).fillRect(0, H - 82, W * 0.5, 3);
      for (let i = 0; i < 4; i++) g.fillStyle(i % 2 ? 0xffffff : 0xe8863a).fillRect(4 + i * 15, H - 54, 15, 8);
      win(g, 6, H - 74, 8, 8, 4, 2, 7, 0xfff0b0);
      for (let i = 0; i < 3; i++) archWin(g, 6 + i * 20, H - 42, 10, 20, 0x8a6a4a);
      // 오른쪽 건물: 높은 유리 타워 + 분홍 윗면
      g.fillStyle(0xf6efe6).fillRect(W * 0.54, H - 112, W * 0.46, 90);
      g.fillStyle(0x7fb4d6).fillRect(W * 0.58, H - 104, W * 0.38, 76);
      g.fillStyle(0xffffff, 0.4); for (let x = W * 0.64; x < W * 0.94; x += 10) g.fillRect(x, H - 104, 2, 76);
      g.lineStyle(1, 0xffffff, 0.4); for (let y = H - 98; y < H - 30; y += 10) g.lineBetween(W * 0.58, y, W * 0.96, y);
      g.fillStyle(0xe69aa0).fillRect(W * 0.54, H - 118, W * 0.46, 8);
      g.fillStyle(0xd8483a).fillRect(W * 0.72, H - 124, 3, 7);
      // 가운데 운하와 분수
      g.fillStyle(0x3c78c4).fillEllipse(W * 0.5, H - 11, W * 0.62, 20);
      g.fillStyle(0x6ec6f0).fillEllipse(W * 0.5, H - 11, W * 0.56, 15);
      g.fillStyle(0xffffff, 0.9);
      for (let i = -2; i <= 2; i++) g.fillRect(W * 0.5 + i * 7 - 1, H - 38 + Math.abs(i) * 6, 3, 26 - Math.abs(i) * 6);
      g.fillStyle(0xcdb48a).fillRect(W * 0.5 - 4, H - 20, 8, 18);
    },
    // 텐진: 서로 떨어져 선 쇼핑 빌딩 세 동 (베이지 백화점 / 분홍 쇼핑몰 / 유리 타워)
    tenjin(g, W, H) {
      const bw = Math.floor((W - 16) / 3), xs = [0, bw + 8, 2 * (bw + 8)], ground = 10;
      g.fillStyle(0xcfc7b8).fillRect(0, H - ground, W, ground);
      // 1) 베이지 백화점
      let x = xs[0], h = 112;
      g.fillStyle(0xe8d4b0).fillRect(x, H - ground - h, bw, h);
      g.fillStyle(0xb99a6a).fillRect(x - 2, H - ground - h - 4, bw + 4, 5);
      win(g, x + 5, H - ground - h + 10, 7, 8, 3, 6, 4, 0xfff0b0);
      g.fillStyle(0xd9423a).fillRect(x + bw - 7, H - ground - h - 12, 6, 12);
      // 2) 분홍 쇼핑몰
      x = xs[1]; h = 92;
      g.fillStyle(0xf4dce2).fillRect(x, H - ground - h, bw, h);
      g.fillStyle(0xffffff).fillRect(x - 2, H - ground - h - 4, bw + 4, 6);
      g.fillStyle(0x5a8fc4).fillRect(x + 3, H - ground - h + 8, bw - 6, 9);
      g.fillStyle(0xc7849a); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.fillRect(x + 5 + c * 10, H - ground - h + 24 + r * 14, 7, 8);
      // 3) 높은 유리 타워
      x = xs[2]; h = 138;
      g.fillStyle(0x6fa3cf).fillRect(x, H - ground - h, bw, h);
      g.fillStyle(0xffffff, 0.4); for (let c = x + 5; c < x + bw - 2; c += 7) g.fillRect(c, H - ground - h, 2, h);
      g.fillStyle(0xe8ecee).fillRect(x - 1, H - ground - h - 4, bw + 2, 5);
      g.fillStyle(0xdddddd).fillRect(x + (bw >> 1), H - ground - h - 16, 2, 12);
      g.fillStyle(0xff4b4b).fillCircle(x + (bw >> 1) + 1, H - ground - h - 17, 2);
      // 각 건물 1층 차양 (건물마다 한 줄)
      const cols = [[0xe8503a, 0xffffff], [0x3c78c4, 0xffffff], [0x4aa04a, 0xffffff]];
      for (let i = 0; i < 3; i++) for (let k = 0; k < bw; k += 6) g.fillStyle(cols[i][(k / 6) % 2]).fillRect(xs[i] + k, H - ground - 9, Math.min(6, bw - k), 8);
    },
    // 후쿠오카 타워: 삼각 프리즘 모양의 거울 타워
    tower(g, W, H) {
      const cx = W / 2, y0 = H - 30, y1 = H - 176;
      // 낮은 받침 건물
      g.fillStyle(0xe4e8ec).fillRect(cx - 52, H - 28, 104, 28);
      g.fillStyle(0xaab5bd).fillRect(cx - 52, H - 28, 104, 5);
      g.fillStyle(0x7fb4d6); for (let i = 0; i < 7; i++) g.fillRect(cx - 46 + i * 14, H - 20, 9, 10);
      // 삼각 기둥 몸체: 왼쪽 밝은 면 / 오른쪽 어두운 면
      g.fillStyle(0xaedcf4).fillPoints([{ x: cx - 24, y: y0 }, { x: cx, y: y0 }, { x: cx, y: y1 }, { x: cx - 7, y: y1 }], true);
      g.fillStyle(0x6ea8cc).fillPoints([{ x: cx, y: y0 }, { x: cx + 24, y: y0 }, { x: cx + 7, y: y1 }, { x: cx, y: y1 }], true);
      g.fillStyle(0xffffff, 0.35).fillPoints([{ x: cx - 14, y: y0 }, { x: cx - 8, y: y0 }, { x: cx - 3, y: y1 }, { x: cx - 5, y: y1 }], true);
      g.lineStyle(1, 0xffffff, 0.45); for (let k = 1; k < 12; k++) { const y = y0 + (y1 - y0) * k / 12, hw = 24 - 17 * k / 12; g.lineBetween(cx - hw, y, cx + hw, y); }
      // 전망대 띠와 안테나
      g.fillStyle(0x4f7fa6).fillRect(cx - 10, y1 - 12, 20, 12);
      g.fillStyle(0xcfe8f7).fillRect(cx - 8, y1 - 9, 16, 4);
      g.fillStyle(0xe8ecee).fillRect(cx - 4, y1 - 22, 8, 10);
      g.lineStyle(2, 0xdddddd).lineBetween(cx, y1 - 22, cx, y1 - 44);
      g.fillStyle(0xff4b4b).fillCircle(cx, y1 - 45, 2);
    },
    // 나카스 포장마차: 붉은 천막과 등롱
    nakasu(g, W, H) {
      // 등롱 줄
      g.lineStyle(1, 0x5a4a3a).lineBetween(0, H - 74, W, H - 70);
      for (let i = 0; i < 6; i++) { const x = 6 + i * ((W - 12) / 5), y = H - 73 + i * 0.8; g.fillStyle(0xff3b30).fillEllipse(x, y + 4, 8, 10); g.fillStyle(0xffd84a).fillRect(x - 3, y, 6, 1); }
      // 포장마차 세 칸
      for (let i = 0; i < 3; i++) {
        const x = 2 + i * ((W - 4) / 3), w = (W - 4) / 3 - 3;
        g.fillStyle(0x6b4a2b).fillRect(x, H - 34, w, 34);
        g.fillStyle(0xfff0c8).fillRect(x + 2, H - 56, w - 4, 24);
        g.fillStyle(0xd9423a).fillRect(x - 1, H - 60, w + 2, 8);
        g.fillStyle(0xffffff).fillRect(x + 2, H - 52, 5, 16).fillRect(x + w - 8, H - 52, 5, 16);
        g.fillStyle(0xd9423a).fillRect(x + w / 2 - 3, H - 52, 6, 16);
        g.fillStyle(0xc9a56a).fillRect(x, H - 24, w, 6);
        g.fillStyle(0x4a3220).fillCircle(x + 5, H - 8, 4).fillCircle(x + w - 5, H - 8, 4);
        g.fillStyle(0xffffff, 0.7).fillCircle(x + w / 2, H - 66 - (i % 2) * 3, 3);
      }
    },
    // 마이즈루 공원(후쿠오카 성터): 돌담과 성루
    maizuru(g, W, H) {
      g.fillStyle(0x8d8d8d).fillRect(0, H - 50, W, 50);
      g.fillStyle(0x6f6f6f);
      for (let y = H - 48; y < H; y += 10) for (let x = (y % 20 ? 0 : 8); x < W; x += 16) g.fillRect(x, y, 14, 1).fillRect(x, y, 1, 9);
      g.fillStyle(0xf4f1e8).fillRect(W / 2 - 24, H - 90, 48, 42);
      g.fillStyle(0x3d3d4a).fillTriangle(W / 2 - 32, H - 88, W / 2 + 32, H - 88, W / 2, H - 112);
      g.fillStyle(0xf4f1e8).fillRect(W / 2 - 14, H - 112, 28, 22);
      g.fillStyle(0x3d3d4a).fillTriangle(W / 2 - 20, H - 110, W / 2 + 20, H - 110, W / 2, H - 134);
      g.fillStyle(0xf2a0c0); for (let i = 0; i < 5; i++) g.fillCircle(10 + i * 22, H - 56, 7);
    },
    // 오호리 공원: 공원 입구 — 돌기둥 문, 안내 간판, 은행나무, 벤치
    ohori(g, W, H) {
      g.fillStyle(0x7ec850).fillRect(0, H - 44, W, 44);
      g.fillStyle(0xe0d2a8).fillRect(W * 0.18, H - 24, W * 0.64, 14);
      g.fillStyle(0xb9b3a6).fillRect(W * 0.3, H - 66, 12, 46).fillRect(W * 0.3 + 52, H - 66, 12, 46);
      g.fillStyle(0x8f897c).fillRect(W * 0.3 - 4, H - 70, 72, 8);
      g.fillStyle(0xfdfcf4).fillRect(W * 0.3 + 14, H - 62, 36, 14); g.fillStyle(0x2f6f9f).fillRect(W * 0.3 + 18, H - 58, 28, 3).fillRect(W * 0.3 + 18, H - 53, 20, 3);
      g.fillStyle(0x6b4a2b).fillRect(W * 0.08 - 2, H - 40, 5, 26).fillRect(W * 0.92 - 2, H - 40, 5, 26);
      g.fillStyle(0xe8c630).fillCircle(W * 0.08, H - 52, 17).fillCircle(W * 0.92, H - 50, 15);
      g.fillStyle(0xf5de6a, 0.7).fillCircle(W * 0.08 - 4, H - 56, 7).fillCircle(W * 0.92 - 4, H - 54, 6);
      g.fillStyle(0x8b5a2b).fillRect(W * 0.62, H - 20, 26, 4).fillRect(W * 0.62 + 2, H - 16, 3, 6).fillRect(W * 0.62 + 21, H - 16, 3, 6);
    },
    // 다자이후 텐만구: 도리이
    dazaifu(g, W, H) { torii(g, W, H, 1.5); },

    // 마리존: 마리나의 흰 건물과 요트 돛
    marina(g, W, H) {
      const bx = 6, bw = W - 36, c = bx + (bw >> 1); // 건물 가로 범위와 중심
      // 바다 + 모래 섬
      g.fillStyle(0x4a90c8).fillRect(0, H - 24, W, 24);
      g.fillStyle(0xffffff, 0.6).fillRect(4, H - 14, 20, 2).fillRect(W - 34, H - 8, 24, 2);
      g.fillStyle(0xf0e0a8).fillEllipse(c, H - 26, bw + 24, 16);
      // 건물 몸체: 크림색 + 붉은 지붕띠 + 가운데 박공
      g.fillStyle(0xf5e8cc).fillRect(bx, H - 66, bw, 38);
      g.fillStyle(0xd8c7a0).fillRect(bx, H - 32, bw, 4);
      g.fillStyle(0xc8503a).fillRect(bx - 3, H - 74, bw + 6, 9);
      g.fillStyle(0xc8503a).fillTriangle(c - 24, H - 74, c + 24, H - 74, c, H - 92);
      g.fillStyle(0xf5e8cc).fillTriangle(c - 16, H - 74, c + 16, H - 74, c, H - 86);
      // 창문 4개(좌우 2개씩)와 가운데 문: 서로 겹치지 않게
      [c - 32, c - 20, c + 12, c + 24].forEach((x) => archWin(g, x, H - 58, 8, 20, 0x4a7fb5));
      g.fillStyle(0x4a3220).fillRect(c - 6, H - 46, 12, 18);
      // 건물 앞 나무 데크와 왼쪽 부두(문 앞과 분리)
      g.fillStyle(0xbf9360).fillRect(bx, H - 28, bw, 3);
      g.fillStyle(0x9a7040).fillRect(bx + 4, H - 25, 12, 25);
      g.fillStyle(0xbf9360); for (let y = H - 23; y < H; y += 5) g.fillRect(bx + 4, y, 12, 1);
      // 작은 탑
      g.fillStyle(0xf5e8cc).fillRect(W - 28, H - 90, 14, 62);
      g.fillStyle(0xc8503a).fillTriangle(W - 32, H - 90, W - 10, H - 90, W - 21, H - 108);
      g.fillStyle(0x4a7fb5).fillRect(W - 25, H - 82, 8, 10);
      // 작은 배
      g.fillStyle(0xffffff).fillRect(W - 24, H - 12, 18, 5).fillTriangle(W - 15, H - 12, W - 15, H - 26, W - 6, H - 12);
    },
    // 호크스 타운: 둥근 돔 구장
    dome(g, W, H) {
      // 흰 돔 지붕(가운데 틈) 위에 크림색 아치창 건물
      g.fillStyle(0xe9e6dc).fillEllipse(W / 2, H - 46, W - 4, 88);
      g.fillStyle(0xfbfaf6).fillEllipse(W / 2, H - 52, W - 22, 70);
      g.fillStyle(0xc8cdd0).fillRect(W / 2 - 1, H - 92, 2, 46);
      g.fillStyle(0x000000, 0.1).fillEllipse(W / 2 + 22, H - 56, W * 0.34, 38);
      g.fillStyle(0xe8dcb8).fillRect(0, H - 46, W, 46);
      g.fillStyle(0xd9b45a).fillRect(0, H - 48, W, 6);
      g.fillStyle(0xc9bd98).fillRect(0, H - 8, W, 8);
      for (let x = 8; x < W - 10; x += 12) archWin(g, x, H - 36, 7, 24, 0x8a7a5a);
      g.fillStyle(0xd8483a).fillRect(W / 2 - 1, H - 100, 2, 8).fillRect(W / 2 + 1, H - 100, 7, 4);
    },
    // 박물관/미술관: 기둥과 삼각 지붕 (건물 색은 명소마다 다름)
    museum(g, W, H, s) {
      const c = s.color;
      g.fillStyle(c).fillRect(0, H - 52, W, 52);
      g.fillStyle(0xf4f1e8).fillTriangle(6, H - 52, W - 6, H - 52, W / 2, H - 82);
      g.fillStyle(0xe6e1d2).fillRect(8, H - 52, W - 16, 6);
      for (let i = 0; i < 5; i++) g.fillStyle(0xf8f6ee).fillRect(14 + i * ((W - 36) / 4), H - 46, 8, 40);
      g.fillStyle(0x4a3220).fillRect(W / 2 - 9, H - 30, 18, 30);
      g.fillStyle(0x000000, 0.12).fillRect(0, H - 6, W, 6);
    },

    // 후쿠오카시 박물관: 가운데 아치 문이 있는 긴 신고전 건물과 앞쪽 연못·분수
    cmuseum(g, W, H) {
      g.fillStyle(0xe9dcc0).fillRect(0, H - 74, W, 46);
      g.fillStyle(0x8aa0a0).fillRect(0, H - 82, W, 10);
      g.fillStyle(0xf3ead2).fillRect(W / 2 - 26, H - 90, 52, 22);
      g.fillStyle(0x8aa0a0).fillTriangle(W / 2 - 32, H - 90, W / 2 + 32, H - 90, W / 2, H - 106);
      archWin(g, W / 2 - 14, H - 72, 28, 44, 0x4a3a2a);
      g.fillStyle(0xf8f4e4); for (let i = 0; i < 5; i++) { g.fillRect(6 + i * 8, H - 66, 3, 38); g.fillRect(W - 9 - i * 8, H - 66, 3, 38); }
      g.fillStyle(0x7fa4c4); [[10, 0], [28, 0]].forEach(([x]) => { g.fillRect(x + 22, H - 60, 6, 10); g.fillRect(W - 28 - x - 6 + 6, H - 60, 6, 10); });
      g.fillStyle(0xd8c9a0).fillRect(0, H - 28, W, 4);
      // 연못과 분수
      g.fillStyle(0xcfe8f7).fillEllipse(W / 2, H - 12, W - 24, 22);
      g.fillStyle(0x6fb5e0).fillEllipse(W / 2, H - 12, W - 34, 16);
      g.fillStyle(0xffffff, 0.9).fillRect(W / 2 - 1, H - 26, 2, 12).fillCircle(W / 2, H - 27, 3);
      g.fillStyle(0xffffff, 0.6).fillRect(W / 2 - 8, H - 22, 3, 6).fillRect(W / 2 + 5, H - 22, 3, 6);
    },
    // 고로칸 유적: 주춧돌과 기둥만 남은 터
    ruins(g, W, H) {
      g.fillStyle(0xd8c9a0).fillRect(0, H - 40, W, 40);
      g.fillStyle(0x9a9a8a);
      for (let i = 0; i < 5; i++) g.fillRect(10 + i * ((W - 30) / 4), H - 30, 14, 12);
      g.fillStyle(0xb8b8a6);
      for (let i = 0; i < 3; i++) g.fillRect(24 + i * ((W - 60) / 2), H - 56 + (i % 2) * 6, 8, 30 - (i % 2) * 6);
      g.fillStyle(0x7a7a6a).fillRect(0, H - 8, W, 4);
    },
    // 헤이와다이 육상경기장: 타원 트랙과 관중석
    stadium(g, W, H) {
      g.fillStyle(0xd8d4c8).fillRect(0, H - 36, W, 36);
      g.fillStyle(0xc65a3a).fillEllipse(W / 2, H - 22, W - 6, 50);
      g.fillStyle(0x6fb36a).fillEllipse(W / 2, H - 22, W - 36, 28);
      g.fillStyle(0xffffff, 0.8).fillRect(W / 2 - 18, H - 24, 36, 2);
      g.fillStyle(0xaab5bd).fillRect(0, H - 52, W, 8);
      for (let x = 6; x < W - 6; x += 12) g.fillStyle(0x8a96a0).fillRect(x, H - 52, 3, 8);
    },
    // 구시다 신사: 도리이
    shrine(g, W, H) { torii(g, W, H, 1); },
    // 시청: 층층이 이어진 사무 건물
    civic(g, W, H, s) {
      g.fillStyle(0xcfd6dc).fillRect(0, H - 40, W, 40);
      g.fillStyle(s.color).fillRect(W * 0.2, H - 128, W * 0.6, 100);
      g.fillStyle(0x000000, 0.14).fillRect(W * 0.2, H - 128, W * 0.6, 8);
      win(g, W * 0.2 + 8, H - 118, 9, 9, 5, 7, 4, 0xe6f4ff, 0.85);
      g.fillStyle(0x4a3220).fillRect(W / 2 - 10, H - 28, 20, 28);
    },
    // 마린메세: 파도 모양 지붕의 대형 홀
    hall(g, W, H, s) {
      g.fillStyle(0xe8ecee).fillRect(0, H - 36, W, 36);
      g.fillStyle(s.color).fillEllipse(W * 0.3, H - 38, W * 0.7, 38).fillEllipse(W * 0.72, H - 34, W * 0.6, 30);
      g.fillStyle(0xffffff, 0.35).fillEllipse(W * 0.3, H - 46, W * 0.4, 10);
      g.fillStyle(0x4a3220).fillRect(W / 2 - 10, H - 24, 20, 24);
    },
    // 하카타 포트타워: 붉은 철골 전망탑
    porttower(g, W, H) {
      g.fillStyle(0xcfd6dc).fillRect(W / 2 - 40, H - 22, 80, 22);
      g.fillStyle(0xd8483a).fillTriangle(W / 2 - 22, H - 22, W / 2 + 22, H - 22, W / 2, H - 150);
      g.fillStyle(0xf4f1e8).fillTriangle(W / 2 - 10, H - 22, W / 2 + 10, H - 22, W / 2, H - 120);
      g.lineStyle(2, 0xffffff).lineBetween(W / 2 - 16, H - 50, W / 2 + 16, H - 50).lineBetween(W / 2 - 11, H - 80, W / 2 + 11, H - 80);
      g.fillStyle(0xe6e1d2).fillRect(W / 2 - 14, H - 112, 28, 10);
      g.lineStyle(2, 0xdddddd).lineBetween(W / 2, H - 150, W / 2, H - 168);
    },
    // 후쿠오카 공항: 긴 터미널과 비행기
    // 공항: 뒤쪽에 작은 터미널과 관제탑, 앞쪽에 큼직한 여객기
    terminal(g, W, H) {
      g.fillStyle(0xaab3bc).fillRect(0, H - 42, W, 42);
      g.fillStyle(0xffffff, 0.7); for (let x = 6; x < W - 10; x += 22) g.fillRect(x, H - 24, 12, 2);
      // 터미널
      g.fillStyle(0xe8ecee).fillRect(0, H - 92, W - 36, 50);
      g.fillStyle(0x7fb4d6).fillRect(6, H - 84, W - 48, 20);
      for (let x = 12; x < W - 44; x += 14) g.fillStyle(0xffffff, 0.45).fillRect(x, H - 84, 2, 20);
      g.fillStyle(0x3c78c4).fillRect(0, H - 96, W - 36, 6);
      // 관제탑
      g.fillStyle(0xd9dde0).fillRect(W - 28, H - 120, 10, 78);
      g.fillStyle(0x3c78c4).fillRect(W - 36, H - 134, 26, 16);
      g.fillStyle(0xbfe3f5).fillRect(W - 33, H - 131, 20, 8);
      g.fillStyle(0xd8483a).fillRect(W - 25, H - 140, 4, 6);
      // 여객기 그림자
      g.fillStyle(0x000000, 0.18).fillEllipse(80, H - 6, 130, 8);
      // 날개(먼 쪽)
      g.fillStyle(0xc4ccd4).fillTriangle(86, H - 24, 108, H - 24, 74, H - 40);
      // 동체
      g.fillStyle(0xffffff).fillEllipse(80, H - 22, 142, 22);
      g.fillStyle(0xffffff).fillTriangle(16, H - 24, 20, H - 12, 46, H - 20);
      g.fillStyle(0x3c78c4).fillRect(18, H - 18, 120, 3);
      // 꼬리 날개
      g.fillStyle(0x3c78c4).fillTriangle(6, H - 22, 4, H - 62, 36, H - 26);
      g.fillStyle(0xd8483a).fillTriangle(6, H - 36, 5, H - 56, 20, H - 34);
      g.fillStyle(0xe6ebef).fillTriangle(10, H - 24, 2, H - 34, 30, H - 26);
      // 창문 + 조종석
      g.fillStyle(0x4a7fb5); for (let x = 36; x < 128; x += 8) g.fillRect(x, H - 27, 4, 4);
      g.fillStyle(0x2f4f78).fillRect(134, H - 28, 8, 5);
      // 가까운 쪽 날개 + 엔진
      g.fillStyle(0xdfe5ea).fillPoints([{ x: 92, y: H - 18 }, { x: 118, y: H - 18 }, { x: 78, y: H - 2 }, { x: 56, y: H - 2 }], true);
      g.lineStyle(1, 0x8a96a2).strokePoints([{ x: 92, y: H - 18 }, { x: 118, y: H - 18 }, { x: 78, y: H - 2 }, { x: 56, y: H - 2 }], true);
      g.fillStyle(0x8a96a2).fillEllipse(94, H - 7, 18, 9);
      g.fillStyle(0x4a5460).fillEllipse(103, H - 7, 4, 7);
    },

  };

  // spot 하나의 텍스처를 만들고 {key, h}를 돌려줌
  function make(scene, s) {
    const art = s.art || s.id, key = 'lm_' + s.id, extra = EXTRA[art] || 20, W = s.w, H = s.h + extra;
    let visible = H;
    if (!scene.textures.exists(key)) {
      const g = roundGfx(scene.make.graphics({ add: false }));
      (ART[art] || ART.hakata)(g, W, H, s);
      g.generateTexture(key, W, H); g.destroy();
      visible = H - crisp(scene, key); // 위쪽 빈 줄을 뺀 실제 그림 높이
    } else visible = scene.registry.get('lmh_' + key) || H;
    scene.registry.set('lmh_' + key, visible);
    return { key, h: visible };
  }

  // Graphics의 좌표 인자를 모두 정수로 반올림 (소수 좌표가 흐린 가장자리를 만드는 것을 방지)
  function roundGfx(g) {
    const r = (v) => (typeof v === 'number' ? Math.round(v) : v);
    ['fillRect', 'fillTriangle', 'fillEllipse', 'fillCircle', 'lineBetween', 'strokeCircle'].forEach((m) => {
      const f = g[m].bind(g); g[m] = (...a) => { f(...a.map(r)); return g; };
    });
    const fp = g.fillPoints.bind(g);
    g.fillPoints = (pts, ...rest) => { fp(pts.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })), ...rest); return g; };
    return g;
  }
  // 반투명 가장자리 픽셀을 완전 불투명/투명으로 (도트 느낌의 또렷한 윤곽)
  function crisp(scene, key) {
    try {
      const tex = scene.textures.get(key), cv = tex.getSourceImage(), ctx = cv.getContext('2d');
      const im = ctx.getImageData(0, 0, cv.width, cv.height), d = im.data;
      for (let i = 3; i < d.length; i += 4) { const a = d[i]; if (a > 0 && a < 255) d[i] = a < 110 ? 0 : 255; }
      ctx.putImageData(im, 0, 0);
      if (tex.source && tex.source[0] && tex.source[0].update) tex.source[0].update();
      for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 0) return y; // 처음으로 그림이 나오는 줄
    } catch (e) {}
    return 0;
  }

  // 모든 가게는 같은 크기(64x48)의 작은 점포. 차양 색만 다름
  const AWNING = [0xd9423a, 0x2f8f6a, 0x3c78c4, 0xe8863a, 0x8f5bb5];
  function shop(scene, i) {
    const vacant = i === 'vacant', col = vacant ? 0x9a9aa6 : AWNING[i % AWNING.length];
    const key = vacant ? 'shop_vacant' : 'shop_' + (i % AWNING.length);
    if (!scene.textures.exists(key)) {
      const g = roundGfx(scene.make.graphics({ add: false }));
      g.fillStyle(vacant ? 0xdcdcdc : 0xf3e6c8).fillRect(2, 14, 60, 34);
      g.fillStyle(0xcdbb96).fillRect(2, 14, 60, 3);
      for (let k = 0; k < 6; k++) g.fillStyle(k % 2 ? 0xffffff : col).fillRect(2 + k * 10, 4, 10, 14);
      g.fillStyle(col).fillRect(0, 2, 64, 3);
      g.fillStyle(0x8fd0f0).fillRect(8, 24, 18, 14);
      g.fillStyle(0x4a3220).fillRect(36, 24, 16, 24);
      g.fillStyle(0xffd84a).fillCircle(48, 36, 1.5);
      g.generateTexture(key, 64, 48); g.destroy();
      crisp(scene, key);
    }
    return key;
  }

  return { make, shop, EXTRA };
})();
