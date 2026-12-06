// 랜드마크/가게 픽셀 아트. 이미지 파일 없이 코드로 그려서 텍스처로 만듭니다.
// 실제 건물의 특징(후쿠오카 타워의 삼각 거울, 다자이후의 도리이 등)을 단순화한 일러스트입니다.
window.Landmarks = (function () {
  // 건물 바닥(충돌 영역)의 아래쪽이 텍스처 맨 아래에 오도록 그립니다. extra = 충돌 영역보다 위로 솟는 높이
  const EXTRA = { hakata: 28, canal: 60, tenjin: 80, tower: 100, nakasu: 14, maizuru: 46, ohori: 26, dazaifu: 60, marina: 40, dome: 56, museum: 36, ruins: 24, stadium: 30, shrine: 40, civic: 64, hall: 36, porttower: 120, terminal: 66, cmuseum: 56, akarenga: 60, riverain: 70, pagoda: 84, zoo: 48, library: 40 };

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
    // 하카타역(사진 참고): 흰 세로 루버 외벽의 긴 건물, 어두운 금속 지붕, 가운데 유리면과 검은 기둥, 오른쪽 앞의 곡선 철골 캐노피, 양끝의 붉은 현수막
    hakata(g, W, H) {
      const R = Math.round, base = H - 10, top = base - 74;
      // 광장과 횡단보도
      g.fillStyle(0xd6d2c8).fillRect(0, base, W, 10);
      g.fillStyle(0xffffff); for (let x = 4; x < W - 6; x += 10) g.fillRect(x, base + 4, 6, 3);
      // 본관: 흰 세로 루버(줄무늬)
      g.fillStyle(0xe6e8ec).fillRect(0, top, W, 74);
      g.fillStyle(0xb4bac4); for (let x = 1; x < W; x += 3) g.fillRect(x, top, 1, 74);
      g.fillStyle(0xf4f6f8); for (let x = 2; x < W; x += 6) g.fillRect(x, top, 1, 74);
      // 지붕: 어두운 금속 띠가 양쪽으로 살짝 튀어나옴
      g.fillStyle(0x4a4f58).fillRect(-2, top - 6, W + 4, 6); g.fillStyle(0x7c828c).fillRect(-2, top - 6, W + 4, 1); g.fillStyle(0xcfd4da).fillRect(0, top, W, 2);
      // 가운데 유리면(푸른 커튼월)과 검은 기둥
      const gx = R(W * 0.36), gw = R(W * 0.26);
      g.fillStyle(0x4a7aa8).fillRect(gx, top + 8, gw, 44); g.fillStyle(0xffffff, 0.35);
      for (let x = gx + 5; x < gx + gw; x += 7) g.fillRect(x, top + 8, 1, 44); for (let y = top + 18; y < top + 52; y += 9) g.fillRect(gx, y, gw, 1);

      // 왼쪽 푸른 유리 띠와 오른쪽 가로 유리 띠
      g.fillStyle(0x6a98c0).fillRect(R(W * 0.12), top + 14, R(W * 0.16), 30); g.fillStyle(0xffffff, 0.3); for (let x = R(W * 0.12) + 4; x < R(W * 0.28); x += 6) g.fillRect(x, top + 14, 1, 30);
      g.fillStyle(0x5a8cba).fillRect(R(W * 0.66), top + 12, R(W * 0.3), 12); g.fillStyle(0xffffff, 0.3).fillRect(R(W * 0.66), top + 17, R(W * 0.3), 1);
      // 붉은 간판·현수막 (양끝)
      [[3, 0xd8483a], [W - 9, 0xd8483a]].forEach(([x, c]) => { g.fillStyle(c).fillRect(x, top + 10, 6, 34); g.fillStyle(0xffffff).fillRect(x + 2, top + 14, 2, 8); });
      g.fillStyle(0x8a5a2a).fillRect(R(W * 0.66), top + 30, 18, 5); g.fillStyle(0xe8b04a).fillRect(R(W * 0.66) + 2, top + 31, 14, 3); // 한자 간판
      // 1층: 어두운 유리 상가
      g.fillStyle(0x55606c).fillRect(0, base - 22, W, 22); g.fillStyle(0xcfe0ee, 0.55); for (let x = 4; x < W - 4; x += 9) g.fillRect(x, base - 19, 6, 12);
      // 둥근 시계(왼쪽)
      g.fillStyle(0x3a9a5a).fillCircle(R(W * 0.2), base - 30, 6); g.fillStyle(0xffffff).fillCircle(R(W * 0.2), base - 30, 4.4);
      g.lineStyle(1, 0x333333).lineBetween(R(W * 0.2), base - 30, R(W * 0.2), base - 33).lineBetween(R(W * 0.2), base - 30, R(W * 0.2) + 2, base - 30);
      // 오른쪽 앞 곡선 철골 캐노피: 흰 아치형 지붕 + 가는 기둥
      const cx = R(W * 0.72), cw = R(W * 0.5);
      g.fillStyle(0x8a929e).fillRect(cx - 14, base - 22, 2, 22).fillRect(cx + 14, base - 22, 2, 22).fillRect(cx - cw / 2 + 6, base - 18, 2, 18).fillRect(cx + cw / 2 - 8, base - 18, 2, 18);
      g.fillStyle(0xdde2e8).fillEllipse(cx, base - 26, cw, 18); g.fillStyle(0xf8fafc).fillEllipse(cx, base - 29, cw - 8, 10);
      g.lineStyle(1, 0x8a929e).strokeEllipse(cx, base - 26, cw, 18); g.lineBetween(cx - cw / 2 + 4, base - 25, cx, base - 36).lineBetween(cx + cw / 2 - 4, base - 25, cx, base - 36);
      g.fillStyle(0x2a3038, 0.55).fillRect(cx - cw / 2 + 8, base - 18, cw - 16, 4); // 캐노피 아래 그림자
      // 가로수와 사람들
      [[R(W * 0.1), 0], [R(W * 0.42), 0]].forEach(([x]) => { g.fillStyle(0x6b4a2b).fillRect(x, base - 12, 2, 12); g.fillStyle(0x4aa04a).fillCircle(x + 1, base - 16, 6); g.fillStyle(0x6cc060).fillCircle(x - 1, base - 18, 3); });
      [[R(W * 0.55), 0xd8483a], [R(W * 0.6), 0x3c78c4], [R(W * 0.85), 0x2a2a30], [R(W * 0.9), 0xf5c630]].forEach(([x, c]) => { g.fillStyle(c).fillRect(x, base + 1, 2, 5); g.fillStyle(0xf0c8a0).fillRect(x, base - 1, 2, 2); });
    },
    // 캐널시티 하카타: 가운데 운하 광장을 감싸는 곡선 건물 — 왼쪽 크림색 상가, 오른쪽 높은 유리 건물
    canal(g, W, H) {
      const R = Math.round, base = H - 22;
      // 광장 바닥
      g.fillStyle(0xe8d9b8).fillRect(0, base, W, 22);
      // 왼쪽: 그랜드 호텔형 긴 건물 — 분홍·갈색 가로 줄무늬, 촘촘한 창
      const hx = 0, hw = R(W * 0.4), ht = base - 80;
      g.fillStyle(0xc98e7a).fillRect(hx, ht, hw, 80);
      for (let y = ht + 2, k = 0; y < base - 2; y += 6, k++) g.fillStyle(k % 3 === 0 ? 0xe6b08c : k % 3 === 1 ? 0xb87a64 : 0xd9a088).fillRect(hx, y, hw, 2);
      g.fillStyle(0x3a4660); for (let y = ht + 5; y < base - 6; y += 6) for (let x = hx + 4; x < hx + hw - 6; x += 6) g.fillRect(x, y, 3, 3);
      g.fillStyle(0xf0d2b0).fillRect(hx, ht - 3, hw, 4); g.fillStyle(0x8a8f98).fillRect(hx + 12, ht - 8, 12, 6).fillRect(hx + hw - 26, ht - 8, 12, 6);
      g.fillStyle(0xd9b8a0).fillRect(R(hw * 0.5) - 2, ht, 5, 80); // 가운데 세로 장식 띠
      // 오른쪽: 쇼핑몰 — 베이지 벽, 아래 유리 상가, 위에 어두운 극장 박스
      const mx = R(W * 0.62), mw = W - mx, mt = base - 52;
      g.fillStyle(0xe8c8a8).fillRect(mx, mt, mw, 52);
      for (let y = mt + 6; y < base - 6; y += 8) g.fillStyle(0xd8b090).fillRect(mx, y, mw, 1);
      g.fillStyle(0x6a8aa8, 0.8); for (let x = mx + 4; x < W - 4; x += 8) g.fillRect(x, base - 16, 5, 9);
      g.fillStyle(0x2b3038).fillRect(mx + 12, mt - 22, mw - 14, 22); g.fillStyle(0x4a525e); for (let x = mx + 14; x < W - 4; x += 5) g.fillRect(x, mt - 22, 1, 22);
      g.fillStyle(0xf4f4f4).fillRect(W - 14, mt - 30, 14, 10); g.fillStyle(0x1f5cb8).fillRect(W - 13, mt - 29, 12, 3).fillRect(W - 13, mt - 24, 8, 2);
      g.fillStyle(0xd8483a).fillRect(mx + 20, mt - 28, 14, 6); g.fillStyle(0xffffff).fillRect(mx + 22, mt - 26, 10, 2); // 코카콜라 풍 붉은 간판(문구 없음)
      // 가운데: 원통형 드럼 타워 — 위는 회색 줄무늬 원통, 아래는 붉은·주황 겹겹이 고리
      const cx = R(W * 0.5), tw = 34;
      g.fillStyle(0xe8b890).fillRect(cx - tw / 2 - 6, base - 70, tw + 12, 70); // 뒤쪽 원형 건물 벽
      g.fillStyle(0xa8acb4).fillRect(cx - 14, base - 104, 28, 14); g.fillStyle(0x8a8f98); for (let x = cx - 12; x < cx + 14; x += 4) g.fillRect(x, base - 104, 1, 14);
      for (let k = 0; k < 5; k++) { const y = base - 88 + k * 9, w = tw - 4 + (k % 2) * 6; g.fillStyle(k % 2 ? 0xc84a3a : 0xe8825a).fillEllipse(cx, y + 4, w, 9); g.fillStyle(k % 2 ? 0xe8825a : 0xc84a3a).fillRect(cx - w / 2 + 2, y + 3, w - 4, 2); }
      g.fillStyle(0x2f9aa8).fillRect(cx - 16, base - 44, 32, 2); // 청록 띠
      // 파란 배 모양 간판 + 해와 초승달, 아래 주황 기둥
      g.fillStyle(0xe08a4a).fillRect(cx - 8, base - 30, 16, 30); g.fillStyle(0xb86a30).fillRect(cx - 8, base - 30, 3, 30);
      g.fillStyle(0x2f6fb0).fillEllipse(cx, base - 36, 66, 16); g.fillStyle(0x4a98d8).fillEllipse(cx, base - 39, 56, 9);
      g.fillStyle(0xffffff, 0.8).fillRect(cx - 22, base - 38, 14, 1).fillRect(cx + 4, base - 36, 16, 1).fillRect(cx - 12, base - 34, 12, 1);
      g.fillStyle(0xe8453c).fillCircle(cx - 2, base - 46, 7); g.fillStyle(0xffd84a).fillEllipse(cx + 7, base - 46, 6, 13); g.fillStyle(0x4a98d8).fillEllipse(cx + 9, base - 46, 5, 11);
      // 앞쪽 운하: 청록 물 + 물결 + 분수, 양옆 보도
      g.fillStyle(0xc8b898).fillRect(0, base + 2, W, 3);
      g.fillStyle(0x2f8aa0).fillRect(6, base + 5, W - 12, 12); g.fillStyle(0x4fb4c8).fillRect(6, base + 5, W - 12, 4);
      g.fillStyle(0xffffff, 0.6); for (let x = 14; x < W - 14; x += 22) g.fillRect(x, base + 11, 8, 1);
      g.fillStyle(0xffffff, 0.9); for (let i = -2; i <= 2; i++) g.fillRect(cx + i * 6 - 1, base + 1 - (3 - Math.abs(i)) * 3, 2, (3 - Math.abs(i)) * 3 + 2);
      // 앙상한 가로수
      [[10, 0], [W - 8, 0]].forEach(([x]) => { g.fillStyle(0x6b4a2b).fillRect(x, base - 14, 2, 14); g.fillStyle(0x7aa04a).fillCircle(x + 1, base - 18, 6); g.fillStyle(0x5e8a3a).fillCircle(x - 2, base - 15, 4); });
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
    dazaifu(g, W, H) {
      const R = Math.round, base = H - 8, cx = R(W / 2);
      // 뒤쪽 큰 나무
      g.fillStyle(0x9ab040).fillCircle(22, base - 74, 24).fillCircle(34, base - 90, 16); g.fillStyle(0x4a9a50).fillCircle(W - 24, base - 82, 26).fillCircle(W - 40, base - 98, 14);
      // 광장 바닥
      g.fillStyle(0xd8d0c0).fillRect(0, base, W, 8); g.fillStyle(0xc4bba8); for (let x = 6; x < W; x += 14) g.fillRect(x, base + 3, 8, 1);
      // 본전: 어두운 내부 + 금빛 휘장 + 붉은 기둥
      const hx = 24, hw = W - 48;
      g.fillStyle(0x34261e).fillRect(hx, base - 38, hw, 26);
      g.fillStyle(0xe8c060).fillRect(hx, base - 36, hw, 5); g.fillStyle(0xb8903a); for (let x = hx + 2; x < hx + hw; x += 5) g.fillRect(x, base - 36, 1, 5);
      for (let x = hx + 2; x < hx + hw; x += 15) { g.fillStyle(0xb4322a).fillRect(x, base - 36, 4, 24); g.fillStyle(0x8a2420).fillRect(x + 3, base - 36, 1, 24); }
      g.fillStyle(0xc8402e).fillRect(hx - 2, base - 16, hw + 4, 3); g.fillStyle(0x8a2420).fillRect(hx - 2, base - 13, hw + 4, 1);
      g.fillStyle(0xf0eee8).fillRect(hx + 6, base - 10, hw - 12, 2); g.fillStyle(0xcfcdc6); for (let x = hx + 8; x < hx + hw - 6; x += 5) g.fillRect(x, base - 10, 1, 4);
      // 초가(노송 껍질) 지붕: 두껍게 겹친 2단 지붕, 처마 끝이 살짝 올라감
      // 아래 단(넓은 처마)
      g.fillStyle(0x6b4a34).fillPoints([{ x: 0, y: base - 36 }, { x: W, y: base - 36 }, { x: W - 8, y: base - 54 }, { x: W - 24, y: base - 68 }, { x: 24, y: base - 68 }, { x: 8, y: base - 54 }], true);
      g.fillStyle(0x58391f); for (let y = base - 66; y < base - 38; y += 4) g.fillRect(Math.round(10 - (y - (base - 66)) * 0.2), y, W - 2 * Math.round(10 - (y - (base - 66)) * 0.2), 1);
      g.fillStyle(0x8a6444).fillRect(0, base - 40, W, 4); g.fillStyle(0x4a2f20).fillRect(0, base - 37, W, 2);
      g.fillStyle(0x6b4a34).fillTriangle(0, base - 40, 7, base - 40, 0, base - 46).fillTriangle(W, base - 40, W - 7, base - 40, W, base - 46);
      // 위 단(높은 몸통 지붕)
      g.fillStyle(0x7a5640).fillPoints([{ x: 22, y: base - 66 }, { x: W - 22, y: base - 66 }, { x: W - 40, y: base - 92 }, { x: 40, y: base - 92 }], true);
      g.fillStyle(0x58391f); for (let y = base - 90; y < base - 66; y += 4) g.fillRect(26 + Math.round((y - (base - 90)) * -0.7) + 14, y, W - 2 * (26 + Math.round((y - (base - 90)) * -0.7) + 14), 1);
      g.fillStyle(0x9a7450, 0.6); for (let x = 46; x < W - 46; x += 10) g.fillRect(x, base - 90, 2, 22);
      g.fillStyle(0x2f2620).fillRect(36, base - 96, W - 72, 5); g.fillStyle(0xe8c060); for (let x = 44; x < W - 44; x += 12) g.fillRect(x, base - 95, 3, 2);
      g.fillStyle(0x2f2620).fillRect(32, base - 99, 6, 5).fillRect(W - 38, base - 99, 6, 5);
      // 가라하후(곡선 박공): 지붕 앞쪽 가운데로 튀어나온 곡선 지붕
      g.fillStyle(0x4a2f20).fillEllipse(cx, base - 52, 70, 36).fillRect(cx - 35, base - 52, 70, 16);
      g.fillStyle(0x7a5640).fillEllipse(cx, base - 52, 64, 30).fillRect(cx - 32, base - 52, 64, 14);
      g.fillStyle(0xe8d9a8).fillEllipse(cx, base - 50, 50, 22).fillRect(cx - 25, base - 50, 50, 12);
      g.fillStyle(0xb4322a).fillRect(cx - 25, base - 40, 50, 3);
      g.fillStyle(0x2f9a8a).fillRect(cx - 14, base - 52, 28, 7); g.fillStyle(0xe8c060).fillCircle(cx, base - 49, 3).fillRect(cx - 11, base - 48, 4, 2).fillRect(cx + 7, base - 48, 4, 2);
      g.fillStyle(0x34261e).fillRect(cx - 3, base - 70, 6, 5).fillCircle(cx, base - 71, 3); g.fillStyle(0xe8c060).fillCircle(cx, base - 71, 1);
      // 석등(양쪽)
      [10, W - 10].forEach((x) => {
        g.fillStyle(0xb8c0b8).fillRect(x - 6, base - 6, 12, 6); g.fillStyle(0x8aa098).fillRect(x - 2, base - 22, 4, 16).fillRect(x - 5, base - 28, 10, 7).fillRect(x - 7, base - 31, 14, 3);
        g.fillStyle(0x6a8078).fillTriangle(x - 8, base - 31, x + 8, base - 31, x, base - 40); g.fillStyle(0xffe08a).fillRect(x - 2, base - 26, 4, 3);
      });
      // 매화나무: 왼쪽 분홍, 오른쪽 흰빛
      g.fillStyle(0x4a3030).fillRect(34, base - 22, 3, 22).fillRect(W - 42, base - 22, 3, 22);
      g.fillStyle(0xf0a0c0).fillCircle(30, base - 28, 12).fillCircle(42, base - 24, 9).fillCircle(24, base - 20, 7); g.fillStyle(0xf8c8dc).fillCircle(28, base - 32, 5).fillCircle(40, base - 28, 4);
      g.fillStyle(0xf6eaf0).fillCircle(W - 40, base - 28, 12).fillCircle(W - 52, base - 24, 8).fillCircle(W - 30, base - 22, 8); g.fillStyle(0xe8c8d8).fillCircle(W - 42, base - 24, 3).fillCircle(W - 34, base - 28, 2);
      // 청동 소(헌우): 석대 위에 엎드려 앞을 보는 모습(왼쪽을 향함)
      const ox = W - 58;
      g.fillStyle(0xcfcfca).fillRect(ox - 22, base - 11, 44, 3); g.fillStyle(0xb4b4b0).fillRect(ox - 20, base - 8, 40, 9); g.fillStyle(0x9a9a96).fillRect(ox - 20, base - 2, 40, 3);
      // 몸통과 등 하이라이트
      g.fillStyle(0x6a4a22).fillEllipse(ox + 3, base - 18, 34, 14);
      g.fillStyle(0x8a6a34).fillEllipse(ox + 1, base - 20, 30, 10);
      g.fillStyle(0xb8944c).fillEllipse(ox - 1, base - 23, 20, 4);
      g.fillStyle(0x7a5a2c).fillEllipse(ox - 9, base - 21, 11, 10); // 어깨 혹
      // 접은 앞다리
      g.fillStyle(0x7a5a2c).fillRect(ox - 20, base - 14, 16, 4); g.fillStyle(0xa88444).fillRect(ox - 20, base - 14, 16, 1);
      // 머리와 주둥이
      g.fillStyle(0x8a6a34).fillEllipse(ox - 18, base - 19, 12, 10);
      g.fillStyle(0xa88444).fillEllipse(ox - 23, base - 16, 8, 7);
      g.fillStyle(0x2a1a0e).fillRect(ox - 26, base - 16, 2, 2); g.fillRect(ox - 20, base - 21, 2, 2);
      // 뿔과 귀
      g.fillStyle(0xe8d9a8).fillTriangle(ox - 21, base - 23, ox - 18, base - 23, ox - 24, base - 30).fillTriangle(ox - 15, base - 23, ox - 12, base - 23, ox - 12, base - 30);
      g.fillStyle(0x6a4a22).fillRect(ox - 14, base - 22, 4, 2);
      // 꼬리
      g.fillStyle(0x4a3418).fillRect(ox + 19, base - 20, 2, 9).fillRect(ox + 18, base - 12, 4, 3);
    },

    // 마리존: 바다 위 말뚝 위의 지중해풍 건물 — 크림색 벽, 주황 기와지붕, 아치 회랑, 청록 돔 탑
    marina(g, W, H) {
      const bx = 4, bw = W - 8, c = W >> 1, by = H - 24; // 건물 가로 범위, 중심, 건물 바닥
      // 앞 데크 가장자리와 말뚝
      g.fillStyle(0xbf9360).fillRect(bx - 2, by, bw + 4, 3);
      g.fillStyle(0x6b4a2b); for (let x = bx + 2; x < bx + bw; x += 10) g.fillRect(x, by + 3, 2, 5);
      // 양쪽 날개: 크림색 벽 + 아치 회랑
      const wing = (x0, x1) => {
        g.fillStyle(0xf6ead2).fillRect(x0, by - 26, x1 - x0, 26);
        g.fillStyle(0xe2d3b0).fillRect(x0, by - 4, x1 - x0, 4);
        for (let x = x0 + 4; x + 7 <= x1 - 2; x += 11) archWin(g, x, by - 20, 7, 16, 0x3f8fa0);
        // 주황 기와지붕
        g.fillStyle(0xd9763a).fillRect(x0 - 2, by - 38, x1 - x0 + 4, 12);
        g.fillStyle(0xe58f4e); for (let y = by - 36; y < by - 28; y += 4) g.fillRect(x0 - 2, y, x1 - x0 + 4, 1);
        g.fillStyle(0xb85a2a).fillRect(x0 - 2, by - 27, x1 - x0 + 4, 2);
      };
      wing(bx, c - 14); wing(c + 14, bx + bw);
      // 오른쪽 날개 위 작은 박공
      g.fillStyle(0xd9763a).fillTriangle(c + 22, by - 38, c + 46, by - 38, c + 34, by - 50);
      g.fillStyle(0xf6ead2).fillTriangle(c + 27, by - 38, c + 41, by - 38, c + 34, by - 47);
      // 가운데 탑: 크림색 몸체 + 시계창 + 청록 돔
      g.fillStyle(0xf6ead2).fillRect(c - 12, by - 62, 24, 62);
      g.fillStyle(0xe2d3b0).fillRect(c - 12, by - 62, 3, 62);
      archWin(g, c - 5, by - 56, 10, 14, 0x3f8fa0);
      archWin(g, c - 5, by - 20, 10, 18, 0x3f8fa0);
      g.fillStyle(0xe2d3b0).fillRect(c - 14, by - 66, 28, 4);
      g.fillStyle(0x3fa58a).fillCircle(c, by - 68, 11); g.fillStyle(0xf6ead2).fillRect(c - 12, by - 68, 24, 3);
      g.fillStyle(0x6fcfb0).fillCircle(c - 4, by - 72, 4);
      g.fillStyle(0xd9a53a).fillRect(c - 1, by - 86, 2, 8);
      g.fillStyle(0xe03a3a).fillRect(c + 1, by - 86, 6, 3);
      // 문(탑 아래)
      g.fillStyle(0x4a3220).fillRect(c - 4, by - 10, 8, 10);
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
      // 창문 격자는 건물 폭 안에서 가운데 맞춤 (칸 수·줄 수는 몸체 크기에서 계산)
      const bodyW = Math.round(W * 0.6), cols = Math.max(2, Math.floor((bodyW - 12 + 4) / 13)), rows = 6;
      win(g, Math.round(W * 0.2 + (bodyW - (cols * 13 - 4)) / 2), H - 118, 9, 9, cols, rows, 4, 0xe6f4ff, 0.85);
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

    // 아카렌가 문화관(옛 일본생명 규슈지점): 붉은 벽돌, 흰 석재 띠, 초록 구리 지붕과 탑
    akarenga(g, W, H) {
      g.fillStyle(0xcfc7b8).fillRect(0, H - 8, W, 8);
      g.fillStyle(0xb5543a).fillRect(0, H - 58, W, 50);
      g.fillStyle(0x9a4430); for (let y = H - 54; y < H - 10; y += 6) g.fillRect(0, y, W, 1);
      g.fillStyle(0xf1ead8).fillRect(0, H - 58, W, 3).fillRect(0, H - 34, W, 2).fillRect(0, H - 10, W, 2);
      g.fillStyle(0x4a8a76).fillRect(0, H - 66, W, 9).fillStyle(0x62a88e).fillRect(0, H - 66, W, 2);
      for (let i = 0; i < 4; i++) { const x = 10 + i * 26 + (i > 1 ? 24 : 0); g.fillStyle(0xf1ead8).fillRect(x - 1, H - 50, 12, 16); archWin(g, x, H - 49, 10, 14, 0x3a4a5a); }
      for (let i = 0; i < 4; i++) { const x = 10 + i * 26 + (i > 1 ? 24 : 0); g.fillStyle(0xf1ead8).fillRect(x - 1, H - 28, 12, 15); g.fillStyle(0x3a4a5a).fillRect(x, H - 27, 10, 13); }
      // 가운데 탑과 돔
      g.fillStyle(0xb5543a).fillRect(W / 2 - 16, H - 96, 32, 40);
      g.fillStyle(0xf1ead8).fillRect(W / 2 - 17, H - 96, 34, 3).fillRect(W / 2 - 17, H - 74, 34, 2);
      archWin(g, W / 2 - 6, H - 90, 12, 14, 0x3a4a5a);
      g.fillStyle(0x4a8a76).fillEllipse(W / 2, H - 100, 36, 30).fillStyle(0x62a88e).fillEllipse(W / 2 - 4, H - 104, 14, 14);
      g.fillStyle(0xd8c070).fillRect(W / 2 - 1, H - 124, 2, 8);
      g.fillStyle(0x4a3220).fillRect(W / 2 - 9, H - 28, 18, 20);
      archWin(g, W / 2 - 8, H - 38, 16, 8, 0xf1ead8);
    },
    // 하카타 리버레인: 강변의 유리 타워 호텔 + 낮은 상가(하카타자 극장)
    riverain(g, W, H) {
      g.fillStyle(0xcfc7b8).fillRect(0, H - 8, W, 8);
      g.fillStyle(0xf0dcc8).fillRect(W * 0.46, H - 56, W * 0.54, 48);
      g.fillStyle(0xd9423a).fillRect(W * 0.46, H - 60, W * 0.54, 5);
      for (let i = 0; i < 5; i++) { g.fillStyle(i % 2 ? 0xffffff : 0xe8863a).fillRect(W * 0.5 + i * 11, H - 36, 11, 7); }
      win(g, W * 0.5, H - 52, 8, 8, 5, 1, 3, 0xfff0b0);
      g.fillStyle(0x4a3220).fillRect(W * 0.7, H - 28, 18, 20);
      // 타워 호텔
      g.fillStyle(0x6fa3cf).fillRect(8, H - 140, W * 0.36, 132);
      g.fillStyle(0xffffff, 0.4); for (let x = 12; x < 8 + W * 0.36 - 2; x += 8) g.fillRect(x, H - 140, 2, 132);
      g.lineStyle(1, 0xffffff, 0.35); for (let y = H - 132; y < H - 12; y += 12) g.lineBetween(8, y, 8 + W * 0.36, y);
      g.fillStyle(0xe8ecee).fillRect(6, H - 144, W * 0.36 + 4, 5);
      g.fillStyle(0xd9423a).fillRect(8 + W * 0.18 - 6, H - 156, 12, 12); g.fillStyle(0xffffff).fillRect(8 + W * 0.18 - 3, H - 153, 6, 6);
    },
    // 도초지: 오층탑
    pagoda(g, W, H) {
      const cx = W >> 1;
      g.fillStyle(0xcfc7b8).fillRect(0, H - 14, W, 14);
      g.fillStyle(0xb9b09f).fillRect(cx - 24, H - 14, 48, 4);
      for (let i = 0; i < 5; i++) {
        const wi = 40 - i * 5, y = H - 24 - i * 22;
        g.fillStyle(0xd9523a).fillRect(cx - wi / 2, y - 12, wi, 14);
        g.fillStyle(0xf4e2b8).fillRect(cx - wi / 2 + 3, y - 9, wi - 6, 6);
        g.fillStyle(0x7a3a2a).fillRect(cx - 1, y - 9, 2, 6);
        const rw = wi + 18;
        g.fillStyle(0x3a5a4a).fillPoints([{ x: cx - rw / 2 - 2, y: y - 9 }, { x: cx + rw / 2 + 2, y: y - 9 }, { x: cx + rw / 2 - 5, y: y - 18 }, { x: cx - rw / 2 + 5, y: y - 18 }], true);
        g.fillStyle(0x28402f).fillRect(cx - rw / 2 - 2, y - 10, rw + 4, 2);
      }
      const ty = H - 24 - 4 * 22 - 18;
      g.lineStyle(2, 0xd8c070).lineBetween(cx, ty, cx, ty - 14);
      g.fillStyle(0xd8c070).fillCircle(cx, ty - 6, 2).fillCircle(cx, ty - 11, 2);
      g.fillStyle(0xe8c630, 0.9).fillCircle(cx - 28, H - 6, 3).fillCircle(cx + 28, H - 6, 3); // 등불
    },
    // 후쿠오카시 동식물원: 입구 문, 코끼리와 기린 조형, 초록 울타리
    zoo(g, W, H) {
      g.fillStyle(0x7ec850).fillRect(0, H - 14, W, 14);
      g.fillStyle(0x4aa04a); for (let x = 4; x < W - 4; x += 10) g.fillCircle(x, H - 12, 6);
      // 기린
      g.fillStyle(0xf2c15a).fillRect(10, H - 62, 7, 46).fillRect(6, H - 22, 18, 8).fillRect(4, H - 66, 12, 8);
      g.fillStyle(0xb5703a); [[11, H - 50], [12, H - 36], [8, H - 20]].forEach(([x, y]) => g.fillRect(x, y, 4, 4));
      g.fillStyle(0x6b4a2b).fillRect(6, H - 70, 2, 5).fillRect(10, H - 70, 2, 5);
      // 문
      g.fillStyle(0x8b6a4a).fillRect(W / 2 - 34, H - 52, 12, 44).fillRect(W / 2 + 22, H - 52, 12, 44);
      g.fillStyle(0xb9936a).fillRect(W / 2 - 36, H - 56, 16, 5).fillRect(W / 2 + 20, H - 56, 16, 5);
      g.fillStyle(0x2f8f5a).fillRect(W / 2 - 24, H - 50, 48, 16);
      g.fillStyle(0xf4f1e8).fillCircle(W / 2 - 8, H - 42, 4).fillCircle(W / 2 + 8, H - 42, 4).fillCircle(W / 2, H - 38, 4); // 발바닥
      // 코끼리
      g.fillStyle(0x9aa3ab).fillEllipse(W - 28, H - 24, 36, 24).fillRect(W - 44, H - 22, 7, 12).fillRect(W - 20, H - 22, 7, 12);
      g.fillStyle(0x9aa3ab).fillCircle(W - 44, H - 32, 10).fillRect(W - 54, H - 32, 6, 14);
      g.fillStyle(0x8a929a).fillEllipse(W - 36, H - 34, 10, 16);
      g.fillStyle(0xffffff).fillRect(W - 51, H - 24, 2, 5);
      g.fillStyle(0x222222).fillRect(W - 47, H - 35, 2, 2);
    },
    // 후쿠오카시 종합도서관: 흰 현대식 건물, 유리 파사드, 책 간판
    library(g, W, H) {
      g.fillStyle(0xcfc7b8).fillRect(0, H - 6, W, 6);
      g.fillStyle(0xf4f1e8).fillRect(4, H - 56, W - 8, 50);
      g.fillStyle(0xd8d4c8).fillRect(4, H - 56, W - 8, 4).fillRect(4, H - 14, W - 8, 3);
      g.fillStyle(0x7fb4d6).fillRect(12, H - 46, W - 24, 28);
      g.fillStyle(0xffffff, 0.4); for (let x = 20; x < W - 14; x += 12) g.fillRect(x, H - 46, 2, 28);
      g.fillStyle(0x4a7fb5).fillRect(W / 2 - 40, H - 76, 80, 22);
      g.fillStyle(0xf3e6c8).fillRect(W / 2 - 36, H - 72, 72, 14);
      g.fillStyle(0x8b5a2b).fillRect(W / 2 - 14, H - 70, 12, 10).fillRect(W / 2 + 2, H - 70, 12, 10);
      g.fillStyle(0xfff6c8).fillRect(W / 2 - 12, H - 68, 8, 6).fillRect(W / 2 + 4, H - 68, 8, 6);
      g.fillStyle(0x4a3220).fillRect(W / 2 - 9, H - 28, 18, 22);
      g.fillStyle(0xcfc7b8).fillRect(W / 2 - 14, H - 8, 28, 3);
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

  // 점포: 72x64 텍스처. 바닥(아래 48줄)이 충돌 영역이고 위쪽 16줄은 지붕·간판이 솟는 부분.
  // 업종마다 다른 그림(라멘/모찌/카페/이자카야/잡화)과 빈 점포(임대)가 있다.
  const SW = 72, SH = 64;
  const SHOP_ORIGIN_Y = 40 / SH; // 몸체 중심이 (x,y)에 오도록
  const KINDS = ['ramen', 'mochi', 'cafe', 'izakaya', 'gift'];
  const px = (g, x, y, w, h, c) => g.fillStyle(c).fillRect(x, y, w, h); // 짧게 쓰는 사각형
  const shade = (c, f) => { const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f))); return (ch((c >> 16) & 255) << 16) | (ch((c >> 8) & 255) << 8) | ch(c & 255); };
  const css = (c) => '#' + c.toString(16).padStart(6, '0');
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const lantern = (g, x, y, h, c) => {
    g.lineStyle(1, 0x3a2a1a).lineBetween(x, y - 4, x, y);
    px(g, x - 3, y, 6, 1, 0x3a2a1a);
    g.fillStyle(c).fillEllipse(x, y + h / 2 + 1, 9, h);
    g.fillStyle(0xffd84a, 0.9).fillRect(x - 3, y + 3, 6, 1).fillRect(x - 3, y + h - 3, 6, 1);
    g.fillStyle(0xffffff, 0.35).fillRect(x - 2, y + 4, 1, h - 7);
    px(g, x - 2, y + h + 1, 4, 2, 0x3a2a1a);
  };
  const pot = (g, x, y, leaf) => {
    px(g, x - 3, y, 7, 5, 0xb5683a); px(g, x - 4, y - 1, 9, 2, 0xc97a46);
    g.fillStyle(leaf).fillCircle(x, y - 4, 4).fillCircle(x - 3, y - 2, 3).fillCircle(x + 3, y - 2, 3);
    g.fillStyle(0xffffff, 0.3).fillRect(x - 2, y - 6, 2, 1);
  };
  const tileRoof = (g, c1, c2, top) => { // 처마가 살짝 휜 기와지붕
    g.fillStyle(c1).fillPoints([{ x: 0, y: 28 }, { x: SW, y: 28 }, { x: SW - 6, y: top }, { x: 6, y: top }], true);
    g.fillStyle(c2); for (let y = top + 4; y < 28; y += 4) g.fillRect(3 + (28 - y) / 4, y, SW - 6 - (28 - y) / 2, 1);
    for (let x = 8; x < SW - 6; x += 6) g.fillRect(x, top + 1, 1, 26 - top);
    px(g, 6, top - 2, SW - 12, 2, 0xf4f1e8 === c1 ? 0xcccccc : 0x22222c);
    px(g, 0, 27, SW, 3, 0x22222c); px(g, 0, 30, SW, 1, 0x000000);
    g.fillStyle(0x000000, 0.12).fillRect(2, 31, SW - 4, 3); // 처마 그림자
  };
  const SHOP = {
    // 라멘집: 짙은 기와, 붉은 등롱, 감색 노렌, 김이 나는 그릇 간판
    ramen(g, T) {
      tileRoof(g, 0x4a4a5c, 0x66667c, 12);
      px(g, 24, 2, 24, 11, 0x2a2a35); px(g, 25, 3, 22, 9, 0xd9423a);
      T.push({ s: 'ラーメン', x: 36, y: 7.6, w: 20, size: 7.5, color: '#ffffff' });
      px(g, 4, 31, 64, 29, 0x7a4a2a); g.fillStyle(0x5e3820); for (let x = 7; x < 68; x += 6) g.fillRect(x, 31, 1, 29);
      px(g, 4, 31, 64, 2, 0x5e3820);
      px(g, 8, 42, 14, 11, 0x2a2018); px(g, 9, 43, 12, 9, 0xffd98a); px(g, 15, 43, 1, 9, 0xb98a3a); px(g, 9, 47, 12, 1, 0xb98a3a);
      px(g, 50, 42, 14, 11, 0x2a2018); px(g, 51, 43, 12, 9, 0xffd98a); px(g, 57, 43, 1, 9, 0xb98a3a); px(g, 51, 47, 12, 1, 0xb98a3a);
      px(g, 26, 34, 20, 26, 0x2a1a10);
      px(g, 25, 33, 22, 14, 0x1f3a6e); g.fillStyle(0x14284d); g.fillRect(30, 34, 1, 13).fillRect(36, 34, 1, 13).fillRect(41, 34, 1, 13);
      T.push({ s: '麺', x: 36, y: 40, w: 10, size: 10, color: '#ffffff' });
      px(g, 25, 47, 22, 1, 0x0e1c38);
      lantern(g, 13, 33, 9, 0xd9423a); lantern(g, 59, 33, 9, 0xd9423a);
      px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
    },
    // 모찌 가게: 크림색 벽, 보라 노렌, 유리 진열대, 매화 가지, 석등
    mochi(g, T) {
      tileRoof(g, 0x6c7b8a, 0x8798a8, 12);
      px(g, 30, 8, 12, 4, 0xf4f1e8); // 용마루
      px(g, 4, 31, 64, 29, 0xf6ebd0); px(g, 4, 31, 64, 2, 0xe3d3ae); px(g, 4, 52, 64, 8, 0x8b5a2b); px(g, 4, 52, 64, 1, 0x6b4220);
      g.fillStyle(0xe3d3ae); for (let x = 12; x < 68; x += 16) g.fillRect(x, 33, 1, 19);
      px(g, 7, 40, 18, 14, 0x6b4220); px(g, 8, 41, 16, 8, 0xcfeaf4); px(g, 8, 49, 16, 4, 0xd9a86a);
      [[11, 0xffffff], [16, 0xf4b6c8], [21, 0xffffff]].forEach(([x, c]) => { g.fillStyle(c).fillEllipse(x, 47, 5, 3); g.fillStyle(0x9a6a3a).fillRect(x - 1, 46, 3, 1); });
      g.fillStyle(0xffffff, 0.5).fillRect(9, 41, 1, 7);
      px(g, 29, 34, 20, 26, 0x4a2a1a); px(g, 30, 36, 18, 24, 0x6b4220);
      px(g, 28, 33, 22, 13, 0x8f3f7a); g.fillStyle(0x6e2e5c); g.fillRect(33, 34, 1, 12).fillRect(39, 34, 1, 12).fillRect(44, 34, 1, 12);
      T.push({ s: '菓', x: 39, y: 40, w: 10, size: 10, color: '#ffffff' });
      // 세로 깃발
      px(g, 55, 32, 1, 26, 0x6b4220); px(g, 56, 33, 9, 20, 0xd9423a); T.push({ s: '梅', x: 60.5, y: 39.5, w: 8, size: 8, color: '#ffffff' }, { s: '餅', x: 60.5, y: 47.5, w: 8, size: 8, color: '#ffffff' }); px(g, 56, 53, 9, 1, 0x9a2a22);
      // 매화 가지
      g.lineStyle(2, 0x5e3820).lineBetween(4, 30, 12, 20); g.lineBetween(9, 24, 17, 22);
      g.fillStyle(0xf4a6c0); [[12, 19], [16, 21], [8, 24], [5, 28], [19, 22]].forEach(([x, y]) => g.fillCircle(x, y, 2));
      g.fillStyle(0xffe6ee); [[12, 19], [8, 24]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
      px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
      // 석등
      px(g, 66, 54, 5, 6, 0x9aa099); px(g, 65, 52, 7, 2, 0x8a9088); px(g, 67, 50, 3, 2, 0xffe08a);
    },
    // 카페: 민트색 벽, 물방울 차양, 큰 유리창, 컵 간판, 화분
    cafe(g, T) {
      px(g, 2, 22, 68, 6, 0xf4f1e8); px(g, 2, 22, 68, 1, 0xffffff); px(g, 2, 27, 68, 1, 0xcfc7b8);
      // 컵 간판
      px(g, 21, 4, 30, 14, 0x6b4a2b); px(g, 22, 5, 28, 12, 0xf3e6c8);
      px(g, 25, 8, 8, 6, 0xffffff); px(g, 25, 8, 8, 1, 0xcfc7b8); g.lineStyle(1, 0x6b4a2b).strokeCircle(34, 11, 2);
      px(g, 24, 14, 10, 1, 0x6b4a2b);
      T.push({ s: '喫茶', x: 42, y: 11.5, w: 14, size: 8.5, color: '#6b4a2b' });
      px(g, 4, 28, 64, 32, 0xbfe3d4); px(g, 4, 54, 64, 6, 0x8fc0ae);
      // 줄무늬 차양(아랫단 물결)
      for (let k = 0; k < 8; k++) px(g, 3 + k * 8, 28, 8, 9, k % 2 ? 0xffffff : 0x3c9a8a);
      for (let k = 0; k < 8; k++) g.fillStyle(k % 2 ? 0xffffff : 0x3c9a8a).fillCircle(7 + k * 8, 37, 4);
      g.fillStyle(0x000000, 0.1).fillRect(4, 41, 64, 3);
      // 유리창 + 반짝임
      px(g, 8, 44, 26, 15, 0x5e4a38); px(g, 9, 45, 24, 13, 0x8fd0f0);
      g.fillStyle(0xffffff, 0.45).fillPoints([{ x: 11, y: 57 }, { x: 15, y: 57 }, { x: 22, y: 46 }, { x: 18, y: 46 }], true).fillRect(25, 46, 3, 11);
      px(g, 14, 52, 6, 5, 0xffffff); px(g, 14, 52, 6, 1, 0xd8483a); px(g, 20, 53, 2, 3, 0xffffff);
      px(g, 25, 54, 6, 3, 0xe8c68a); px(g, 26, 53, 4, 1, 0xf5de6a);
      // 문
      px(g, 42, 40, 18, 20, 0x5e4a38); px(g, 44, 42, 14, 8, 0xbfe3f0); px(g, 44, 51, 14, 9, 0x8b5a2b);
      px(g, 56, 52, 2, 2, 0xffd84a);
      px(g, 46, 36, 10, 4, 0xd8483a); px(g, 47, 37, 8, 2, 0xffffff); // OPEN 팻말
      // 튀어나온 둥근 간판
      px(g, 63, 29, 6, 1, 0x5e4a38); g.fillStyle(0xf3e6c8).fillCircle(67, 35, 5); g.lineStyle(1, 0x6b4a2b).strokeCircle(67, 35, 5);
      px(g, 65, 33, 4, 4, 0x6b4a2b);
      pot(g, 5, 56, 0x4aa04a); pot(g, 64, 57, 0x5cb85c);
      px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
    },
    // 이자카야: 짙은 녹색 벽, 큼직한 붉은 등롱, 줄무늬 노렌
    izakaya(g, T) {
      tileRoof(g, 0x3e5a4a, 0x587a66, 12);
      px(g, 4, 31, 64, 29, 0x2e4a3c); px(g, 4, 31, 64, 2, 0x203a2c);
      px(g, 8, 40, 16, 14, 0x1a2a20); px(g, 9, 41, 14, 12, 0xffc86a); g.fillStyle(0x8a5a2a); g.fillRect(14, 41, 1, 12).fillRect(18, 41, 1, 12); g.fillRect(9, 46, 14, 1);
      px(g, 48, 40, 16, 14, 0x1a2a20); px(g, 49, 41, 14, 12, 0xffc86a); g.fillStyle(0x8a5a2a); g.fillRect(54, 41, 1, 12).fillRect(58, 41, 1, 12); g.fillRect(49, 46, 14, 1);
      px(g, 27, 34, 18, 26, 0x241810);
      for (let k = 0; k < 6; k++) px(g, 27 + k * 3, 33, 3, 14, k % 2 ? 0xffffff : 0xd9423a);
      g.fillStyle(0x000000, 0.25).fillRect(27, 46, 18, 1);
      px(g, 22, 2, 28, 10, 0x1a1a1a); px(g, 23, 3, 26, 8, 0xe8c04a);
      T.push({ s: '居酒屋', x: 36, y: 7.4, w: 24, size: 7.5, color: '#2a1a10' });
      lantern(g, 36, 15, 14, 0xe84a3a);
      T.push({ s: '酒', x: 36, y: 23, w: 7, size: 8, color: '#3a1a10' });
      px(g, 4, 58, 64, 2, 0x6b4a2b);
      px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
    },
    // 잡화점: 분홍 벽, 주황 차양, 선반에 알록달록한 물건
    gift(g, T) {
      px(g, 2, 8, 68, 8, 0xf4f1e8); px(g, 2, 8, 68, 1, 0xffffff); px(g, 2, 15, 68, 1, 0xd8cfc0);
      T.push({ s: 'お土産', x: 36, y: 12, w: 40, size: 8, color: '#e8863a' });
      px(g, 4, 16, 64, 44, 0xf8d6dc); px(g, 4, 54, 64, 6, 0xdca2b0);
      for (let k = 0; k < 8; k++) px(g, 3 + k * 8, 16, 8, 9, k % 2 ? 0xffffff : 0xe8863a);
      for (let k = 0; k < 8; k++) g.fillStyle(k % 2 ? 0xffffff : 0xe8863a).fillCircle(7 + k * 8, 25, 4);
      g.fillStyle(0x000000, 0.1).fillRect(4, 29, 64, 3);
      px(g, 8, 34, 28, 22, 0x6b4a2b); px(g, 9, 35, 26, 20, 0xf3e6c8);
      g.fillStyle(0x8b5a2b).fillRect(9, 43, 26, 1).fillRect(9, 51, 26, 1);
      const items = [0xd8483a, 0x3c78c4, 0xf5c630, 0x4aa04a, 0x8f5bb5];
      for (let k = 0; k < 5; k++) { px(g, 11 + k * 5, 38, 4, 5, items[k]); px(g, 11 + k * 5, 46, 4, 5, items[(k + 2) % 5]); g.fillStyle(0xffffff, 0.4).fillRect(11 + k * 5, 38, 1, 5); }
      px(g, 42, 36, 20, 24, 0x5e4a38); px(g, 44, 38, 16, 10, 0xbfe3f0); px(g, 44, 49, 16, 11, 0x8b5a2b); px(g, 57, 53, 2, 2, 0xffd84a);
      g.fillStyle(0xe8453c).fillCircle(66, 40, 4).fillCircle(64, 46, 3); g.fillStyle(0xf5c630).fillCircle(69, 45, 3); // 풍선
      g.lineStyle(1, 0x888888).lineBetween(66, 44, 65, 54).lineBetween(64, 49, 65, 54).lineBetween(69, 48, 65, 54);
      px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
    },
  };

  // 나카스 포장마차(야타이): 56x52, 어두운 차양 위의 불 켜진 간판, 붉은 노렌, 큰 붉은 등롱, 붉은 카운터와 등받이 없는 의자.
  // 간판·노렌 글씨는 일본어. 변형 4가지(n)로 간판과 노렌 색·글자가 달라진다. 바닥(바퀴·의자 발)이 텍스처 맨 아래에 온다.
  const YATAI_W = 56, YATAI_H = 52, YATAI_ORIGIN_Y = 36 / 52;
  const YATAI_VAR = [
    { sign: 'ラーメン', chars: ['ら', 'ー', 'め', 'ん'], cur: 0xd9302a, lamp: '屋台' },
    { sign: 'おでん', chars: ['お', 'で', 'ん', '酒'], cur: 0xb4272c, lamp: 'おでん' },
    { sign: '焼き鳥', chars: ['焼', '鳥', '串', '酒'], cur: 0x1f3a6e, lamp: '串' },
    { sign: 'もつ鍋', chars: ['も', 'つ', '鍋', '酒'], cur: 0xd9302a, lamp: '博多' },
  ];
  function drawYatai(g, T, v) {
    g.fillStyle(0x000000, 0.2).fillEllipse(28, 49, 50, 6);
    // 불 켜진 간판 상자
    px(g, 12, 0, 32, 10, 0x2a2a30); px(g, 13, 1, 30, 8, 0xfff0b0); px(g, 13, 1, 30, 1, 0xffffff);
    T.push({ s: v.sign, x: 28, y: 5.4, w: 26, size: 7, color: '#c8302a' });
    // 차양(어두운 지붕, 앞쪽이 살짝 처짐)과 줄 전구
    g.fillStyle(0x34343c).fillPoints([{ x: 2, y: 18 }, { x: 54, y: 18 }, { x: 50, y: 10 }, { x: 6, y: 10 }], true);
    px(g, 2, 17, 52, 2, 0x22222a); g.fillStyle(0x4a4a54).fillRect(8, 12, 40, 1);
    for (let x = 5; x < 52; x += 6) { g.fillStyle(0xffe08a).fillCircle(x, 20, 1.3); g.fillStyle(0xffe08a, 0.28).fillCircle(x, 20, 3); }
    // 안쪽: 따뜻한 불빛과 요리하는 사람
    px(g, 4, 20, 48, 16, 0xffcf7a); px(g, 4, 20, 48, 3, 0xe8a850);
    g.fillStyle(0xf0c8a0).fillCircle(22, 27, 3.2); g.fillStyle(0xf4f4f4).fillRect(18.5, 22, 7, 2.5).fillRect(19, 30, 6, 6); g.fillStyle(0x222222).fillRect(21, 26.5, 1, 1).fillRect(23.5, 26.5, 1, 1);
    px(g, 31, 30, 10, 5, 0x6a6a74); px(g, 31, 29, 10, 1, 0xa8a8b4); g.fillStyle(0xffffff, 0.7).fillRect(33, 27, 1, 2).fillRect(37, 26, 1, 3); // 김 나는 냄비
    // 붉은 노렌 4장
    for (let k = 0; k < 4; k++) {
      const x = 5 + k * 10.5; px(g, x, 18, 9, 14, v.cur); px(g, x, 18, 9, 1, shade(v.cur, 0.7)); px(g, x, 31, 9, 1, shade(v.cur, 0.7)); g.fillStyle(shade(v.cur, 0.8)).fillRect(x + 4, 22, 1, 10);
      T.push({ s: v.chars[k], x: x + 4.5, y: 25, w: 7, size: 7.5, color: '#ffffff' });
    }
    // 큰 붉은 등롱(오른쪽 아래로 늘어짐)
    g.lineStyle(1, 0x3a2a1a).lineBetween(47, 18, 47, 22);
    px(g, 43, 22, 9, 2, 0x222222); g.fillStyle(0xe8301e).fillEllipse(47.5, 31, 10, 17); px(g, 43, 38, 9, 2, 0x222222);
    g.fillStyle(0xffffff, 0.25).fillRect(44, 26, 1, 10);
    T.push({ s: v.lamp, x: 47.5, y: 30.5, w: 8, size: 6.5, color: '#1a1a1a' });
    // 붉은 상판 카운터와 나무 앞판
    px(g, 2, 35, 52, 3, 0xc8302a); px(g, 2, 35, 52, 1, 0xe85a4a); px(g, 4, 38, 48, 7, 0x6b4a2b); g.fillStyle(0x4a3220); for (let x = 8; x < 52; x += 9) g.fillRect(x, 38, 1, 7);
    px(g, 4, 44, 48, 1, 0x2a1a10);
    // 등받이 없는 의자 3개
    [12, 28, 44].forEach((x) => { g.fillStyle(0x2a2a30).fillEllipse(x, 43.5, 9, 3); g.fillStyle(0x4a4a54).fillRect(x - 3.6, 44, 1, 5).fillRect(x + 2.6, 44, 1, 5); });
    // 바퀴
    g.fillStyle(0x333333).fillCircle(8, 47, 2.4).fillCircle(48, 47, 2.4); g.fillStyle(0x999999).fillCircle(8, 47, 0.9).fillCircle(48, 47, 0.9);
  }
  function yatai(scene, n = 0) {
    const i = ((n % YATAI_VAR.length) + YATAI_VAR.length) % YATAI_VAR.length;
    return bake(scene, 'yatai_' + i, (g, T) => drawYatai(g, T, YATAI_VAR[i]), YATAI_W, YATAI_H);
  }

  // ---- 랜덤 점포: 업종 14가지 × 색·배치·소품을 섞은 일본식 가게 (간판은 일본어) ----
  const CATS = [
    { text: ['ラーメン', '博多ラーメン', '麺屋', '豚骨'], roof: 'tile', wall: [0x7a4a2a, 0x6b4a2b, 0x5a3a28], sign: [[0xd9423a, 0xffffff], [0x1f1f2a, 0xffd84a]], noren: [0x1f3a6e, 0xb0302a], nchar: '麺', lantern: 0xd9423a },
    { text: ['うどん', '手打ちうどん', 'そば処'], roof: 'tile', wall: [0xe9dcc0, 0xd8c9a8], sign: [[0x2f5f9a, 0xffffff], [0x3a3a3a, 0xf4f1e8]], noren: [0x2f5f9a, 0x3a7f5a], nchar: '麺' },
    { text: ['寿司', '回転寿司', '鮨'], roof: 'flat', wall: [0xf4f1e8, 0xe8dcc6], sign: [[0x1a1a1a, 0xf4f1e8], [0xb4382e, 0xffffff]], awning: [[0x1a1a1a, 0xf4f1e8]] },
    { text: ['焼き鳥', 'やきとり', '串焼き'], roof: 'tile', wall: [0x4a3a30, 0x3e2e2a], sign: [[0xd9423a, 0xffd84a]], noren: [0xd9423a], nchar: '串', lantern: 0xe84a3a },
    { text: ['居酒屋', '酒処', 'もつ鍋'], roof: 'tile', wall: [0x2e4a3c, 0x3a3a50], sign: [[0x1a1a1a, 0xffd84a]], noren: [0xb4382e], nchar: '酒', lantern: 0xff3b30, lights: true },
    { text: ['カフェ', '喫茶', '珈琲'], roof: 'flat', wall: [0xbfe3d4, 0xf8d6dc, 0xf0e0c0], sign: [[0x6b4a2b, 0xf3e6c8]], awning: [[0x3c9a8a, 0xffffff], [0xd8483a, 0xffffff], [0x8f5bb5, 0xffffff]], lights: true },
    { text: ['パン', 'ベーカリー', 'パン工房'], roof: 'flat', wall: [0xf6e2b8, 0xf3d0a0], sign: [[0x8b5a2b, 0xfff0c0]], awning: [[0xe8863a, 0xffffff], [0xc8503a, 0xfff0c0]] },
    { text: ['和菓子', 'たい焼き', 'お団子', '茶屋'], roof: 'tile', wall: [0xf6ebd0, 0xf2e0e6], sign: [[0x8f3f7a, 0xffffff], [0xd9423a, 0xffffff]], noren: [0x8f3f7a, 0x3a7f5a], nchar: '菓' },
    { text: ['お土産', '福岡みやげ', '明太子', '博多名物'], roof: 'flat', wall: [0xf8d6dc, 0xffe6a8], sign: [[0xd9423a, 0xffffff], [0x3c78c4, 0xffffff]], awning: [[0xe8863a, 0xffffff], [0x3c78c4, 0xffffff]] },
    { text: ['本屋', '書店', '古書'], roof: 'flat', wall: [0xcbb89a, 0xb0c0d0], sign: [[0x3a5a7a, 0xffffff]] },
    { text: ['花屋', 'フラワー', '植木'], roof: 'flat', wall: [0xdff0d8, 0xffe6ee], sign: [[0x4aa04a, 0xffffff]], awning: [[0x4aa04a, 0xffffff], [0xe8688a, 0xffffff]] },
    { text: ['薬局', 'ドラッグ', 'クリニック'], roof: 'flat', wall: [0xf4f4f4, 0xe6f0f4], sign: [[0x2f8f6a, 0xffffff]] },
    { text: ['コンビニ', '24時間', 'マート'], roof: 'flat', wall: [0xf4f4f4], sign: [[0x2f8f6a, 0xffffff], [0xe8863a, 0xffffff]], awning: [[0x2f8f6a, 0xffffff], [0xe8863a, 0xffffff]] },
    { text: ['たこ焼き', 'お好み焼き', '餃子', '天ぷら'], roof: 'flat', wall: [0xf4e0c0, 0xe8d0a8], sign: [[0xe8863a, 0xffffff], [0xd9423a, 0xffffff]], awning: [[0xd9423a, 0xffffff]], lantern: 0xff3b30 },
  ];
  const POOL = CATS.length * 5; // 업종마다 변형 5개씩 (같은 간판이 이웃해 겹치지 않게)
  const RF = [[0x4a4a5c, 0x66667c], [0x6c7b8a, 0x8798a8], [0x3e5a4a, 0x587a66], [0x7a4a3a, 0x9a6a58]];
  function makeSpec(n) {
    const r = rng(n * 7919 + 101), cat = CATS[n % CATS.length], pick = (a) => a[Math.floor(r() * a.length)];
    const [sbg, sfg] = pick(cat.sign);
    return { wall: pick(cat.wall), sbg, sfg, text: pick(cat.text), awning: cat.awning ? pick(cat.awning) : null, noren: cat.noren ? pick(cat.noren) : null, nchar: cat.nchar, lantern: cat.lantern || null,
      roof: cat.roof, rf: pick(RF), door: pick([0x5e4a38, 0x4a2a1a, 0x3a3a46, 0x6b4220]), pd: Math.floor(r() * 3), pot: r() < 0.7, pot2: r() < 0.5, lights: !!cat.lights && r() < 0.85,
      glow: r() < 0.6, items: pick([[0xd8483a, 0x3c78c4, 0xf5c630, 0x4aa04a], [0xf4b6c8, 0xffffff, 0xf5de6a, 0xc9a56a], [0x8f5bb5, 0xe8863a, 0xffffff, 0x3c9a8a]]), leaf: pick([0x4aa04a, 0x5cb85c, 0x3a9a5a]) };
  }
  function drawGeneric(g, T, sp) {
    const tile = sp.roof === 'tile', top = tile ? 31 : 24;
    if (tile) tileRoof(g, sp.rf[0], sp.rf[1], 12);
    else { px(g, 2, 15, 68, 9, 0xf4f1e8); px(g, 2, 15, 68, 1, 0xffffff); px(g, 2, 23, 68, 1, 0xcfc7b8); }
    px(g, 4, top, 64, 60 - top, sp.wall); px(g, 4, top, 64, 2, shade(sp.wall, 0.82));
    px(g, 4, 54, 64, 6, shade(sp.wall, 0.86)); px(g, 4, 54, 64, 1, shade(sp.wall, 0.7));
    if (!tile && sp.awning) { // 줄무늬 차양 + 아랫단 물결
      for (let k = 0; k < 8; k++) px(g, 3 + k * 8, 24, 8, 9, k % 2 ? sp.awning[1] : sp.awning[0]);
      for (let k = 0; k < 8; k++) g.fillStyle(k % 2 ? sp.awning[1] : sp.awning[0]).fillCircle(7 + k * 8, 33, 4);
      g.fillStyle(0x000000, 0.1).fillRect(4, 37, 64, 3);
    }
    // 간판 (일본어)
    const len = [...sp.text].length, bw = Math.min(52, len * 9 + 10), bx = Math.round(36 - bw / 2);
    px(g, bx - 1, 2, bw + 2, 12, shade(sp.sbg, 0.55)); px(g, bx, 3, bw, 10, sp.sbg); px(g, bx, 3, bw, 1, shade(sp.sbg, 1.25));
    T.push({ s: sp.text, x: 36, y: 8.4, w: bw - 4, size: 8, color: css(sp.sfg) });
    // 문
    const dw = 14, dx = [29, 9, 49][sp.pd], dt = 38;
    px(g, dx - 1, dt - 1, dw + 2, 23, shade(sp.door, 0.6)); px(g, dx, dt, dw, 22, sp.door);
    px(g, dx + 2, dt + 2, dw - 4, 9, 0xbfe3f0); px(g, dx + 2, dt + 2, dw - 4, 1, 0xffffff); px(g, dx + dw - 4, dt + 13, 2, 2, 0xffd84a);
    if (sp.noren) { // 노렌: 가게 이름의 한 글자
      px(g, dx - 2, dt - 5, dw + 4, 1, 0x3a2a1a); px(g, dx - 1, dt - 4, dw + 2, 12, sp.noren);
      g.fillStyle(shade(sp.noren, 0.65)); g.fillRect(dx + 4, dt + 3, 1, 5).fillRect(dx + 9, dt + 3, 1, 5);
      T.push({ s: sp.nchar || '店', x: dx + dw / 2, y: dt - 0.5, w: 9, size: 8.5, color: '#ffffff' });
    }
    // 창문: 문 위치에 따라 남는 자리에
    (sp.pd === 0 ? [[8, 16], [48, 16]] : sp.pd === 1 ? [[30, 34]] : [[8, 34]]).forEach(([wx, ww]) => {
      const wy = 41, wh = 13;
      px(g, wx - 1, wy - 1, ww + 2, wh + 2, 0x3a2a1a); px(g, wx, wy, ww, wh, sp.glow ? 0xffd98a : 0x8fd0f0);
      if (ww > 20) px(g, wx + (ww >> 1), wy, 1, wh, 0x3a2a1a);
      g.fillStyle(0xffffff, 0.35).fillRect(wx + 1, wy + 1, 3, wh - 2);
      for (let k = 0; k < Math.floor(ww / 6); k++) px(g, wx + 2 + k * 6, wy + wh - 5, 4, 4, sp.items[k % 4]); // 진열품
      px(g, wx - 2, wy + wh + 1, ww + 4, 2, shade(sp.wall, 0.6));
    });
    if (sp.lantern) { lantern(g, dx - 3, top + 4, 8, sp.lantern); lantern(g, dx + dw + 3, top + 4, 8, sp.lantern); }
    if (sp.lights) for (let x = 8, k = 0; x < 66; x += 7, k++) px(g, x, tile ? top + 3 : 40, 2, 2, k % 2 ? 0xffd84a : 0xff6a6a);
    if (sp.pot) pot(g, 5, 55, sp.leaf);
    if (sp.pot2) pot(g, 67, 55, sp.leaf);
    px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
  }

  // 점포 텍스처는 3배 해상도로 그려 부드럽게 줄여 쓰고, 일본어 간판 글씨는 캔버스에 직접 쓴다.
  const SS = 3, JFONT = '"Noto Sans JP","Noto Sans KR","Malgun Gothic",sans-serif';
  function bake(scene, key, draw, bw = SW, bh = SH) {
    if (scene.textures.exists(key)) return key;
    const g = roundGfx(scene.make.graphics({ add: false })).setScale(SS), T = [];
    draw(g, T);
    g.generateTexture(key, bw * SS, bh * SS); g.destroy();
    const tex = scene.textures.get(key), ctx = tex.getSourceImage().getContext('2d');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    T.forEach((t) => {
      let fs = t.size * SS; ctx.font = '700 ' + fs + 'px ' + JFONT;
      while (ctx.measureText(t.s).width > t.w * SS && fs > 8) { fs -= 1; ctx.font = '700 ' + fs + 'px ' + JFONT; } // 칸에 맞게 줄임
      ctx.fillStyle = t.color; ctx.fillText(t.s, t.x * SS, t.y * SS);
    });
    if (tex.refresh) tex.refresh(); else if (tex.source && tex.source[0] && tex.source[0].update) tex.source[0].update();
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    return key;
  }
  // kind: 업종 이름('ramen'…'gift') 또는 숫자(순서대로 업종을 돌려 씀)
  function shop(scene, kind) {
    const k = typeof kind === 'number' ? KINDS[kind % KINDS.length] : (SHOP[kind] ? kind : 'gift');
    return bake(scene, 'shop_' + k, SHOP[k]);
  }
  // 장식용 랜덤 점포: n 에 따라 업종·색·배치가 정해지고 같은 n 은 같은 모양
  function randomShop(scene, n) {
    const i = Math.abs(n) % POOL;
    return bake(scene, 'shopr_' + i, (g, T) => drawGeneric(g, T, makeSpec(i)));
  }

  // 특별 점포 2곳(사진을 보고 그린 외관): 나카스의 등롱 달린 라멘 빌딩, 하카타 옆 크루아상 가판. 상호·로고는 쓰지 않고 일반 문구만 쓴다.
  const TOWER_W = 72, TOWER_H = 108, TOWER_ORIGIN_Y = (TOWER_H - 24) / TOWER_H, KIOSK_ORIGIN_Y = SHOP_ORIGIN_Y;
  function drawTower(g, T) {
    // 왼쪽 유리 빌딩
    px(g, 0, 22, 15, 78, 0x86bfdc); px(g, 0, 22, 15, 3, 0xdfeef6); g.fillStyle(0xffffff, 0.45);
    for (let y = 28; y < 98; y += 8) g.fillRect(0, y, 15, 1); for (let x = 4; x < 15; x += 5) g.fillRect(x, 25, 1, 74);
    g.fillStyle(0xffffff, 0.3).fillPoints([{ x: 2, y: 98 }, { x: 6, y: 98 }, { x: 12, y: 30 }, { x: 8, y: 30 }], true);
    // 오른쪽 어두운 철골 계단 빌딩
    px(g, 53, 14, 13, 86, 0x2b3038); g.fillStyle(0x4a525e); for (let y = 18; y < 98; y += 6) g.fillRect(53, y, 13, 1); for (let x = 55; x < 66; x += 4) g.fillRect(x, 14, 1, 86);
    // 본관: 갈색 타일 벽 + 가운데 검은 기둥
    px(g, 15, 6, 38, 94, 0xb98266); px(g, 15, 6, 38, 2, 0xd9a284); g.fillStyle(0x9a6a50); for (let y = 10; y < 78; y += 4) g.fillRect(15, y, 38, 1);
    px(g, 31, 6, 5, 94, 0x2f3036);
    for (let r = 0; r < 7; r++) { // 층마다 난간과 붉은 등롱 한 줄
      const y = 12 + r * 9;
      px(g, 17, y + 5, 12, 3, 0x2f3036); px(g, 38, y + 5, 13, 3, 0x2f3036); px(g, 18, y + 1, 10, 4, 0x4a4a52); px(g, 39, y + 1, 11, 4, 0x4a4a52);
      for (let k = 0; k < 4; k++) { g.fillStyle(0xd9302a).fillCircle(19 + k * 3, y + 3, 1.4); g.fillStyle(0xd9302a).fillCircle(40 + k * 3, y + 3, 1.4); }
    }
    // 1층: 검은 외벽, 둥근 간판, 붉은 띠 간판
    px(g, 15, 76, 38, 24, 0x2a2a2e); px(g, 15, 76, 38, 1, 0x4a4a52);
    g.fillStyle(0xd9302a).fillCircle(26, 85, 8); g.fillStyle(0x2f7a4a).fillCircle(26, 85, 6.5);
    T.push({ s: '麺', x: 26, y: 85.4, w: 8, size: 8.5, color: '#ffffff' });
    px(g, 15, 92, 38, 7, 0xb4272c); T.push({ s: 'ラーメン専門店', x: 34, y: 95.6, w: 34, size: 5.6, color: '#ffffff' });
    px(g, 38, 80, 13, 11, 0x14284d); px(g, 39, 81, 11, 9, 0x6a5a3a); // 입구 쪽 창
    // 붉은 세로 현수막
    px(g, 55, 38, 12, 52, 0xb4272c); px(g, 55, 38, 12, 2, 0x8f1f24); px(g, 55, 88, 12, 2, 0x8f1f24);
    T.push({ s: '博', x: 61, y: 47, w: 9, size: 9, color: '#fff3d8' }, { s: '多', x: 61, y: 58, w: 9, size: 9, color: '#fff3d8' }, { s: '麺', x: 61, y: 70, w: 9, size: 10, color: '#2f9a5a' }, { s: '本店', x: 61, y: 82, w: 9, size: 6, color: '#fff3d8' });
    // 가로수 가지
    g.lineStyle(1, 0x5a4a3a).lineBetween(10, 100, 12, 84).lineBetween(12, 90, 7, 80).lineBetween(12, 86, 17, 78);
    // 보도와 줄 선 사람들(우산), 안전 콘
    px(g, 0, 100, TOWER_W, 8, 0xcfc7b8); px(g, 0, 100, TOWER_W, 1, 0xa89f8c);
    [[18, 0xd9302a], [26, 0xf0f0f0], [34, 0xd9302a], [42, 0x5aa0d8]].forEach(([x, c], i) => { px(g, x, 96 + (i % 2), 3, 7, [0x2a2a30, 0x4a3a5a, 0x2a3a4a, 0x3a2a2a][i]); g.fillStyle(c).fillEllipse(x + 1.5, 94 + (i % 2), 8, 3); });
    [[14, 103], [49, 103]].forEach(([x, y]) => { g.fillStyle(0xe8601e).fillTriangle(x, y, x + 5, y, x + 2.5, y - 6); px(g, x, y, 5, 1, 0xffffff); });
  }
  function drawKiosk(g, T) {
    px(g, 0, 8, SW, 52, 0xe4e2de); px(g, 0, 8, SW, 2, 0xf6f4f0);
    // 위쪽 간판과 조명
    px(g, 18, 1, 36, 9, 0x1a1a22); px(g, 19, 2, 34, 7, 0xf2eadc); T.push({ s: 'パン工房', x: 36, y: 5.8, w: 28, size: 7, color: '#1a3a8a' });
    g.fillStyle(0xfff3b0); [10, 28, 44, 62].forEach((x) => g.fillRect(x, 11, 6, 2)); g.fillStyle(0xffe58a, 0.25).fillTriangle(6, 13, 18, 13, 12, 28).fillTriangle(40, 13, 52, 13, 46, 28);
    // 개구부: 따뜻한 조명 실내
    px(g, 3, 13, 66, 36, 0x3a2a22); px(g, 4, 14, 64, 30, 0x7a5a3a);
    // 점원(붉은 모자·앞치마)
    g.fillStyle(0xf0c8a0).fillCircle(17, 25, 4); g.fillStyle(0xc8302a).fillEllipse(17, 21, 11, 5).fillRect(14, 21, 8, 2);
    g.fillStyle(0xf4f4f4).fillRect(11, 29, 12, 14); g.fillStyle(0xc8302a).fillRect(13, 32, 8, 11);
    g.fillStyle(0x222222).fillRect(15, 24, 1, 1).fillRect(19, 24, 1, 1);
    // 진열 유리장: 위·아래 두 줄 크루아상
    px(g, 26, 22, 40, 22, 0x4a4a52); px(g, 27, 23, 38, 20, 0xcfeaf4, 0);
    g.fillStyle(0x8a6a4a).fillRect(27, 31, 38, 1).fillRect(27, 41, 38, 1);
    for (let k = 0; k < 6; k++) { g.fillStyle(0xe8a23a).fillEllipse(31 + k * 6, 28.5, 5.5, 3.4); g.fillStyle(0xc87a22).fillRect(30 + k * 6, 28, 1, 1).fillRect(32 + k * 6, 29, 1, 1); }
    for (let k = 0; k < 6; k++) { g.fillStyle(0xf0b24a).fillEllipse(31 + k * 6, 38.5, 5.5, 3.4); g.fillStyle(0xc87a22).fillRect(30 + k * 6, 38, 1, 1).fillRect(32 + k * 6, 39, 1, 1); }
    [34, 46, 58].forEach((x) => px(g, x, 31, 5, 3, 0xffffff)); [40, 54].forEach((x) => px(g, x, 41, 5, 3, 0xffffff));
    g.fillStyle(0xffffff, 0.35).fillRect(29, 24, 2, 18);
    // 카운터와 아래 남색 현수막(croissant 반복)
    px(g, 2, 44, 68, 3, 0xb8bcc4); px(g, 2, 44, 68, 1, 0xe8eaee);
    px(g, 3, 47, 66, 13, 0x1a3a8a); px(g, 3, 47, 66, 1, 0x2a52b0);
    T.push({ s: 'croissant croissant croissant', x: 36, y: 51.4, w: 62, size: 5, color: '#ffffff' }, { s: 'croissant croissant croissant', x: 36, y: 56.4, w: 62, size: 5, color: '#ffffff' });
    px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
  }
  // 숯불 햄버그 가게: 짙은 널판 외벽, 소 그림 간판, 붉은 천, 나무틀 유리문 너머로 보이는 손님들
  function drawBurger(g, T) {
    px(g, 0, 0, SW, 60, 0x3a3430); g.fillStyle(0x2a2420); for (let x = 3; x < SW; x += 5) g.fillRect(x, 0, 1, 60);
    // 간판: 나무 테두리 + 흰 바탕 + 소
    px(g, 4, 1, 64, 18, 0x9a6a3a); px(g, 5, 2, 62, 16, 0xf8f4ea);
    g.fillStyle(0xc8302a).fillRect(9, 8, 12, 6).fillRect(7, 6, 4, 4).fillRect(10, 14, 2, 3).fillRect(18, 14, 2, 3).fillRect(5, 5, 2, 2).fillRect(11, 5, 2, 1);
    g.fillStyle(0xf8f4ea).fillRect(13, 9, 2, 2).fillRect(16, 10, 2, 2).fillRect(8, 8, 1, 1);
    g.fillStyle(0xc8302a).fillCircle(60, 10, 5); g.fillStyle(0xf8f4ea).fillCircle(60, 10, 3.6); T.push({ s: '味', x: 60, y: 10.2, w: 6, size: 6.4, color: '#c8302a' });
    T.push({ s: '炭火ハンバーグ', x: 40, y: 10, w: 30, size: 7.2, color: '#2a1a10' });
    // 나무 문틀과 유리
    px(g, 3, 20, 66, 40, 0xd9b27a); px(g, 3, 20, 66, 1, 0xf0d09a);
    px(g, 4, 29, 11, 22, 0xcaa066); px(g, 6, 31, 7, 11, 0x6a4a2a); px(g, 7, 32, 5, 9, 0xe8d8b0); // 왼쪽 메뉴 창
    [[18, 20], [40, 22]].forEach(([x, w]) => {
      px(g, x, 27, w, 26, 0x8a6030); px(g, x + 1, 28, w - 2, 24, 0xffe2a8);
      g.fillStyle(0xffffff, 0.4).fillRect(x + 2, 29, 3, 22); g.fillStyle(0xfff6d8).fillRect(x + 1, 28, w - 2, 3);
      // 손님 실루엣
      [[x + 6, 0x3a3a48], [x + w - 8, 0x7a4a3a]].forEach(([hx, c]) => { g.fillStyle(0xf0c8a0).fillCircle(hx, 38, 2.4); g.fillStyle(c).fillRect(hx - 3, 40, 7, 10); });
      px(g, x + 1, 46, w - 2, 1, 0x8a6030);
    });
    px(g, 38, 27, 1, 33, 0x8a6030); px(g, 61, 27, 2, 33, 0x8a6030); // 문 가운데·오른쪽 기둥
    px(g, 62, 29, 6, 22, 0xcaa066); px(g, 63, 31, 4, 18, 0x6a4a2a);
    // 붉은 천(처마 아래 가로로 걸림) + 물결
    px(g, 3, 22, 66, 5, 0xa82a2a); g.fillStyle(0xa82a2a); for (let x = 6; x < 68; x += 8) g.fillCircle(x, 27, 4); g.fillStyle(0x7a1c1c).fillRect(3, 22, 66, 1);
    // 나무 하단 패널, OPEN 표지, 의자
    px(g, 3, 52, 66, 8, 0xd9b27a); px(g, 3, 52, 66, 1, 0xb98a50); g.fillStyle(0xb98a50); for (let x = 10; x < 69; x += 12) g.fillRect(x, 53, 1, 7);
    px(g, 20, 36, 11, 6, 0xffffff); px(g, 20, 36, 11, 1, 0x3a3a3a); px(g, 22, 38, 7, 2, 0x2a2a2a);
    px(g, 56, 44, 1, 16, 0x6b4220); px(g, 64, 44, 1, 16, 0x6b4220); px(g, 55, 43, 11, 2, 0x8a5a2a); px(g, 56, 52, 9, 1, 0x6b4220);
    px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
  }
  // 다자이후 말차 카페: 어두운 나무 천장, 진초록 가로 현수막, 흰 등롱, 초록 포스터, 열린 카운터(상호 없이 일반 문구)
  function drawMatcha(g, T) {
    px(g, 0, 0, SW, 60, 0xf2f0ea); px(g, 0, 0, SW, 3, 0x2e2622); px(g, 0, 3, SW, 1, 0xd8d4ca);
    g.fillStyle(0xfff3b0); [16, 34, 52].forEach((x) => g.fillRect(x, 1, 3, 1));
    // 진초록 현수막: 규슈 모양 흰 실루엣 + 영문 + 세로 글자
    px(g, 6, 4, 62, 9, 0x1f4a3a); px(g, 6, 4, 62, 1, 0x2d6350); px(g, 6, 12, 62, 1, 0x143428);
    g.fillStyle(0xf4f1e6).fillPoints([{ x: 9, y: 6 }, { x: 11, y: 5.5 }, { x: 12, y: 7 }, { x: 13.5, y: 7.5 }, { x: 12.5, y: 9.5 }, { x: 13, y: 11 }, { x: 11, y: 11 }, { x: 10, y: 9.5 }, { x: 8.5, y: 9 }], true);
    T.push({ s: 'JAPAN cafe', x: 37, y: 9.3, w: 34, size: 6.2, color: '#f4f1e6' }, { s: '抹', x: 63, y: 7.3, w: 4, size: 3.6, color: '#f4f1e6' }, { s: '茶', x: 63, y: 10.6, w: 4, size: 3.6, color: '#f4f1e6' });
    // 왼쪽 흰 종이 등롱
    px(g, 0, 11, 1, 40, 0xe8e2d6); g.fillStyle(0xfdfbf4).fillEllipse(3.5, 24, 7, 17); g.fillStyle(0xd8d2c4).fillRect(0, 15, 7, 1).fillRect(0, 32, 7, 1); px(g, 1, 14, 5, 1, 0x4a4036); px(g, 1, 33, 5, 1, 0x4a4036);
    g.fillStyle(0x2f7a5a).fillRect(3, 18, 1, 3).fillRect(3, 22, 1, 3).fillRect(3, 26, 1, 3);
    // 진초록 No.1 포스터(금 테두리)
    px(g, 9, 15, 20, 32, 0x2a2a22); px(g, 10, 16, 18, 30, 0x1a4034); px(g, 10, 16, 18, 1, 0x9a8a3a); px(g, 10, 45, 18, 1, 0x9a8a3a); px(g, 10, 16, 1, 30, 0x9a8a3a); px(g, 27, 16, 1, 30, 0x9a8a3a);
    g.fillStyle(0xe8c860).fillTriangle(15, 22, 23, 22, 19, 18).fillRect(14, 22, 10, 1);
    T.push({ s: 'No.1', x: 19, y: 24.6, w: 10, size: 3.8, color: '#e8c860' }, { s: '八女', x: 19, y: 31, w: 9, size: 6, color: '#f4f1e6' }, { s: '抹茶', x: 19, y: 38, w: 9, size: 6, color: '#f4f1e6' });
    px(g, 17, 41, 4, 3, 0x2a5a48); px(g, 18, 42, 2, 1, 0x9a8a3a);
    // 나무 기둥, 열린 실내: 어두운 천장 + 따뜻한 펜던트 + 오른쪽 선반
    px(g, 30, 15, 38, 31, 0x3a2a22); px(g, 31, 16, 36, 4, 0x2e2622); px(g, 30, 15, 38, 1, 0x4a3a30);
    px(g, 31, 20, 36, 26, 0xe8dcc2); px(g, 31, 20, 36, 1, 0x6a4a30);
    px(g, 44, 18, 1, 6, 0x6a5a48); px(g, 56, 18, 1, 4, 0x6a5a48);
    g.fillStyle(0xfff6d8).fillRect(42, 24, 5, 6).fillRect(54, 22, 5, 6); g.fillStyle(0xffe08a, 0.28).fillTriangle(40, 30, 49, 30, 44.5, 42).fillTriangle(52, 28, 61, 28, 56.5, 40);
    px(g, 48, 18, 2, 28, 0x6a4a2a); px(g, 48, 18, 2, 28, 0x7a5532); // 나무 기둥
    px(g, 59, 22, 8, 22, 0x9a7048); px(g, 60, 23, 6, 20, 0xc8a066); g.fillStyle(0x7a5532).fillRect(60, 29, 6, 1).fillRect(60, 36, 6, 1);
    [[61, 26], [64, 26], [61, 33], [64, 33], [62, 40]].forEach(([x, y]) => { g.fillStyle(0xf4f1e6).fillRect(x, y, 2, 3); g.fillStyle(0x2f7a5a).fillRect(x, y + 2, 2, 1); });
    // 점원: 베이지 옷 + 말차 기계
    px(g, 33, 33, 8, 8, 0xf4f4f0); px(g, 33, 33, 8, 1, 0xcfcfc8);
    g.fillStyle(0xf0c8a0).fillCircle(46, 33, 3); g.fillStyle(0x5a3a2a).fillEllipse(46, 30.5, 7, 3.6).fillRect(43, 30, 2, 6);
    g.fillStyle(0xc9b79a).fillRect(42, 36, 8, 10); g.fillStyle(0x222222).fillRect(45, 32, 1, 1).fillRect(48, 32, 1, 1);
    // 나무 카운터 + 흰 앞판, 입간판
    px(g, 2, 46, 66, 3, 0xd9b27a); px(g, 2, 46, 66, 1, 0xf0d09a); px(g, 2, 49, 66, 1, 0xa98250);
    px(g, 3, 50, 64, 10, 0xe6ebe8); px(g, 36, 50, 1, 10, 0xc4cac6);
    px(g, 8, 52, 12, 8, 0x1a1a1a); px(g, 9, 53, 10, 6, 0xfdfcf4); g.fillStyle(0x2f9a5a).fillRect(10, 56, 2, 3).fillRect(14, 56, 2, 3);
    T.push({ s: 'MATCHA', x: 14, y: 54.6, w: 9, size: 3.2, color: '#2a2a2a' });
    g.fillStyle(0x5aa05a).fillRect(48, 43, 3, 3).fillRect(53, 43, 3, 3); px(g, 48, 43, 3, 1, 0xf4f1e6); px(g, 53, 43, 3, 1, 0xf4f1e6);
    px(g, 0, 60, SW, 4, 0xcfc7b8); px(g, 0, 60, SW, 1, 0xa89f8c);
  }
  // 텐진의 검은 벽돌 건물 해산물덮밥집(사진 참고, 상호 대신 일반 문구)
  const MAGURO_H = 96;
  function drawMaguro(g, T) {
    // 검은 벽돌 건물 본체(양옆 기둥까지 같은 벽돌)
    px(g, 6, 0, 60, 90, 0x23262b);
    g.fillStyle(0x383c44);
    for (let y = 2, k = 0; y < 90; y += 4, k++) { g.fillRect(6, y, 60, 1); for (let x = 6 + (k % 2) * 4; x < 66; x += 8) g.fillRect(x, y, 1, 4); }
    px(g, 6, 0, 60, 1, 0x4a4e58); px(g, 6, 0, 1, 90, 0x1a1c20); px(g, 65, 0, 1, 90, 0x1a1c20);
    // 위층 유리창 두 층 (짙은 유리에 비친 빛)
    [4, 22].forEach((y) => {
      px(g, 12, y, 48, 14, 0x14181e);
      px(g, 13, y + 1, 22, 12, 0x4a5a6c); px(g, 37, y + 1, 22, 12, 0x55687c);
      g.fillStyle(0xffffff, 0.22).fillPoints([{ x: 14, y: y + 12 }, { x: 19, y: y + 12 }, { x: 27, y: y + 2 }, { x: 22, y: y + 2 }], true).fillPoints([{ x: 38, y: y + 12 }, { x: 43, y: y + 12 }, { x: 51, y: y + 2 }, { x: 46, y: y + 2 }], true);
    });
    px(g, 40, 38, 3, 2, 0x8a8a92); px(g, 41, 36, 1, 3, 0x8a8a92); // 조명·카메라
    // 흰 간판 띠: 물고기 문양 + 일본어 + 오른쪽 돌출 간판
    px(g, 4, 42, 64, 14, 0xc9c5bc); px(g, 5, 43, 62, 12, 0xeeebe4); px(g, 4, 55, 64, 1, 0x8a8780);
    g.fillStyle(0x3a4a5a).fillCircle(14, 49, 5.5); g.fillStyle(0xeeebe4).fillEllipse(14, 49, 8, 4).fillTriangle(8, 49, 11, 46.5, 11, 51.5); g.fillStyle(0x3a4a5a).fillRect(15, 48, 1, 2);
    T.push({ s: 'マグロとご飯', x: 40, y: 45.6, w: 34, size: 4.6, color: '#2a2a30' }, { s: '海鮮丼', x: 40, y: 51.6, w: 34, size: 8.4, color: '#1a1a20' });
    px(g, 57, 38, 11, 11, 0xf4f4f6); px(g, 57, 38, 11, 1, 0xc9c5bc); px(g, 57, 48, 11, 1, 0xc9c5bc); g.fillStyle(0x23262b).fillEllipse(62.5, 44.5, 7, 4).fillRect(59, 41, 7, 1);
    // 차양 그림자와 그 아래 검은 셔터 면
    px(g, 4, 56, 64, 3, 0x3a3a40); px(g, 4, 59, 64, 2, 0x14161a);
    px(g, 14, 61, 44, 6, 0x1c1e22); g.fillStyle(0x2c2f35); for (let y = 62; y < 67; y += 2) g.fillRect(14, y, 44, 1);
    // 유리 문
    px(g, 16, 66, 40, 24, 0x14161a); px(g, 18, 68, 17, 22, 0x6f8ca2); px(g, 37, 68, 17, 22, 0x5f7c92); px(g, 35, 68, 2, 22, 0x14161a);
    g.fillStyle(0xffffff, 0.3).fillPoints([{ x: 19, y: 89 }, { x: 24, y: 89 }, { x: 31, y: 69 }, { x: 26, y: 69 }], true);
    px(g, 33, 76, 1, 7, 0xd0d0d8); px(g, 38, 76, 1, 7, 0xd0d0d8); px(g, 18, 82, 17, 1, 0xe08a4a); px(g, 37, 82, 17, 1, 0x5a9ad0);
    // 오른쪽 기둥의 음식 포스터, 왼쪽 입간판
    px(g, 58, 62, 9, 14, 0x14161a); px(g, 59, 63, 7, 12, 0xe8803a); px(g, 59, 63, 7, 4, 0xf4a6b8); g.fillStyle(0xffe08a).fillCircle(61, 71, 1.5).fillCircle(64, 71, 1.5);
    px(g, 8, 72, 7, 18, 0x14161a); px(g, 9, 73, 5, 15, 0x2a2e36); g.fillStyle(0xffffff).fillCircle(11.5, 77, 1.6); px(g, 10, 82, 3, 1, 0xe08a4a);
    px(g, 58, 78, 8, 12, 0x14161a); px(g, 59, 79, 6, 9, 0xd8506a); px(g, 59, 89, 6, 1, 0xffffff);
    // 파란 일방통행 표지(기둥 옆)
    px(g, 67, 74, 1, 18, 0x8a8a92); px(g, 66, 56, 6, 9, 0x1f5cb8); g.fillStyle(0xffffff).fillTriangle(69, 57, 66.8, 60.5, 71.2, 60.5).fillRect(68, 60, 2, 4);
    // 보도: 연한 회색 + 초록 자전거 줄
    px(g, 0, 90, 72, 6, 0xcfc7b8); px(g, 0, 90, 72, 1, 0xa89f8c); px(g, 0, 93, 72, 3, 0x57c47a); px(g, 0, 93, 72, 1, 0x7ee09a);
  }
  const SPECIAL = { tower: [TOWER_ORIGIN_Y], kiosk: [KIOSK_ORIGIN_Y], burger: [KIOSK_ORIGIN_Y], matcha: [KIOSK_ORIGIN_Y], maguro: [(MAGURO_H - 24) / MAGURO_H] };
  function special(scene, which) {
    if (which === 'tower') return bake(scene, 'shop_tower', drawTower, TOWER_W, TOWER_H);
    if (which === 'burger') return bake(scene, 'shop_burger', drawBurger);
    if (which === 'matcha') return bake(scene, 'shop_matcha', drawMatcha);
    if (which === 'maguro') return bake(scene, 'shop_maguro', drawMaguro, SW, MAGURO_H);
    return bake(scene, 'shop_kiosk', drawKiosk);
  }
  const specialOrigin = (which) => SPECIAL[which][0];

  // 굴뚝/솥에서 올라오는 김: 점포 위에 몇 개 띄운다
  function steam(scene, x, y, depth) {
    if (!scene.textures.exists('puff')) {
      const g = roundGfx(scene.make.graphics({ add: false }));
      g.fillStyle(0xffffff).fillCircle(4, 4, 3).fillRect(1, 3, 6, 2); g.generateTexture('puff', 8, 8); g.destroy();
    }
    const arr = [];
    for (let i = 0; i < 3; i++) {
      const p = scene.add.image(x + (i - 1) * 3, y, 'puff').setDepth(depth).setAlpha(0); arr.push(p);
      scene.tweens.add({ targets: p, y: y - 22, x: p.x + (i % 2 ? 4 : -4), alpha: { from: 0.8, to: 0 }, scale: { from: 0.6, to: 1.3 }, duration: 1800, delay: i * 600, repeat: -1, ease: 'Sine.easeOut' });
    }
    return arr;
  }

  return { make, shop, randomShop, special, specialOrigin, TOWER_ORIGIN_Y, yatai, steam, SHOP_ORIGIN_Y, SHOP_SCALE: 1 / SS, SHOP_CATS: CATS.length, YATAI_ORIGIN_Y, YATAI_VARIANTS: YATAI_VAR.length, EXTRA };
})();
