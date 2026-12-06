// 후쿠오카 명소 데이터. x,y = 건물 중심, w,h = 건물 크기, color = 건물 색
window.SPOTS = [
  { id: 'hakata', x: 400, y: 190, w: 150, h: 100, color: 0xc0504d,
    name: { ko: '하카타역', ja: '博多駅', en: 'Hakata Station' },
    desc: { ko: '규슈의 관문. 여행의 시작과 끝이 되는 큰 역입니다.', ja: '九州の玄関口。旅の始まりと終わりの大きな駅。', en: 'The gateway to Kyushu, where many trips begin and end.' } },
  { id: 'canal', x: 1000, y: 190, w: 160, h: 100, color: 0x4f81bd,
    name: { ko: '캐널시티 하카타', ja: 'キャナルシティ博多', en: 'Canal City Hakata' },
    desc: { ko: '운하를 낀 복합 쇼핑몰. 분수 쇼가 유명합니다.', ja: '運河のある複合商業施設。噴水ショーが有名。', en: 'A canal-side mall famous for its fountain shows.' } },
  { id: 'tenjin', x: 1600, y: 190, w: 150, h: 100, color: 0x9bbb59,
    name: { ko: '텐진', ja: '天神', en: 'Tenjin' },
    desc: { ko: '후쿠오카 최대 번화가. 쇼핑과 카페가 모여 있습니다.', ja: '福岡最大の繁華街。ショッピングとカフェが集まる。', en: "Fukuoka's biggest shopping and cafe district." } },
  { id: 'tower', x: 200, y: 810, w: 110, h: 110, color: 0x8064a2,
    name: { ko: '후쿠오카 타워', ja: '福岡タワー', en: 'Fukuoka Tower' },
    desc: { ko: '바다를 향한 거대한 거울 타워. 야경 명소입니다.', ja: '海に面した鏡張りのタワー。夜景スポット。', en: 'A mirrored tower by the sea, great for night views.' } },
  { id: 'nakasu', x: 700, y: 810, w: 170, h: 100, color: 0xf79646,
    name: { ko: '나카스 포장마차', ja: '中洲屋台', en: 'Nakasu Yatai' },
    desc: { ko: '강변을 따라 늘어선 야타이. 라멘과 오뎅 냄새가 납니다.', ja: '川沿いに並ぶ屋台。ラーメンとおでんの香り。', en: 'Open-air food stalls along the river.' } },
  { id: 'maizuru', x: 1800, y: 810, w: 130, h: 100, color: 0x948a54,
    name: { ko: '마이즈루 공원(후쿠오카 성터)', ja: '舞鶴公園（福岡城跡）', en: 'Maizuru Park (Fukuoka Castle Ruins)' },
    desc: { ko: '옛 성터의 돌담이 남은 벚꽃 명소입니다.', ja: '石垣が残る桜の名所。', en: 'Old castle walls and a famed cherry blossom spot.' } },
  { id: 'ohori', noArt: true, x: 1300, y: 590, w: 150, h: 100, color: 0x31859c, // 연못 자체가 명소(건물·나무 없음), 연못 가장자리에서 발견
    name: { ko: '오호리 공원', ja: '大濠公園', en: 'Ohori Park' },
    desc: { ko: '커다란 연못을 한 바퀴 도는 산책 코스입니다.', ja: '大きな池を一周できる散策コース。', en: 'A pond-side loop perfect for a slow walk.' } },
  { id: 'dazaifu', x: 1000, y: 1210, w: 150, h: 100, color: 0xd99694,
    name: { ko: '다자이후 텐만구', ja: '太宰府天満宮', en: 'Dazaifu Tenmangu' },
    desc: { ko: '학문의 신을 모신 신사. 매화 떡(우메가에모치)이 명물입니다.', ja: '学問の神様の神社。梅ヶ枝餅が名物。', en: 'A shrine to the god of learning; try the plum-branch mochi.' } },
];


