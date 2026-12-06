// 소상공인 음식점 쿠폰. 키 = SPOTS의 id (그 명소를 발견하면 근처 가게 쿠폰이 열립니다).
// 아래는 가상의 샘플입니다. 실제 가게 쿠폰은 같은 형식으로 항목만 추가하면 지도의 🎟 배지,
// 도감의 '내 쿠폰', 발견 팝업에 자동 표시됩니다.
//   sponsor: 가게 이름 / tagline: 한 줄 소개 / coupon: 혜택 / until: 유효기간(선택) / url: 가게 링크(선택)
window.ADS = {
  hakata: {
    sponsor: { ko: '모모 라멘 (샘플)', ja: 'モモラーメン（サンプル）', en: 'Momo Ramen (sample)' },
    tagline: { ko: '24시간 끓인 진한 돈코츠 국물', ja: '24時間煮込んだ濃厚豚骨スープ', en: '24-hour simmered tonkotsu broth' },
    coupon: { ko: '이 화면을 보여주면 면 추가(카에다마) 1회 무료', ja: 'この画面で替え玉1回無料', en: 'Show this screen for one free noodle refill' },
    url: '#',
    menus: [{ price: 110, name: { ko: '차슈 토핑 추가', ja: 'チャーシュー追加', en: 'Extra chashu' }, coupon: { ko: '차슈 토핑 1회 무료 추가', ja: 'チャーシュートッピング1回無料', en: 'One free chashu topping' } }],
  },
  // 나카스 섬 안에서만 만날 수 있는 숨은 포장마차(명소가 아니라 지도 위 고정 위치)
  hidden: {
    sponsor: { ko: '숨은 야타이 (샘플)', ja: '隠れ屋台（サンプル）', en: 'Hidden Yatai (sample)' },
    tagline: { ko: '강 한가운데 섬에서 만난 비밀 포장마차', ja: '川の中の島で出会った秘密の屋台', en: 'A secret stall found on the river island' },
    coupon: { ko: '오뎅 1개 서비스', ja: 'おでん1品サービス', en: 'One free oden' },
    url: '#',
    menus: [{ price: 60, name: { ko: '오뎅 3개 세트', ja: 'おでん3品セット', en: 'Oden set (3 pcs)' }, coupon: { ko: '오뎅 3개 서비스', ja: 'おでん3品サービス', en: 'Three free oden' } }],
  },
  dazaifu: {
    sponsor: { ko: '매화당 (샘플)', ja: '梅花堂（サンプル）', en: 'Baikado (sample)' },
    tagline: { ko: '갓 구운 우메가에모치', ja: '焼きたての梅ヶ枝餅', en: 'Freshly baked plum-branch mochi' },
    coupon: { ko: '우메가에모치 3개 구매 시 1개 추가', ja: '梅ヶ枝餅3個購入で1個プレゼント', en: 'Buy 3 mochi, get 1 free' },
    url: '#',
    menus: [{ price: 90, name: { ko: '우메가에모치 2개', ja: '梅ヶ枝餅2個', en: 'Two plum-branch mochi' }, coupon: { ko: '우메가에모치 2개 서비스', ja: '梅ヶ枝餅2個サービス', en: 'Two free mochi' } }],
  },
  tenjin: {
    sponsor: { ko: '하루 카페 텐진 (샘플)', ja: 'ハルカフェ天神（サンプル）', en: 'Haru Cafe Tenjin (sample)' },
    tagline: { ko: '쇼핑 중 쉬어가는 창가 자리', ja: 'ショッピングの合間の窓際席', en: 'A window seat between shops' },
    coupon: { ko: '음료 주문 시 쿠키 1개 서비스', ja: 'ドリンク注文でクッキー1枚サービス', en: 'Free cookie with any drink' },
    url: '#',
    menus: [{ price: 120, name: { ko: '카페라떼 1잔', ja: 'カフェラテ1杯', en: 'One cafe latte' }, coupon: { ko: '카페라떼 1잔 서비스', ja: 'カフェラテ1杯サービス', en: 'One free cafe latte' } }],
  },
};

// 동전으로 받는 메뉴: 가게의 menus 를 'shopId#m0' 형태의 별도 쿠폰으로 자동 생성합니다(받은 날부터 1일 유효, 지나면 다시 살 수 있음).
(function () {
  Object.keys(ADS).slice().forEach((id) => {
    const ad = ADS[id];
    (ad.menus || []).forEach((m, i) => {
      ADS[id + '#m' + i] = { sponsor: ad.sponsor, tagline: m.name, coupon: m.coupon, validDays: m.validDays || 1, price: m.price, parent: id, menuIndex: i, url: ad.url };
    });
  });
})();
