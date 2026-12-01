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
  },
  nakasu: {
    sponsor: { ko: '야타이 하나 (샘플)', ja: '屋台はな（サンプル）', en: 'Yatai Hana (sample)' },
    tagline: { ko: '강변 포장마차의 따끈한 오뎅', ja: '川沿い屋台のあつあつおでん', en: 'Hot oden at a riverside stall' },
    coupon: { ko: '오뎅 2개 이상 주문 시 맥주 또는 차 1잔 서비스', ja: 'おでん2品以上でビールまたはお茶1杯サービス', en: 'Free beer or tea with 2+ oden' },
    url: '#',
  },
  dazaifu: {
    sponsor: { ko: '매화당 (샘플)', ja: '梅花堂（サンプル）', en: 'Baikado (sample)' },
    tagline: { ko: '갓 구운 우메가에모치', ja: '焼きたての梅ヶ枝餅', en: 'Freshly baked plum-branch mochi' },
    coupon: { ko: '우메가에모치 3개 구매 시 1개 추가', ja: '梅ヶ枝餅3個購入で1個プレゼント', en: 'Buy 3 mochi, get 1 free' },
    url: '#',
  },
  tenjin: {
    sponsor: { ko: '하루 카페 텐진 (샘플)', ja: 'ハルカフェ天神（サンプル）', en: 'Haru Cafe Tenjin (sample)' },
    tagline: { ko: '쇼핑 중 쉬어가는 창가 자리', ja: 'ショッピングの合間の窓際席', en: 'A window seat between shops' },
    coupon: { ko: '음료 주문 시 쿠키 1개 서비스', ja: 'ドリンク注文でクッキー1枚サービス', en: 'Free cookie with any drink' },
    url: '#',
  },
};