// 공유받은 관광 지도의 빨간 원 4곳(모모치·타워 / 오호리·성터 / 텐진·하카타 / 공항)에서 추가한 명소
(function () {
  const add = (o) => window.SPOTS.push(o);
  add({ id: 'marizon', art: 'marina', color: 0x4aa3d8, x: 0, y: 0, w: 110, h: 70,
    name: { ko: '마리존·시사이드 모모치', ja: 'マリゾン・シーサイドももち', en: 'Marizon & Seaside Momochi' },
    desc: { ko: '요트가 늘어선 마리나와 모래 해변이 이어지는 바닷가 공원입니다.', ja: 'ヨットが並ぶマリーナと砂浜が続く海辺の公園。', en: 'A seaside park with a yacht marina and a sandy beach.' } });
  add({ id: 'hawks', art: 'dome', color: 0xd9a21b, x: 0, y: 0, w: 140, h: 90,
    name: { ko: '호크스 타운(페이페이 돔)', ja: 'ホークスタウン（PayPayドーム）', en: 'Hawks Town (PayPay Dome)' },
    desc: { ko: '소프트뱅크 호크스의 홈구장 돔 야구장입니다.', ja: 'ソフトバンクホークスの本拠地ドーム球場。', en: 'The dome ballpark of the Softbank Hawks.' } });
  add({ id: 'museum', art: 'cmuseum', color: 0xb9a37a, x: 0, y: 0, w: 120, h: 80,
    name: { ko: '후쿠오카시 박물관', ja: '福岡市博物館', en: 'Fukuoka City Museum' },
    desc: { ko: '금인(金印)으로 유명한 후쿠오카의 역사 박물관입니다.', ja: '金印で知られる福岡の歴史博物館。', en: 'History museum famous for the Gold Seal.' } });
  add({ id: 'fam', art: 'museum', color: 0xc9c2d8, x: 0, y: 0, w: 120, h: 80,
    name: { ko: '후쿠오카시 미술관', ja: '福岡市美術館', en: 'Fukuoka City Art Museum' },
    desc: { ko: '오호리 공원 안에 있는 현대 미술 중심의 미술관입니다.', ja: '大濠公園の中にある現代美術中心の美術館。', en: 'An art museum inside Ohori Park.' } });
  add({ id: 'stadium', art: 'stadium', color: 0x6fb36a, x: 0, y: 0, w: 130, h: 80,
    name: { ko: '헤이와다이 육상경기장', ja: '平和台陸上競技場', en: 'Heiwadai Athletics Stadium' },
    desc: { ko: '성터 곁의 시민 육상경기장입니다.', ja: '城跡のそばの市民陸上競技場。', en: 'A public athletics stadium beside the castle ruins.' } });
  add({ id: 'kenbi', art: 'museum', color: 0xe3b9a1, x: 0, y: 0, w: 110, h: 76,
    name: { ko: '후쿠오카 현립미술관', ja: '福岡県立美術館', en: 'Fukuoka Prefectural Museum of Art' },
    desc: { ko: '텐진 중심가에서 만나는 미술관입니다.', ja: '天神の中心にある美術館。', en: 'An art museum in the heart of Tenjin.' } });
  add({ id: 'kushida', art: 'shrine', color: 0xd9423a, x: 0, y: 0, w: 110, h: 76,
    name: { ko: '구시다 신사', ja: '櫛田神社', en: 'Kushida Shrine' },
    desc: { ko: '하카타 기온 야마카사 축제로 유명한 신사입니다.', ja: '博多祇園山笠で知られる神社。', en: 'A shrine famous for the Hakata Gion Yamakasa festival.' } });
  add({ id: 'cityhall', art: 'civic', color: 0x8fb4d9, x: 0, y: 0, w: 110, h: 76,
    name: { ko: '후쿠오카시 시청', ja: '福岡市役所', en: 'Fukuoka City Hall' },
    desc: { ko: '텐진 한가운데 우뚝 선 시청 건물입니다.', ja: '天神の中心にそびえる市役所。', en: 'City hall standing in the middle of Tenjin.' } });
  add({ id: 'marinemesse', art: 'hall', color: 0x5fb5c9, x: 0, y: 0, w: 130, h: 80,
    name: { ko: '마린메세 후쿠오카', ja: 'マリンメッセ福岡', en: 'Marine Messe Fukuoka' },
    desc: { ko: '바다 곁의 대형 전시·공연장입니다.', ja: '海辺の大型展示・コンサートホール。', en: 'A big exhibition and concert hall by the sea.' } });
  add({ id: 'porttower', art: 'porttower', color: 0xd8483a, x: 0, y: 0, w: 90, h: 80,
    name: { ko: '하카타 포트타워', ja: '博多ポートタワー', en: 'Hakata Port Tower' },
    desc: { ko: '항구를 내려다보는 붉은 전망탑입니다.', ja: '港を見下ろす赤い展望タワー。', en: 'A red observation tower overlooking the port.' } });
  add({ id: 'airport', art: 'terminal', color: 0x90a4b8, x: 0, y: 0, w: 170, h: 90,
    name: { ko: '후쿠오카 공항', ja: '福岡空港', en: 'Fukuoka Airport' },
    desc: { ko: '시내에서 지하철로 몇 분이면 닿는 도심형 공항입니다.', ja: '市街地から地下鉄で数分の都市型空港。', en: 'A city airport just minutes from downtown by subway.' } });
  // 일러스트 관광 지도(PDF)에 나오는 랜드마크
  add({ id: 'akarenga', art: 'akarenga', color: 0xb5543a, x: 0, y: 0, w: 120, h: 76,
    name: { ko: '아카렌가 문화관', ja: '赤煉瓦文化館', en: 'Akarenga Cultural Center' },
    desc: { ko: '메이지 시대에 지은 붉은 벽돌 건물로, 지금은 후쿠오카시 문학관으로 쓰입니다. 도쿄역을 설계한 다쓰노 긴고가 참여했어요.', ja: '明治時代の赤煉瓦の建物で、今は福岡市文学館。東京駅を設計した辰野金吾が手がけました。', en: 'A Meiji-era red-brick building, now the city literature museum. Tatsuno Kingo, who designed Tokyo Station, was involved.' } });
  add({ id: 'riverain', art: 'riverain', color: 0x6fa3cf, x: 0, y: 0, w: 130, h: 80,
    name: { ko: '하카타 리버레인', ja: '博多リバレイン', en: 'Hakata Riverain' },
    desc: { ko: '나카스 강변의 복합시설. 호텔과 쇼핑몰, 하카타자 극장이 모여 있습니다.', ja: '中洲の川沿いにある複合施設。ホテルやショッピング、博多座が集まります。', en: 'A riverside complex with a hotel, shops and the Hakataza theater.' } });
  add({ id: 'tochoji', art: 'pagoda', color: 0xd9523a, x: 0, y: 0, w: 90, h: 70,
    name: { ko: '도초지', ja: '東長寺', en: 'Tochoji Temple' },
    desc: { ko: '오층탑과 일본 최대급 목조 좌불상(후쿠오카 대불)으로 알려진 오래된 절입니다.', ja: '五重塔と、日本最大級の木造坐像（福岡大仏）で知られる古いお寺。', en: 'An old temple known for its five-story pagoda and one of the largest wooden seated Buddhas in Japan.' } });
  add({ id: 'zoo', art: 'zoo', color: 0x4aa04a, x: 0, y: 0, w: 130, h: 70,
    name: { ko: '후쿠오카시 동식물원', ja: '福岡市動植物園', en: 'Fukuoka City Zoo & Botanical Garden' },
    desc: { ko: '시내 남쪽 언덕에 있는 동물원과 식물원입니다. 코끼리와 사자를 만날 수 있어요.', ja: '市街地南の丘にある動物園と植物園。ゾウやライオンに会えます。', en: 'A zoo and botanical garden on a hill south of downtown, home to elephants and lions.' } });
  add({ id: 'library', art: 'library', color: 0xf4f1e8, x: 0, y: 0, w: 120, h: 70,
    name: { ko: '후쿠오카시 종합도서관', ja: '福岡市総合図書館', en: 'Fukuoka City General Library' },
    desc: { ko: '모모치 해변 가까이에 있는 도서관으로, 아시아 영화 자료실이 유명합니다.', ja: 'ももち浜に近い図書館。アジア映画の資料室が有名です。', en: 'A library near Momochi Beach, famous for its Asian cinema archive.' } });
})();

// 발견하면 얻는 엠블럼(배지)
(function () {
  const EMB = { hakata: '🚉', canal: '⛲', tenjin: '🛍️', tower: '🗼', nakasu: '🏮', maizuru: '🏯', ohori: '🦆', dazaifu: '⛩️', marizon: '⛵', hawks: '⚾', museum: '🏛️', fam: '🖼️', stadium: '🏟️', kenbi: '🎨', kushida: '🔔', cityhall: '🏢', marinemesse: '🎪', porttower: '🗼', airport: '✈️', akarenga: '🧱', riverain: '🏨', tochoji: '🛕', zoo: '🐘', library: '📚' };
  window.SPOTS.forEach((s) => { s.emblem = EMB[s.id] || '⭐'; });
})();

// 실제 위도/경도 기반 배치 (약식 투영). 지도 크기 W x H, 북쪽(위)이 바다(하카타만).
window.GEO = {
  W: 3900, H: 1500, lat0: 33.607, lng0: 130.345, KX: 35000, KY: 42000,
  xy(lat, lng) { return { x: Math.round((lng - this.lng0) * this.KX), y: Math.round((this.lat0 - lat) * this.KY) }; },
};
(function () {
  // 대략적인 실제 좌표. 오호리/라멘 골목은 건물이 물/다른 건물과 겹치지 않도록 약간 보정.
  const LL = {
    tower:   [33.5933, 130.3515, 110, 110],
    ohori:   [33.5855, 130.3763, 270, 370],
    maizuru: [33.5845, 130.3830, 110, 90],
    tenjin:  [33.5911, 130.3990, 124, 88],
    nakasu:  [33.5917, 130.4056, 64, 64],   // 나카강과 하카타강 사이 섬
    canal:   [33.5896, 130.4112, 128, 100],
    hakata:  [33.5897, 130.4207, 150, 100],
    marizon: [33.5960, 130.3478, 110, 70],
    hawks: [33.5953, 130.3622, 140, 90],
    museum: [33.5877, 130.3513, 120, 80],
    fam: [33.5852, 130.3770, 90, 60],
    stadium: [33.5800, 130.3760, 130, 80],
    kenbi: [33.5912, 130.4010, 84, 58],
    kushida: [33.5930, 130.4106, 90, 60],
    cityhall: [33.5907, 130.4020, 80, 52],
    marinemesse: [33.6050, 130.4115, 130, 80],
    porttower: [33.6030, 130.4075, 90, 80],
    airport: [33.5859, 130.4507, 170, 90],
  };
  // 현지 체크인 반경(m). 넓은 공원/공항은 크게
  const RADIUS = { airport: 800, ohori: 500, maizuru: 500, dazaifu: 400, tenjin: 400, hakata: 300, nakasu: 300, hawks: 300, stadium: 300 };
  window.SPOTS.forEach((s) => {
    const a = LL[s.id];
    if (a) { s.lat = a[0]; s.lng = a[1]; const p = GEO.xy(a[0], a[1]); s.x = p.x; s.y = p.y; s.w = a[2]; s.h = a[3]; }
    s.radius = RADIUS[s.id] || 220;
    // 오호리 공원은 격자 칸에 맞춰 직접 배치(GPS 좌표는 실제 위치 그대로): 입구는 서쪽, 미술관·성터는 동쪽 기슭, 경기장은 남쪽
    const FIX = { ohori: [1108, 954], fam: [1335, 960], maizuru: [1335, 745], stadium: [1130, 1345],
      // 실제 위치 관계(나카스는 캐널시티 북서쪽, 마리존은 타워 북서쪽 바다 위 섬)에 맞춰 직접 배치
      nakasu: [2370, 733], canal: [2359, 880], kushida: [2380, 585], kenbi: [1906, 560], cityhall: [2042, 747], tenjin: [1894, 744], porttower: [1800, 252], marizon: [95, 425],
      // 일러스트 관광 지도(PDF)의 상대 위치를 따름: 돔은 타워 동쪽(오호리 북서쪽), 박물관은 타워 바로 아래, 포트타워는 현립미술관·시청보다 서쪽, 마린메세는 나카스보다 동쪽
      hawks: [880, 515], museum: [310, 660], marinemesse: [2490, 84],
      akarenga: [2000, 450], riverain: [2490, 480], tochoji: [2540, 870], zoo: [1560, 1330], library: [110, 800] };
    if (FIX[s.id]) { s.x = FIX[s.id][0]; s.y = FIX[s.id][1]; }
    if (s.id === 'dazaifu') { s.lat = 33.5215; s.lng = 130.5349; s.x = 3050; s.y = 1300; s.w = 150; s.h = 100; } // 실제로는 동남쪽 약 13km: 열차로 이동하는 설정
  });
})();

// 숨은 곳: 지도 위 특별한 자리에서 발견하는 배지 (명소 도감과는 따로 센다)
window.SECRETS = [
  { id: 'hidden', emblem: '🏮',
    name: { ko: '나카스 섬의 숨은 야타이', ja: '中洲の島の隠れ屋台', en: 'Hidden Yatai on Nakasu Island' },
    desc: { ko: '강 한가운데 섬 공원에 숨어 있는 포장마차입니다.', ja: '川の中の島の公園にひっそりある屋台。', en: 'A stall hidden in the park on the river island.' } },
];
